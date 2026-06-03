"use server";

import { hash } from "bcryptjs";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import type { Role } from "@prisma/client";
import { requireUser } from "@/lib/authz";
import { emailEvents } from "@/lib/email/events";
import { prisma } from "@/lib/prisma";

const validRoles: Role[] = ["HOST", "CHEF"];

export async function signupAction(formData: FormData) {
  const email = String(formData.get("email") ?? "").toLowerCase().trim();
  const password = String(formData.get("password") ?? "");
  const firstName = String(formData.get("firstName") ?? "").trim();
  const lastName = String(formData.get("lastName") ?? "").trim();
  const displayName = String(formData.get("displayName") ?? "").trim();
  const city = String(formData.get("city") ?? "").trim();
  const state = String(formData.get("state") ?? "").trim();
  const roles = getRoles(formData);

  if (!email || password.length < 8) {
    redirect("/signup?error=invalid");
  }

  const existingUser = await prisma.user.findUnique({ where: { email } });

  if (existingUser) {
    redirect("/signup?error=exists");
  }

  const passwordHash = await hash(password, 12);
  const name = displayName || `${firstName} ${lastName}`.trim() || email;

  await prisma.user.create({
    data: {
      city,
      displayName: name,
      email,
      firstName,
      lastName,
      name,
      passwordHash,
      state,
      roles: {
        create: roles.map((role) => ({ role })),
      },
      chefProfile: roles.includes("CHEF")
        ? {
            create: {
              city: city || "Unknown",
              cuisines: [],
              displayName: name,
            },
          }
        : undefined,
      hostProfile: roles.includes("HOST")
        ? {
            create: {
              city: city || "Unknown",
              displayName: name,
            },
          }
        : undefined,
    },
  });

  emailEvents.accountCreated({
    actionUrl: "/login",
    email,
  });
  emailEvents.adminNewUser({
    actorName: name,
    email: process.env.CHEFHOSTS_ADMIN_EMAIL,
  });

  redirect("/login?created=1");
}

export async function updateProfileAction(formData: FormData) {
  const session = await requireUser();
  const firstName = String(formData.get("firstName") ?? "").trim();
  const lastName = String(formData.get("lastName") ?? "").trim();
  const displayName = String(formData.get("displayName") ?? "").trim();
  const bio = String(formData.get("bio") ?? "").trim();
  const city = String(formData.get("city") ?? "").trim();
  const state = String(formData.get("state") ?? "").trim();
  const image = String(formData.get("image") ?? "").trim();
  const cuisineSpecialties = splitList(formData.get("cuisineSpecialties"));
  const hostingInterests = splitList(formData.get("hostingInterests"));
  const socialLinks = {
    instagram: String(formData.get("instagram") ?? "").trim(),
    website: String(formData.get("website") ?? "").trim(),
  };

  await prisma.user.update({
    where: { id: session.user.id },
    data: {
      bio,
      city,
      cuisineSpecialties,
      displayName,
      firstName,
      image,
      imageUrl: image,
      hostingInterests,
      lastName,
      name: displayName || `${firstName} ${lastName}`.trim(),
      socialLinks,
      state,
    },
  });

  revalidatePath("/profile");
  revalidatePath("/settings");
}

export async function updatePasswordAction(formData: FormData) {
  const session = await requireUser();
  const password = String(formData.get("password") ?? "");

  if (password.length < 8) {
    redirect("/settings?error=password");
  }

  await prisma.user.update({
    where: { id: session.user.id },
    data: { passwordHash: await hash(password, 12) },
  });

  redirect("/settings?updated=password");
}

export async function updateNotificationsAction(formData: FormData) {
  const session = await requireUser();

  await prisma.user.update({
    where: { id: session.user.id },
    data: {
      notificationPreferences: {
        dealUpdates: formData.get("dealUpdates") === "on",
        emailNotifications: formData.get("emailNotifications") === "on",
        eventReminders: formData.get("eventReminders") === "on",
        guestInvites: formData.get("guestInvites") === "on",
        hostUpdates: formData.get("hostUpdates") === "on",
        chefUpdates: formData.get("chefUpdates") === "on",
        ratingSummaries: formData.get("ratingSummaries") === "on",
        adminAlerts: formData.get("adminAlerts") === "on",
      },
    },
  });

  redirect("/settings?updated=notifications");
}

export async function enableChefRoleAction() {
  const session = await requireUser();
  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    include: { roles: true },
  });

  if (!user) {
    redirect("/login");
  }

  if (!user.roles.some((role) => role.role === "CHEF")) {
    await prisma.userRole.create({
      data: {
        role: "CHEF",
        userId: user.id,
      },
    });
  }

  await prisma.chefProfile.upsert({
    where: { userId: user.id },
    update: {},
    create: {
      city: user.city ?? "Unknown",
      cuisines: user.cuisineSpecialties,
      displayName: user.displayName ?? user.name ?? user.email ?? "Chef",
      userId: user.id,
    },
  });

  emailEvents.roleAdded({
    actionUrl: "/profile",
    email: user.email,
    role: "CHEF",
  });

  revalidatePath("/profile");
  revalidatePath("/settings");
  redirect("/settings?updated=chef-role");
}

function getRoles(formData: FormData) {
  const roles = formData
    .getAll("roles")
    .map((role) => String(role))
    .filter((role): role is Role => validRoles.includes(role as Role));

  if (!roles.includes("HOST")) {
    roles.push("HOST");
  }

  return Array.from(new Set(roles));
}

function splitList(value: FormDataEntryValue | null) {
  return String(value ?? "")
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
}
