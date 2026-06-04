import type { DefaultSession } from "next-auth";
import type { Role } from "@prisma/client";

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      roles: Role[];
      displayName: string;
      emailVerified: Date | null;
      status: string;
    } & DefaultSession["user"];
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    id?: string;
    roles?: Role[];
    displayName?: string;
    emailVerified?: string | null;
    status?: string;
  }
}
