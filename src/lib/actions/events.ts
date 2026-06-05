"use server";

import { randomBytes } from "node:crypto";
import { redirect } from "next/navigation";
import { EventType, Role } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/authz";
import { emailEvents } from "@/lib/email/events";
import { canCreateEvent, hasRole } from "@/lib/permissions";
import { checkRateLimit } from "@/lib/security/server";

export async function createEventAction(formData: FormData) {
  const session = await requireUser();

  const rateLimit = await checkRateLimit({
    action: "create-event",
    key: `user:${session.user.id}`,
    limit: 10,
    userId: session.user.id,
    windowSeconds: 24 * 60 * 60,
  });

  if (!rateLimit.allowed) {
    redirect("/events/new?error=rate-limit");
  }

  if (!canCreateEvent(session.user)) {
    redirect("/events/new?error=event-permission");
  }

  const eventType =
    String(formData.get("eventType") ?? "HOST_EVENT") === EventType.CHEF_CREATED_EVENT
      ? EventType.CHEF_CREATED_EVENT
      : EventType.HOST_EVENT;
  const createdByRole =
    eventType === EventType.CHEF_CREATED_EVENT ? Role.CHEF : Role.HOST;
  const acceptingChefInterests =
    eventType === EventType.HOST_EVENT &&
    formData.get("acceptingChefInterests") === "on";
  const visibility = parseEventVisibility(formData.get("visibility"));

  if (eventType === EventType.HOST_EVENT && !hasRole(session.user, "HOST")) {
    redirect("/events/new?error=host-role-required");
  }

  if (eventType === EventType.CHEF_CREATED_EVENT && !hasRole(session.user, "CHEF")) {
    redirect("/events/new?error=chef-role-required");
  }

  const title = String(formData.get("title") ?? "");
  const city = String(formData.get("city") || formData.get("region") || "");
  const cuisine = String(
    formData.get("cuisine") || formData.get("desiredCuisine") || "",
  );
  const eventDate = new Date(
    String(formData.get("eventDate") || formData.get("dateTime") || ""),
  );
  const seats = Number.parseInt(
    String(formData.get("seats") || formData.get("guestCount") || "0"),
    10,
  );
  const availableIngredients = String(
    formData.get("availableIngredients") ?? "",
  );
  const kitchenNotes = String(formData.get("kitchenNotes") ?? "");
  const budgetRange = String(formData.get("budgetRange") ?? "");
  const chefShouldBring = String(formData.get("chefShouldBring") ?? "");
  const diningStyle = String(formData.get("diningStyle") ?? "Private dinner");
  const description =
    String(formData.get("description") ?? "") ||
    `${diningStyle} seeking ${cuisine} cooking in ${city}.`;

  if (!title || !description || !city || !cuisine || Number.isNaN(eventDate.valueOf()) || seats < 1) {
    redirect("/events/new?error=event-required");
  }

  const hostProfile = await prisma.hostProfile.upsert({
    where: { userId: session.user.id },
    update: {},
    create: {
      userId: session.user.id,
      displayName: session.user.displayName ?? session.user.name ?? "ChefHosts host",
      city,
    },
    select: { id: true },
  });

  const chefProfile =
    eventType === EventType.CHEF_CREATED_EVENT
      ? await prisma.chefProfile.findUnique({
          where: { userId: session.user.id },
          select: { id: true },
        })
      : null;

  if (eventType === EventType.CHEF_CREATED_EVENT && !chefProfile) {
    redirect("/events/new?error=chef-profile-required");
  }

  const event = await prisma.event.create({
    data: {
      ownerId: session.user.id,
      hostProfileId: hostProfile.id,
      chefProfileId: chefProfile?.id,
      createdByRole,
      eventType,
      visibility,
      shareToken:
        visibility === "PRIVATE_INVITE_ONLY" ? createShareToken() : undefined,
      acceptingChefInterests,
      title,
      description,
      city,
      cuisine,
      eventDate,
      seats,
      availableIngredients,
      budgetRange,
      chefShouldBring,
      diningStyle,
      kitchenNotes,
      pricePerSeatCents: parseBudgetFloor(budgetRange),
      status: "OPEN",
    },
    select: { id: true },
  });

  emailEvents.adminNewEvent({
    actorName: session.user.name ?? session.user.email ?? "A user",
    email: process.env.CHEFHOSTS_ADMIN_EMAIL,
    eventTitle: title,
    actionUrl: `/events/${event.id}`,
  });

  redirect(`/events/${event.id}`);
}

