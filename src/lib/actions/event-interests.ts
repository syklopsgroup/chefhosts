"use server";

import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/authz";
import { emailEvents } from "@/lib/email/events";
import { canSubmitInterest } from "@/lib/permissions";

export async function submitChefInterestAction(formData: FormData) {
  const session = await requireUser();
  const eventId = String(formData.get("eventId") ?? "");
  const proposedMenu = String(formData.get("proposedMenu") ?? "");
  const estimatedPrice = String(formData.get("estimatedPrice") ?? "");
  const notesToHost = String(formData.get("notesToHost") ?? "");
  const chefWillBring = String(formData.get("chefWillBring") ?? "");
  const hostShouldProvide = String(formData.get("hostShouldProvide") ?? "");

  if (!eventId || !proposedMenu || !estimatedPrice) {
    redirect(`/events/${eventId || ""}?error=interest-required`);
  }

  const event = await prisma.event.findUnique({
    where: { id: eventId },
    include: {
      chefProfile: { select: { userId: true } },
      hostProfile: { select: { userId: true, user: { select: { email: true } } } },
    },
  });

  if (!event) {
    redirect("/events?error=event-not-found");
  }

  if (
    !canSubmitInterest(session.user, {
      ownerId: event.ownerId,
      hostUserId: event.hostProfile.userId,
      chefUserId: event.chefProfile?.userId,
      status: event.status,
      createdByRole: event.createdByRole,
      eventType: event.eventType,
      acceptingChefInterests: event.acceptingChefInterests,
    })
  ) {
    redirect(`/events/${eventId}?error=interest-not-allowed`);
  }

  const chefProfile = await prisma.chefProfile.findUnique({
    where: { userId: session.user.id },
    select: { id: true },
  });

  if (!chefProfile) {
    redirect(`/events/${eventId}?error=chef-profile-required`);
  }

  await prisma.eventInterest.upsert({
    where: {
      eventId_chefProfileId: {
        eventId,
        chefProfileId: chefProfile.id,
      },
    },
    update: {
      note: [
        `Proposed menu: ${proposedMenu}`,
        `Estimated price: ${estimatedPrice}`,
        `Chef brings: ${chefWillBring}`,
        `Host provides: ${hostShouldProvide}`,
        notesToHost,
      ]
        .filter(Boolean)
        .join("\n\n"),
      status: "PENDING",
    },
    create: {
      eventId,
      chefProfileId: chefProfile.id,
      userId: session.user.id,
      note: [
        `Proposed menu: ${proposedMenu}`,
        `Estimated price: ${estimatedPrice}`,
        `Chef brings: ${chefWillBring}`,
        `Host provides: ${hostShouldProvide}`,
        notesToHost,
      ]
        .filter(Boolean)
        .join("\n\n"),
    },
  });

  emailEvents.newChefInterest({
    actorName: session.user.name ?? session.user.email ?? "A chef",
    actionUrl: `/events/${eventId}`,
    email: event.hostProfile.user.email,
    eventTitle: event.title,
  });
  emailEvents.interestSubmittedConfirmation({
    actionUrl: `/events/${eventId}`,
    email: session.user.email,
    eventTitle: event.title,
  });

  redirect(`/events/${eventId}?interest=submitted`);
}
