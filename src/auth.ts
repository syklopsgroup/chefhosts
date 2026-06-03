import { PrismaAdapter } from "@auth/prisma-adapter";
import { compare } from "bcryptjs";
import NextAuth from "next-auth";
import type { NextAuthConfig } from "next-auth";
import Credentials from "next-auth/providers/credentials";
import Google from "next-auth/providers/google";
import { prisma } from "@/lib/prisma";

const googleClientId = process.env.AUTH_GOOGLE_ID ?? process.env.GOOGLE_CLIENT_ID;
const googleClientSecret =
  process.env.AUTH_GOOGLE_SECRET ?? process.env.GOOGLE_CLIENT_SECRET;

const providers: NextAuthConfig["providers"] = [
  Credentials({
    credentials: {
      email: { label: "Email", type: "email" },
      password: { label: "Password", type: "password" },
    },
    async authorize(credentials) {
      const email = String(credentials?.email ?? "").toLowerCase().trim();
      const password = String(credentials?.password ?? "");

      if (!email || !password) {
        return null;
      }

      const user = await prisma.user.findUnique({
        where: { email },
        include: { roles: true },
      });

      if (!user?.passwordHash) {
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
  secret: process.env.AUTH_SECRET ?? process.env.NEXTAUTH_SECRET ?? "chefhosts-dev-secret",
  session: {
    strategy: "jwt",
  },
  callbacks: {
    async signIn({ user }) {
      if (!user.email) {
        return false;
      }

      const dbUser = await prisma.user.findUnique({
        where: { email: user.email },
        include: { roles: true },
      });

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

      if (email) {
        const dbUser = await prisma.user.findUnique({
          where: { email },
          include: { roles: true },
        });

        if (dbUser) {
          token.id = dbUser.id;
          token.roles = dbUser.roles.map((role) => role.role);
          token.displayName =
            dbUser.displayName ?? dbUser.name ?? dbUser.email ?? "";
          token.image = dbUser.image ?? dbUser.imageUrl ?? token.picture ?? "";
        }
      }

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
      }

      return session;
    },
  },
});
