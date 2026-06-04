"use server";

import { randomUUID } from "node:crypto";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { requireVerifiedUser } from "@/lib/authz";
import { emailEvents } from "@/lib/email/events";
import { prisma } from "@/lib/prisma";
import { canSendGuestInvites } from "@/lib/permissions";
import { checkRateLimit, getRateLimitIpKey, verifyMathChallenge } from "@/lib/security/server";

export async function createEventInviteAction(formData: FormData) {
  const session = await requireVerifiedUser(`/events/${String(formData.get("eventId") ?? "")}/invites`);
  const eventId = String(formData.get("eventId") ?? "");
  const email = String(formData.get("email") ?? "").trim();

  const rateLimit = await checkRateLimit({
    action: "create-invite",
    key: `user:${session.user.id}`,
    limit: 50,
    userId: session.user.id,
    windowSeconds: 24 * 60 * 60,
  });

  if (!rateLimit.allowed) {
    redirect(`/events/${eventId}/invites?error=rate-limit`);
  }

  const puzzleOk = await verifyMathChallenge({
    action: "create-invite",
    answer: formData.get("mathAnswer"),
    challengeId: formData.get("mathChallengeId"),
  });

  if (!puzzleOk) {
    redirect(`/events/${eventId}/invites?error=math`);
  }

  const event = await prisma.event.findUnique({
    where: { id: eventId },
    include: {
      chefProfile: { select: { userId: true } },
      hostProfile: { select: { userId: true } },
    },
  });

  if (!event) {
    redirect("/events?error=event-not-found");
  }

  if (
    !canSendGuestInvites(session.user, {
      ownerId: event.ownerId,
      hostUserId: event.hostProfile.userId,
      chefUserId: event.chefProfile?.userId,
      status: event.status,
      createdByRole: event.createdByRole,
      eventType: event.eventType,
      acceptingChefInterests: event.acceptingChefInterests,
    })
  ) {
    redirect(`/events/${eventId}?error=invite-permission`);
  }

  const invite = await prisma.eventInvite.create({
    data: {
      eventId,
      invitedByUserId: session.user.id,
      inviteToken: `${eventId}_${randomUUID()}`.replace(/[^a-zA-Z0-9_-]/g, ""),
      email: email || undefined,
      guests: {
        create: {
          eventId,
          guestEmail: email || undefined,
          attendanceStatus: "INVITED",
        },
      },
    },
    select: { inviteToken: true },
  });

  emailEvents.eventInvitationReceived({
    actionUrl: `/invite/${invite.inviteToken}`,
    email,
    eventTitle: event.title,
  });
  redirect(`/events/${eventId}/invites?invite=${invite.inviteToken}`);
}

export async function acceptEventInviteAction(formData: FormData) {
  await respondToInvite(formData, "ACCEPTED");
}

export async function declineEventInviteAction(formData: FormData) {
  await respondToInvite(formData, "DECLINED");
}

async function respondToInvite(
  formData: FormData,
  attendanceStatus: "ACCEPTED" | "DECLINED",
) {
  const session = await auth();
  const token = String(formData.get("token") ?? "");
  const guestName = String(formData.get("guestName") ?? "").trim();
  const guestEmail = String(formData.get("guestEmail") ?? "").trim();

  if (session?.user?.id && !session.user.emailVerified) {
    redirect(`/invite/${token}?error=verify-email-required`);
  }

  const puzzleOk = await verifyMathChallenge({
    action: "invite-response",
    answer: formData.get("mathAnswer"),
    challengeId: formData.get("mathChallengeId"),
  });

  if (!puzzleOk) {
    redirect(`/invite/${token}?error=math`);
  }

  const rateLimit = await checkRateLimit({
    action: "invite-response",
    key: await getRateLimitIpKey("invite-response"),
    limit: 10,
    userId: session?.user?.id,
    windowSeconds: 60 * 60,
  });

  if (!rateLimit.allowed) {
    redirect(`/invite/${token}?error=rate-limit`);
  }

  const invite = await prisma.eventInvite.findUnique({
    where: { inviteToken: token },
    include: {
      event: {
        select: {
          title: true,
          owner: { select: { email: true } },
        },
      },
    },
  });

  if (!invite) {
    redirect("/events?error=invite-not-found");
  }

  const now = new Date();

  await prisma.eventInvite.update({
    where: { id: invite.id },
    data:
      attendanceStatus === "ACCEPTED"
        ? { status: "ACCEPTED", acceptedAt: now, declinedAt: null }
        : { status: "DECLINED", declinedAt: now, acceptedAt: null },
  });

  await prisma.eventGuest.create({
    data: {
      eventId: invite.eventId,
      inviteId: invite.id,
      userId: session?.user?.id,
      guestName: guestName || session?.user?.name || undefined,
      guestEmail: guestEmail || session?.user?.email || undefined,
      attendanceStatus,
    },
  });

  if (attendanceStatus === "ACCEPTED") {
    emailEvents.guestAcceptedInvite({
      actorName: guestName || session?.user?.name || guestEmail || "A guest",
      actionUrl: `/events/${invite.eventId}/invites`,
      email: invite.event.owner.email,
      eventTitle: invite.event.title,
    });
    emailEvents.inviteAcceptedConfirmation({
      actionUrl: `/rate/${invite.eventId}`,
      email: guestEmail || session?.user?.email,
      eventTitle: invite.event.title,
    });
  } else {
    emailEvents.guestDeclinedInvite({
      actorName: guestName || session?.user?.name || guestEmail || "A guest",
      actionUrl: `/events/${invite.eventId}/invites`,
      email: invite.event.owner.email,
      eventTitle: invite.event.title,
    });
  }

  redirect(
    attendanceStatus === "ACCEPTED"
      ? `/rate/${invite.eventId}`
      : `/invite/${token}?status=declined`,
  );
}