export async function regenerateEventShareTokenAction(formData: FormData) {
  const session = await requireUser();
  const eventId = String(formData.get("eventId") ?? "");

  const event = await prisma.event.findUnique({
    include: {
      chefProfile: { select: { userId: true } },
      hostProfile: { select: { userId: true } },
    },
    where: { id: eventId },
  });

  if (!event) {
    redirect("/events?error=event-not-found");
  }

  if (!canCreatePrivateLink(session.user, event)) {
    redirect(`/events/${eventId}?error=event-permission`);
  }

  await prisma.event.update({
    data: {
      shareToken: createShareToken(),
      visibility: "PRIVATE_INVITE_ONLY",
    },
    where: { id: eventId },
  });

  redirect(`/events/${eventId}?share=regenerated`);
}

export async function updateEventVisibilityAction(formData: FormData) {
  const session = await requireUser();
  const eventId = String(formData.get("eventId") ?? "");
  const visibility = parseEventVisibility(formData.get("visibility"));

  const event = await prisma.event.findUnique({
    include: {
      chefProfile: { select: { userId: true } },
      hostProfile: { select: { userId: true } },
    },
    where: { id: eventId },
  });

  if (!event) {
    redirect("/events?error=event-not-found");
  }

  if (!canCreatePrivateLink(session.user, event)) {
    redirect(`/events/${eventId}?error=event-permission`);
  }

  await prisma.event.update({
    data: {
      visibility,
      shareToken:
        visibility === "PRIVATE_INVITE_ONLY"
          ? event.shareToken ?? createShareToken()
          : null,
    },
    where: { id: eventId },
  });

  redirect(`/events/${eventId}?visibility=updated`);
}

export async function disableEventShareTokenAction(formData: FormData) {
  const session = await requireUser();
  const eventId = String(formData.get("eventId") ?? "");

  const event = await prisma.event.findUnique({
    include: {
      chefProfile: { select: { userId: true } },
      hostProfile: { select: { userId: true } },
    },
    where: { id: eventId },
  });

  if (!event) {
    redirect("/events?error=event-not-found");
  }

  if (!canCreatePrivateLink(session.user, event)) {
    redirect(`/events/${eventId}?error=event-permission`);
  }

  await prisma.event.update({
    data: { shareToken: null },
    where: { id: eventId },
  });

  redirect(`/events/${eventId}?share=disabled`);
}

function canCreatePrivateLink(
  user: { id?: string; roles?: string[] },
  event: {
    chefProfile?: { userId: string } | null;
    hostProfile: { userId: string };
    ownerId: string;
  },
) {
  return Boolean(
    user.roles?.includes("ADMIN") ||
      event.ownerId === user.id ||
      event.hostProfile.userId === user.id ||
      event.chefProfile?.userId === user.id,
  );
}

function parseEventVisibility(value: FormDataEntryValue | null) {
  return value === "MEMBERS_ONLY" || value === "PRIVATE_INVITE_ONLY"
    ? value
    : "PUBLIC";
}

function createShareToken() {
  return randomBytes(24).toString("base64url");
}

function parseBudgetFloor(value: string) {
  const match = value.match(/\d+/);
  return match ? Number.parseInt(match[0], 10) * 100 : undefined;
}
