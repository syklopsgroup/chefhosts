"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireVerifiedUser } from "@/lib/authz";
import { prisma } from "@/lib/prisma";
import { canManageEventDishes } from "@/lib/permissions";

export async function addEventDishAction(formData: FormData) {
  const session = await requireVerifiedUser(`/events/${String(formData.get("eventId") ?? "")}`);
  const eventId = String(formData.get("eventId") ?? "");
  const name = String(formData.get("name") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim();
  const courseType = String(formData.get("courseType") ?? "Course").trim();
  const ingredients = String(formData.get("ingredients") ?? "").trim();
  const imageUrl = String(formData.get("photoPlaceholder") ?? "").trim();
  const displayOrder = Number.parseInt(
    String(formData.get("displayOrder") ?? "0"),
    10,
  );

  if (!eventId || !name) {
    redirect(`/events/${eventId || ""}?error=dish-required`);
  }

  const deal = await prisma.deal.findFirst({
    include: {
      chefProfile: true,
      hostProfile: true,
    },
    where: {
      eventId,
      status: { in: ["AGREED", "COMPLETED"] },
    },
  });

  if (!deal) {
    redirect(`/events/${eventId}?error=deal-required`);
  }

  if (
    !canManageEventDishes(session.user, {
      chefId: deal.chefProfileId,
      chefUserId: deal.chefProfile.userId,
      hostId: deal.hostProfileId,
      hostUserId: deal.hostProfile.userId,
    })
  ) {
    redirect(`/events/${eventId}?error=dish-permission`);
  }

  await prisma.dish.create({
    data: {
      chefProfileId: deal.chefProfileId,
      courseType,
      description,
      displayOrder: Number.isNaN(displayOrder) ? 0 : displayOrder,
      eventId,
      imageUrl: imageUrl || undefined,
      ingredients,
      name,
    },
  });

  revalidatePath(`/deals/${deal.id}`);
  revalidatePath(`/events/${eventId}`);
}
