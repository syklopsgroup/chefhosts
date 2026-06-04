"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import type { DealStatus } from "@prisma/client";
import { requireVerifiedUser } from "@/lib/authz";
import { emailEvents } from "@/lib/email/events";
import { getNextDealStatuses, parsePriceCents } from "@/lib/db-marketplace";
import { prisma } from "@/lib/prisma";
import { canManageEventInterest, canViewNegotiation } from "@/lib/permissions";

export async function acceptInterestAction(formData: FormData) {
  const session = await requireVerifiedUser("/events");
  const interestId = String(formData.get("interestId") ?? "");

  const interest = await prisma.eventInterest.findUnique({
    include: {
      chefProfile: { include: { user: true } },
      event: {
        include: {
          chefProfile: { select: { userId: true } },
          hostProfile: { include: { user: true } },
        },
      },
    },
    where: { id: interestId },
  });

  if (!interest) {
    redirect("/events?error=interest-not-found");
  }

  if (
    !canManageEventInterest(session.user, {
      acceptingChefInterests: interest.event.acceptingChefInterests,
      chefUserId: interest.event.chefProfile?.userId,
      createdByRole: interest.event.createdByRole,
      eventType: interest.event.eventType,
      hostId: interest.event.hostProfileId,
      hostUserId: interest.event.hostProfile.userId,
      ownerId: interest.event.ownerId,
      status: interest.event.status,
    })
  ) {
    redirect(`/events/${interest.eventId}?error=interest-permission`);
  }

  const parsed = parseInterestNote(interest.note);
  const deal = await prisma.deal.upsert({
    create: {
      agreedFeeCents: parsePriceCents(parsed.estimatedPrice),
      agreedIngredients: interest.event.availableIngredients,
      agreedMenu: parsed.proposedMenu,
      chefProfileId: interest.chefProfileId,
      chefResponsibilities: parsed.chefWillBring,
      eventId: interest.eventId,
      eventInterestId: interest.id,
      hostProfileId: interest.event.hostProfileId,
      hostResponsibilities: parsed.hostShouldProvide,
      proposedFeeCents: parsePriceCents(parsed.estimatedPrice),
      proposedMenu: parsed.proposedMenu,
      status: "PENDING",
    },
    update: {
      chefProfileId: interest.chefProfileId,
      eventInterestId: interest.id,
      status: "PENDING",
    },
    where: {
      eventInterestId: interest.id,
    },
  });

  await prisma.$transaction([
    prisma.eventInterest.update({
      data: { status: "ACCEPTED" },
      where: { id: interest.id },
    }),
    prisma.eventInterest.updateMany({
      data: { status: "REJECTED" },
      where: {
        eventId: interest.eventId,
        id: { not: interest.id },
        status: "PENDING",
      },
    }),
    prisma.event.update({
      data: {
        chefProfileId: interest.chefProfileId,
        status: "NEGOTIATING",
      },
      where: { id: interest.eventId },
    }),
  ]);

  emailEvents.interestAccepted({
    actionUrl: `/deals/${deal.id}`,
    email: interest.chefProfile.user.email,
    eventTitle: interest.event.title,
  });

  revalidatePath(`/events/${interest.eventId}`);
  redirect(`/deals/${deal.id}`);
}

export async function rejectInterestAction(formData: FormData) {
  const session = await requireVerifiedUser("/events");
  const interestId = String(formData.get("interestId") ?? "");

  const interest = await prisma.eventInterest.findUnique({
    include: {
      chefProfile: { include: { user: true } },
      event: {
        include: {
          chefProfile: { select: { userId: true } },
          hostProfile: true,
        },
      },
    },
    where: { id: interestId },
  });

  if (!interest) {
    redirect("/events?error=interest-not-found");
  }

  if (
    !canManageEventInterest(session.user, {
      chefUserId: interest.event.chefProfile?.userId,
      hostId: interest.event.hostProfileId,
      hostUserId: interest.event.hostProfile.userId,
      ownerId: interest.event.ownerId,
      status: interest.event.status,
    })
  ) {
    redirect(`/events/${interest.eventId}?error=interest-permission`);
  }

  await prisma.eventInterest.update({
    data: { status: "REJECTED" },
    where: { id: interest.id },
  });

  emailEvents.interestRejected({
    actionUrl: `/events/${interest.eventId}`,
    email: interest.chefProfile.user.email,
    eventTitle: interest.event.title,
  });

  revalidatePath(`/events/${interest.eventId}`);
}

export async function updateDealStatusAction(formData: FormData) {
  const session = await requireVerifiedUser(`/deals/${String(formData.get("dealId") ?? "")}`);
  const dealId = String(formData.get("dealId") ?? "");
  const status = String(formData.get("status") ?? "PENDING") as DealStatus;
  const deal = await prisma.deal.findUnique({
    include: {
      chefProfile: { include: { user: true } },
      event: { include: { hostProfile: true } },
      hostProfile: { include: { user: true } },
    },
    where: { id: dealId },
  });

  if (!deal) {
    redirect("/events?error=deal-not-found");
  }

  if (
    !canViewNegotiation(session.user, {
      chefId: deal.chefProfileId,
      chefUserId: deal.chefProfile.userId,
      hostId: deal.hostProfileId,
      hostUserId: deal.hostProfile.userId,
    })
  ) {
    redirect(`/deals/${dealId}?error=deal-permission`);
  }

  const statuses = getNextDealStatuses(status);

  await prisma.$transaction([
    prisma.deal.update({
      data: { status, ...statuses },
      where: { id: dealId },
    }),
    prisma.event.update({
      data: {
        paymentStatus: statuses.paymentStatus,
        payoutStatus: statuses.payoutStatus,
        status:
          status === "AGREED"
            ? "BOOKED"
            : status === "COMPLETED"
              ? "COMPLETED"
              : status === "CANCELLED"
                ? "CANCELLED"
                : deal.event.status,
      },
      where: { id: deal.eventId },
    }),
  ]);

  if (status === "AGREED") {
    emailEvents.dealAgreed({
      actionUrl: `/deals/${dealId}`,
      email: deal.hostProfile.user.email,
      eventTitle: deal.event.title,
    });
    emailEvents.dealAgreed({
      actionUrl: `/deals/${dealId}`,
      email: deal.chefProfile.user.email,
      eventTitle: deal.event.title,
    });
  }

  if (status === "COMPLETED") {
    emailEvents.eventCompleted({
      actionUrl: `/deals/${dealId}`,
      email: deal.hostProfile.user.email,
      eventTitle: deal.event.title,
    });
    emailEvents.eventCompleted({
      actionUrl: `/deals/${dealId}`,
      email: deal.chefProfile.user.email,
      eventTitle: deal.event.title,
    });
  }

  revalidatePath(`/deals/${dealId}`);
  revalidatePath(`/events/${deal.eventId}`);
}

function parseInterestNote(note?: string | null) {
  const sections = String(note ?? "")
    .split(/\n\n+/)
    .map((section) => section.trim())
    .filter(Boolean);

  return {
    proposedMenu: valueAfter(sections, "Proposed menu") ?? "Menu to be proposed",
    estimatedPrice: valueAfter(sections, "Estimated price") ?? "Price TBD",
    chefWillBring: valueAfter(sections, "Chef brings") ?? "Chef items TBD",
    hostShouldProvide: valueAfter(sections, "Host provides") ?? "Host items TBD",
  };
}

function valueAfter(sections: string[], label: string) {
  const prefix = `${label}:`;
  return sections
    .find((section) => section.toLowerCase().startsWith(prefix.toLowerCase()))
    ?.slice(prefix.length)
    .trim();
}
