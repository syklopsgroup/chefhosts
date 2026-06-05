"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { emailEvents } from "@/lib/email/events";
import { prisma } from "@/lib/prisma";
import { checkRateLimit, getRateLimitIpKey, verifyMathChallenge } from "@/lib/security/server";

export async function submitGuestRatingAction(formData: FormData) {
  const session = await auth();
  const eventId = String(formData.get("eventId") ?? "");
  const inviteToken = String(formData.get("inviteToken") ?? "");
  const ratingToken = String(formData.get("ratingToken") ?? "");

  if (session?.user?.id && !session.user.emailVerified) {
    redirect(`/rate/${eventId}?error=verify-email-required`);
  }

  const puzzleOk = session?.user?.id
    ? true
    : await verifyMathChallenge({
        action: "guest-rating",
        answer: formData.get("mathAnswer"),
        challengeId: formData.get("mathChallengeId"),
      });

  if (!puzzleOk) {
    redirect(`/rate/${eventId}?error=math`);
  }

  const rateLimit = await checkRateLimit({
    action: "guest-rating",
    key: await getRateLimitIpKey("guest-rating"),
    limit: 10,
    userId: session?.user?.id,
    windowSeconds: 60 * 60,
  });

  if (!rateLimit.allowed) {
    redirect(`/rate/${eventId}?error=rate-limit`);
  }

  const event = await prisma.event.findUnique({
    include: {
      chefProfile: { include: { user: true } },
      dishes: true,
      hostProfile: { include: { user: true } },
    },
    where: { id: eventId },
  });

  if (!event) {
    redirect("/events?error=event-not-found");
  }

  const invite = inviteToken
    ? await prisma.eventInvite.findUnique({
        include: { guests: true },
        where: { inviteToken },
      })
    : null;
  const invitedEventGuest = invite?.guests.find(
    (guest) =>
      guest.attendanceStatus === "ACCEPTED" ||
      guest.attendanceStatus === "ATTENDED",
  );
  const userEventGuest = session?.user?.id
    ? await prisma.eventGuest.findFirst({
        where: {
          attendanceStatus: { in: ["ACCEPTED", "ATTENDED"] },
          eventId,
          userId: session.user.id,
        },
      })
    : null;
  const eventGuest = invitedEventGuest ?? userEventGuest ?? null;

  if (eventGuest?.hasRated) {
    redirect(`/rate/${eventId}?error=already-rated`);
  }

  const canRate = Boolean(
    ratingToken === eventId ||
      (invite && invite.eventId === eventId && !eventGuest?.hasRated) ||
      (eventGuest && !eventGuest.hasRated),
  );

  if (!canRate) {
    redirect(
      eventGuest?.hasRated
        ? `/rate/${eventId}?error=already-rated`
        : `/rate/${eventId}?error=rating-access`,
    );
  }

  const chefRating = {
    interaction: score(formData, "chefInteraction"),
    overallExperience: score(formData, "chefOverallExperience"),
    professionalism: score(formData, "chefProfessionalism"),
    timing: score(formData, "chefTiming"),
  };
  const chefComment = String(formData.get("chefComment") ?? "").trim();

  await prisma.$transaction([
    ...event.dishes.map((dish) =>
      prisma.guestDishRating.create({
        data: {
          comment: String(formData.get(`dishComment_${dish.id}`) ?? "").trim(),
          creativity: score(formData, `creativity_${dish.id}`),
          dishId: dish.id,
          eventId,
          eventGuestId: eventGuest?.id,
          guestId: session?.user?.id,
          overall: score(formData, `overall_${dish.id}`),
          presentation: score(formData, `presentation_${dish.id}`),
          rating: score(formData, `overall_${dish.id}`),
          taste: score(formData, `taste_${dish.id}`),
        },
      }),
    ),
    ...(event.chefProfileId
      ? [
          prisma.guestChefRating.create({
            data: {
              chefProfileId: event.chefProfileId,
              comment: chefComment,
              eventId,
              eventGuestId: eventGuest?.id,
              guestId: session?.user?.id,
              rating: chefRating.overallExperience,
              ...chefRating,
            },
          }),
        ]
      : []),
    ...(eventGuest
      ? [
          prisma.eventGuest.update({
            data: { hasRated: true, ratingSubmittedAt: new Date() },
            where: { id: eventGuest.id },
          }),
        ]
      : []),
  ]);

  emailEvents.eventRatingSubmitted({
    actionUrl: `/events/${eventId}`,
    email: event.hostProfile.user.email,
    eventTitle: event.title,
  });
  emailEvents.anonymousGuestRatingsAvailable({
    actionUrl: `/events/${eventId}`,
    email: event.chefProfile?.user.email,
    eventTitle: event.title,
  });
  emailEvents.ratingSubmittedConfirmation({
    actionUrl: `/rate/${eventId}`,
    email: session?.user?.email,
    eventTitle: event.title,
  });

  revalidatePath(`/rate/${eventId}`);
  revalidatePath(`/events/${eventId}`);
  redirect(`/rate/${eventId}?submitted=1`);
}

export async function submitChefHostRatingAction(formData: FormData) {
  const session = await auth();
  const eventId = String(formData.get("eventId") ?? "");

  if (!session?.user?.id) {
    redirect("/login");
  }

  if (!session.user.emailVerified) {
    redirect(`/events/${eventId}?error=verify-email-required`);
  }

  const event = await prisma.event.findUnique({
    include: {
      chefProfile: true,
      hostProfile: true,
    },
    where: { id: eventId },
  });

  if (!event?.chefProfile || event.chefProfile.userId !== session.user.id) {
    redirect(`/events/${eventId}?error=host-rating-permission`);
  }

  const overall = score(formData, "overallHostingExperience");

  await prisma.chefHostRating.upsert({
    create: {
      chefProfileId: event.chefProfile.id,
      chefUserId: session.user.id,
      communication: score(formData, "communication"),
      eventId,
      guestBehavior: score(formData, "guestBehavior"),
      hostProfileId: event.hostProfileId,
      hostUserId: event.hostProfile.userId,
      ingredientReadiness: score(formData, "ingredientReadiness"),
      kitchenCleanliness: score(formData, "kitchenCleanliness"),
      overallHostingExperience: overall,
      rating: overall,
      comment: String(formData.get("comment") ?? "").trim(),
    },
    update: {
      communication: score(formData, "communication"),
      guestBehavior: score(formData, "guestBehavior"),
      ingredientReadiness: score(formData, "ingredientReadiness"),
      kitchenCleanliness: score(formData, "kitchenCleanliness"),
      overallHostingExperience: overall,
      rating: overall,
      comment: String(formData.get("comment") ?? "").trim(),
    },
    where: {
      chefUserId_hostUserId_eventId: {
        chefUserId: session.user.id,
        eventId,
        hostUserId: event.hostProfile.userId,
      },
    },
  });

  revalidatePath(`/hosts/${event.hostProfile.userId}`);
  redirect(`/events/${eventId}?host-rating=submitted`);
}

function score(formData: FormData, key: string) {
  const value = Number.parseInt(String(formData.get(key) ?? "5"), 10);
  return value >= 1 && value <= 5 ? value : 5;
}
