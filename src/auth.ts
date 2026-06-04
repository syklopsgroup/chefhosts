import { PrismaAdapter } from "@auth/prisma-adapter";
import { compare } from "bcryptjs";
import NextAuth from "next-auth";
import type { NextAuthConfig } from "next-auth";
import Credentials from "next-auth/providers/credentials";
import Google from "next-auth/providers/google";
import {
  authSecret,
  authSessionCookieName,
  logAuthDebug,
  useSecureAuthCookies,
} from "@/lib/auth-config";
import { prisma } from "@/lib/prisma";
import { checkRateLimit, getRateLimitIpKey, verifyMathChallenge } from "@/lib/security/server";

const googleClientId = process.env.AUTH_GOOGLE_ID ?? process.env.GOOGLE_CLIENT_ID;
const googleClientSecret =
  process.env.AUTH_GOOGLE_SECRET ?? process.env.GOOGLE_CLIENT_SECRET;

const providers: NextAuthConfig["providers"] = [
  Credentials({
    credentials: {
      email: { label: "Email", type: "email" },
      password: { label: "Password", type: "password" },
      mathAnswer: { label: "Math answer", type: "text" },
      mathChallengeId: { label: "Math challenge", type: "hidden" },
    },
    async authorize(credentials) {
      const email = String(credentials?.email ?? "").toLowerCase().trim();
      const password = String(credentials?.password ?? "");

      if (!email || !password) {
        return null;
      }

      const rateLimit = await checkRateLimit({
        action: "login",
        key: `${await getRateLimitIpKey("login")}:${email}`,
        limit: 10,
        windowSeconds: 15 * 60,
      });

      if (!rateLimit.allowed) {
        return null;
      }

      const puzzleOk = await verifyMathChallenge({
        action: "login",
        answer: credentials?.mathAnswer as FormDataEntryValue | null,
        challengeId: credentials?.mathChallengeId as FormDataEntryValue | null,
      });

      if (!puzzleOk) {
        return null;
      }

      const user = await prisma.user.findUnique({
        where: { email },
        include: { roles: true },
      });

      if (!user?.passwordHash || user.status !== "ACTIVE") {
        return null;
      }

      const isValidPassword = await compare(password, user.passwordHash);

      if (!isValidPassword) {
        return null;
      }

      return {
        id: user.id,
        email: user.email,
        image: user.image ?? user.imageUrl,
        name: user.displayName ?? user.name ?? email,
      };
    },
  }),
];

if (googleClientId && googleClientSecret) {
  providers.push(
    Google({
      clientId: googleClientId,
      clientSecret: googleClientSecret,
    }),
  );
}

export const { auth, handlers, signIn, signOut } = NextAuth({
  adapter: PrismaAdapter(prisma),
  pages: {
    signIn: "/login",
  },
  providers,
  secret: authSecret,
  session: {
    strategy: "jwt",
  },
  cookies: {
    sessionToken: {
      name: authSessionCookieName,
      options: {
        httpOnly: true,
        sameSite: "lax",
        path: "/",
        secure: useSecureAuthCookies,
      },
    },
  },
  trustHost:
    process.env.AUTH_TRUST_HOST === "true" ||
    process.env.NODE_ENV !== "production",
  callbacks: {
    async signIn({ user }) {
      logAuthDebug("sign-in-callback", {
        email: user.email,
        hasUserId: Boolean(user.id),
      });

      if (!user.email) {
        return false;
      }

      const dbUser = await prisma.user.findUnique({
        where: { email: user.email },
        include: { roles: true },
      });

      if (dbUser?.status !== "ACTIVE") {
        return false;
      }

      if (dbUser && dbUser.roles.length === 0) {
        await prisma.userRole.create({
          data: {
            role: "HOST",
            userId: dbUser.id,
          },
        });
      }

      return true;
    },
    async jwt({ token, user }) {
      const email = user?.email ?? token.email;

      if (user?.id) {
        token.id = user.id;
      }

      const tokenUserId = typeof token.id === "string" ? token.id : null;

      if (email || tokenUserId) {
        const dbUser = await prisma.user.findFirst({
          where: tokenUserId ? { id: tokenUserId } : { email },
          include: { roles: true },
        });

        if (dbUser) {
          token.id = dbUser.id;
          token.roles = dbUser.roles.map((role) => role.role);
          token.displayName =
            dbUser.displayName ?? dbUser.name ?? dbUser.email ?? "";
          token.image = dbUser.image ?? dbUser.imageUrl ?? token.picture ?? "";
          token.emailVerified = dbUser.emailVerified?.toISOString() ?? null;
          token.status = dbUser.status;
        }
      }

      logAuthDebug("jwt-callback", {
        hasDbUser: Boolean(token.id),
        roles: token.roles,
        status: token.status,
        tokenSub: token.sub,
      });

      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = String(token.id ?? "");
        session.user.roles = Array.isArray(token.roles)
          ? token.roles
          : [];
        session.user.displayName = String(token.displayName ?? session.user.name ?? "");
        session.user.image = String(token.image ?? session.user.image ?? "");
        session.user.emailVerified = token.emailVerified ? new Date(String(token.emailVerified)) : null;
        session.user.status = String(token.status ?? "ACTIVE");
      }

      logAuthDebug("session-callback", {
        hasSessionUser: Boolean(session.user?.id),
        roles: session.user?.roles,
        status: session.user?.status,
      });

      return session;
    },
  },
});
