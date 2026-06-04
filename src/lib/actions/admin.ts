"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { softDeleteUserAccount } from "@/lib/account-deletion";
import { requireAdmin } from "@/lib/authz";
import { prisma } from "@/lib/prisma";

export async function suspendUserAction(formData: FormData) {
  const session = await requireAdmin();
  const userId = String(formData.get("userId") ?? "");
  const reason = String(formData.get("reason") ?? "").trim();

  const target = await prisma.user.findUnique({
    where: { id: userId },
    include: { roles: true },
  });

  if (!target) {
    redirect("/admin?error=user-not-found");
  }

  if (target.roles.some((role) => role.role === "ADMIN")) {
    redirect("/admin?error=admin-suspend-blocked");
  }

  await prisma.$transaction([
    prisma.user.update({
      where: { id: userId },
      data: {
        status: "SUSPENDED",
        suspendedAt: new Date(),
        suspensionReason: reason || "Suspended by admin",
      },
    }),
    prisma.adminAuditLog.create({
      data: {
        action: "user.suspend",
        actorId: session.user.id,
        targetId: userId,
        targetType: "User",
        metadata: { reason: reason || "Suspended by admin" },
      },
    }),
  ]);

  revalidatePath("/admin");
}

export async function unsuspendUserAction(formData: FormData) {
  const session = await requireAdmin();
  const userId = String(formData.get("userId") ?? "");

  await prisma.$transaction([
    prisma.user.update({
      where: { id: userId },
      data: {
        status: "ACTIVE",
        suspendedAt: null,
        suspensionReason: null,
      },
    }),
    prisma.adminAuditLog.create({
      data: {
        action: "user.unsuspend",
        actorId: session.user.id,
        targetId: userId,
        targetType: "User",
      },
    }),
  ]);

  revalidatePath("/admin");
}

export async function deleteUserAction(formData: FormData) {
  const session = await requireAdmin();
  const userId = String(formData.get("userId") ?? "");

  if (!userId) {
    redirect("/admin?error=user-not-found");
  }

  if (userId === session.user.id) {
    redirect("/admin?error=admin-delete-self-blocked");
  }

  const deletedUser = await softDeleteUserAccount(userId);

  if (!deletedUser) {
    redirect("/admin?error=user-not-found");
  }

  await prisma.adminAuditLog.create({
    data: {
      action: "user.delete",
      actorId: session.user.id,
      targetId: userId,
      targetType: "User",
      metadata: { previousEmail: deletedUser.email },
    },
  });

  revalidatePath("/admin");
}
