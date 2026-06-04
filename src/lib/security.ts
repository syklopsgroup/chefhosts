import { createHash, randomBytes } from "node:crypto";
import { headers } from "next/headers";
import { prisma } from "@/lib/prisma";

const verificationTtlMs = 24 * 60 * 60 * 1000;
const mathChallengeTtlMs = 15 * 60 * 1000;

export type RateLimitInput = {
  key: string;
  action: string;
  limit: number;
  windowSeconds: number;
  userId?: string;
};

export async function checkRateLimit({
  action,
  key,
  limit,
  userId,
  windowSeconds,
}: RateLimitInput) {
  const ipAddress = await getRequestIp();
  const normalizedKey = `${action}:${key || ipAddress || "unknown"}`;
  const windowStart = new Date(Date.now() - windowSeconds * 1000);
  const count = await prisma.rateLimitEvent.count({
    where: {
      action,
      createdAt: { gte: windowStart },
      key: normalizedKey,
      result: "ALLOWED",
    },
  });
  const allowed = count < limit;

  await prisma.rateLimitEvent.create({
    data: {
      action,
      ipAddress,
      key: normalizedKey,
      result: allowed ? "ALLOWED" : "BLOCKED",
      userId,
    },
  });

  if (!allowed) {
    console.warn("[chefhosts:rate-limit]", {
      action,
      key: redactKey(normalizedKey),
      limit,
      userId,
      windowSeconds,
    });
  }

  return {
    allowed,
    remaining: Math.max(0, limit - count - 1),
  };
}

export async function getRateLimitIpKey(prefix: string) {
  return `${prefix}:ip:${(await getRequestIp()) ?? "unknown"}`;
}

export async function createMathChallenge(action: string) {
  const left = randomInt(2, 9);
  const right = randomInt(2, 9);
  const prompt = `What is ${left} + ${right}?`;

  const challenge = await prisma.mathChallenge.create({
    data: {
      action,
      answer: left + right,
      expiresAt: new Date(Date.now() + mathChallengeTtlMs),
      prompt,
    },
    select: {
      id: true,
      prompt: true,
    },
  });

  return challenge;
}

export async function verifyMathChallenge({
  action,
  answer,
  challengeId,
}: {
  action: string;
  answer: FormDataEntryValue | null;
  challengeId: FormDataEntryValue | null;
}) {
  const parsedAnswer = Number.parseInt(String(answer ?? ""), 10);

  if (!challengeId || Number.isNaN(parsedAnswer)) {
    return false;
  }

  const challenge = await prisma.mathChallenge.findUnique({
    where: { id: String(challengeId) },
  });

  if (
    !challenge ||
    challenge.action !== action ||
    challenge.usedAt ||
    challenge.expiresAt < new Date() ||
    challenge.answer !== parsedAnswer
  ) {
    return false;
  }

  await prisma.mathChallenge.update({
    where: { id: challenge.id },
    data: { usedAt: new Date() },
  });

  return true;
}

export async function createEmailVerificationToken(userId: string) {
  const rawToken = randomBytes(32).toString("base64url");
  const tokenHash = hashToken(rawToken);

  await prisma.emailVerificationToken.create({
    data: {
      expiresAt: new Date(Date.now() + verificationTtlMs),
      tokenHash,
      userId,
    },
  });

  return rawToken;
}

export async function verifyEmailToken(rawToken: string) {
  const tokenHash = hashToken(rawToken);
  const token = await prisma.emailVerificationToken.findUnique({
    include: { user: true },
    where: { tokenHash },
  });

  if (!token || token.usedAt || token.expiresAt < new Date()) {
    return { ok: false as const };
  }

  await prisma.$transaction([
    prisma.emailVerificationToken.update({
      where: { id: token.id },
      data: { usedAt: new Date() },
    }),
    prisma.user.update({
      where: { id: token.userId },
      data: { emailVerified: new Date() },
    }),
  ]);

  return { ok: true as const, email: token.user.email };
}

export async function isUserEmailVerified(userId: string) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { emailVerified: true, status: true },
  });

  return Boolean(user?.emailVerified && user.status === "ACTIVE");
}

export async function requireVerifiedFeature(
  userId: string,
  redirectTo: string,
) {
  if (!(await isUserEmailVerified(userId))) {
    const target = new URL(redirectTo, "http://chefhosts.local");
    target.searchParams.set("error", "verify-email-required");
    redirectTo = `${target.pathname}${target.search}`;
    return redirectTo;
  }

  return "";
}

export function hashToken(rawToken: string) {
  return createHash("sha256").update(rawToken).digest("hex");
}

async function getRequestIp() {
  try {
    const headerStore = await headers();
    return (
      headerStore.get("x-forwarded-for")?.split(",")[0]?.trim() ||
      headerStore.get("x-real-ip") ||
      "unknown"
    );
  } catch {
    return "unknown";
  }
}

function randomInt(min: number, max: number) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function redactKey(key: string) {
  return key.replace(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi, "[email]");
}
