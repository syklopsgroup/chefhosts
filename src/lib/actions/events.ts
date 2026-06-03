"use server";

import { redirect } from "next/navigation";
import { EventType, Role } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/authz";
import { emailEvents } from "@/lib/email/events";
import { canCreateEvent, hasRole } from "@/lib/permissions";

export async function createEventAction(formData: FormData) {
  const session = await requireUser();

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

  if (eventType === EventType.HOST_EVENT && !hasRole(session.user, "HOST")) {
    redirect("/events/new?error=host-role-required");
  }

  if (eventType === EventType.CHEF_CREATED_EVENT && !hasRole(session.user, "CHEF")) {
    redirect("/events/new?error=chef-role-required");
  }

  const title = String(formData.get("title") ?? "");
  const description = String(formData.get("description") ?? "");
  const city = String(formData.get("city") ?? "");
  const cuisine = String(formData.get("cuisine") ?? "");
  const eventDate = new Date(String(formData.get("eventDate") ?? ""));
  const seats = Number.parseInt(String(formData.get("seats") ?? "0"), 10);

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
      acceptingChefInterests,
      title,
      description,
      city,
      cuisine,
      eventDate,
      seats,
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
