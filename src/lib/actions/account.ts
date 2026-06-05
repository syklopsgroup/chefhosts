"use server";

import { randomUUID } from "node:crypto";
import { hash } from "bcryptjs";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import type { Role } from "@prisma/client";
import { signOut } from "@/auth";
import { softDeleteUserAccount } from "@/lib/account-deletion";
import { requireUser } from "@/lib/authz";
import { normalizeInstagram } from "@/lib/contact";
import { emailEvents } from "@/lib/email/events";
import { prisma } from "@/lib/prisma";
import {
  checkRateLimit,
  createEmailVerificationToken,
  getRateLimitIpKey,
  verifyMathChallenge,
} from "@/lib/security/server";

const validRoles: Role[] = ["HOST", "CHEF"];

export async function signupAction(formData: FormData) {
  const requestId = randomUUID();
  const email = String(formData.get("email") ?? "").toLowerCase().trim();
  const password = String(formData.get("password") ?? "");
  const firstName = String(formData.get("firstName") ?? "").trim();
  const lastName = String(formData.get("lastName") ?? "").trim();
  const displayName = String(formData.get("displayName") ?? "").trim();
  const city = String(formData.get("city") ?? "").trim();
  const state = String(formData.get("state") ?? "").trim();
  const roles = getRoles(formData);

  const rateLimit = await checkRateLimit({
    action: "signup",
    key: await getRateLimitIpKey("signup"),
    limit: 5,
    windowSeconds: 60 * 60,
  });

  if (!rateLimit.allowed) {
    redirect("/signup?error=rate-limit");
  }

  const puzzleOk = await verifyMathChallenge({
    action: "signup",
    answer: formData.get("mathAnswer"),
    challengeId: formData.get("mathChallengeId"),
  });

  if (!puzzleOk) {
    redirect("/signup?error=math");
  }

  if (!email || password.length < 8) {
    redirect("/signup?error=invalid");
  }

  logSignupInfo("signup-start", {
    email,
    requestId,
    roles,
  });

  let existingUser: { id: string } | null = null;

  try {
    await verifySignupDatabaseState(requestId);
    existingUser = await prisma.user.findUnique({
      select: { id: true },
      where: { email },
    });
  } catch (error) {
    logSignupFailure("signup-prerequisite-failed", error, {
      email,
      requestId,
    });
    redirect(`/signup?error=server&rid=${requestId}`);
  }

  if (existingUser) {
    redirect("/signup?error=exists");
  }

  const name = displayName || `${firstName} ${lastName}`.trim() || email;
  let userId = "";

  try {
    const passwordHash = await hash(password, 12);
    const user = await prisma.user.create({
      data: {
        city,
        displayName: name,
        email,
        emailVerified: null,
        firstName,
        lastName,
        name,
        notificationPreferences: getDefaultNotificationPreferences(),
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
      select: { id: true },
    });

    userId = user.id;
  } catch (error) {
    logSignupFailure("signup-write-failed", error, {
      email,
      requestId,
      roles,
    });
    redirect(`/signup?error=server&rid=${requestId}`);
  }

  await sendVerificationEmailSafely({ email, requestId, userId });
  sendSignupEmailsSafely({ email, name, requestId });
  logSignupInfo("signup-created", {
    email,
    requestId,
    roles,
    userId,
  });

  redirect("/login?created=1");
}

export async function resendVerificationEmailAction(formData: FormData) {
  const email = String(formData.get("email") ?? "").toLowerCase().trim();

  const puzzleOk = await verifyMathChallenge({
    action: "resend-verification",
    answer: formData.get("mathAnswer"),
    challengeId: formData.get("mathChallengeId"),
  });

  if (!puzzleOk) {
    redirect("/verify-email/resend?error=math");
  }

  const rateLimit = await checkRateLimit({
    action: "resend-verification",
    key: `resend:${email}`,
    limit: 3,
    windowSeconds: 60 * 60,
  });

  if (!rateLimit.allowed) {
    redirect("/verify-email/resend?error=rate-limit");
  }

  const user = await prisma.user.findUnique({
    where: { email },
    select: { email: true, emailVerified: true, id: true },
  });

  if (user && !user.emailVerified) {
    await sendVerificationEmailSafely({
      email: user.email ?? email,
      requestId: randomUUID(),
      userId: user.id,
    });
  }

  redirect("/verify-email/resend?sent=1");
}

export async function resendOwnVerificationEmailAction() {
  const session = await requireUser();

  const rateLimit = await checkRateLimit({
    action: "resend-verification",
    key: `resend:user:${session.user.id}`,
    limit: 3,
    userId: session.user.id,
    windowSeconds: 60 * 60,
  });

  if (!rateLimit.allowed) {
    redirect("/settings?error=rate-limit");
  }

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { email: true, emailVerified: true, id: true },
  });

  if (user?.email && !user.emailVerified) {
    await sendVerificationEmailSafely({
      email: user.email,
      requestId: randomUUID(),
      userId: user.id,
    });
  }

  redirect("/settings?updated=verification-sent");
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
  const contactEmail = String(formData.get("contactEmail") ?? "").trim();
  const socialLinks = {
    contactEmail,
    contactInstagram: normalizeInstagram(
      String(formData.get("contactInstagram") ?? "").trim(),
    ),
    instagram: String(formData.get("instagram") ?? "").trim(),
    showContactEmail: formData.get("showContactEmail") === "on",
    showContactInstagram: formData.get("showContactInstagram") === "on",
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
  revalidatePath("/chefs");
  revalidatePath(`/chefs/${session.user.id}`);
  revalidatePath(`/hosts/${session.user.id}`);
  redirect("/settings?updated=profile");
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

  if (!user.emailVerified) {
    redirect("/settings?error=verify-email-required");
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

export async function deleteOwnAccountAction() {
  const session = await requireUser();

  await softDeleteUserAccount(session.user.id);

  await signOut({ redirectTo: "/login?deleted=1" });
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

async function verifySignupDatabaseState(requestId: string) {
  const tableRows = await prisma.$queryRaw<
    Array<{ exists: boolean; table_name: string }>
  >`
    select
      table_name,
      exists (
        select 1
        from information_schema.tables actual
        where actual.table_schema = required.table_schema
          and actual.table_name = required.table_name
      ) as exists
    from (
      values
        ('public', 'User'),
        ('public', 'Account'),
        ('public', 'Session'),
        ('public', 'UserRole'),
        ('public', 'HostProfile'),
        ('public', 'EmailVerificationToken'),
        ('public', 'RateLimitEvent'),
        ('public', 'MathChallenge')
    ) as required(table_schema, table_name)
  `;
  const missingTables = tableRows
    .filter((row) => !row.exists)
    .map((row) => row.table_name);

  const settingsColumn = await prisma.$queryRaw<Array<{ exists: boolean }>>`
    select exists (
      select 1
      from information_schema.columns
      where table_schema = 'public'
        and table_name = 'User'
        and column_name = 'notificationPreferences'
    ) as exists
  `;

  if (missingTables.length > 0 || !settingsColumn[0]?.exists) {
    const details = {
      missingTables,
      notificationPreferencesColumn: Boolean(settingsColumn[0]?.exists),
      requestId,
    };

    console.error("[chefhosts:signup:db-state]", details);
    throw new Error("Signup database prerequisites are missing.");
  }
}

async function sendVerificationEmailSafely({
  email,
  requestId,
  userId,
}: {
  email: string;
  requestId: string;
  userId: string;
}) {
  try {
    const token = await createEmailVerificationToken(userId);

    emailEvents.verifyAccount({
      actionUrl: `/verify-email?token=${token}`,
      email,
    });
  } catch (error) {
    logSignupFailure("signup-verification-email-failed", error, {
      email,
      requestId,
    });
  }
}

function sendSignupEmailsSafely({
  email,
  name,
  requestId,
}: {
  email: string;
  name: string;
  requestId: string;
}) {
  try {
    emailEvents.accountCreated({
      actionUrl: "/login",
      email,
    });
  } catch (error) {
    logSignupFailure("signup-account-email-failed", error, {
      email,
      requestId,
    });
  }

  try {
    emailEvents.adminNewUser({
      actorName: name,
      email: process.env.CHEFHOSTS_ADMIN_EMAIL,
    });
  } catch (error) {
    logSignupFailure("signup-admin-email-failed", error, {
      email,
      requestId,
    });
  }
}

function getDefaultNotificationPreferences() {
  return {
    adminAlerts: false,
    chefUpdates: true,
    dealUpdates: true,
    emailNotifications: true,
    eventReminders: true,
    guestInvites: true,
    hostUpdates: true,
    ratingSummaries: true,
  };
}

function logSignupInfo(
  event: string,
  metadata: Record<string, unknown>,
) {
  console.info("[chefhosts:signup]", {
    ...metadata,
    env: getSignupEnvSummary(),
    event,
  });
}

function logSignupFailure(
  event: string,
  error: unknown,
  metadata: Record<string, unknown>,
) {
  console.error("[chefhosts:signup:error]", {
    ...metadata,
    env: getSignupEnvSummary(),
    error:
      error instanceof Error
        ? {
            message: error.message,
            name: error.name,
            stack: process.env.NODE_ENV === "production" ? undefined : error.stack,
          }
        : { message: "Unknown signup error" },
    event,
  });
}

function getSignupEnvSummary() {
  return {
    AUTH_SECRET: Boolean(process.env.AUTH_SECRET),
    AUTH_TRUST_HOST: process.env.AUTH_TRUST_HOST ?? null,
    AUTH_URL: Boolean(process.env.AUTH_URL),
    DATABASE_URL: Boolean(process.env.DATABASE_URL),
    NEXT_PUBLIC_APP_URL: Boolean(process.env.NEXT_PUBLIC_APP_URL),
    NODE_ENV: process.env.NODE_ENV,
  };
}
