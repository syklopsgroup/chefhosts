import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { canManageUsers } from "@/lib/permissions";

export async function requireUser() {
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/login");
  }

  if (session.user.status === "SUSPENDED") {
    redirect("/login?error=suspended");
  }

  if (session.user.status === "DELETED") {
    redirect("/login?error=deleted");
  }

  return session;
}

export async function requireVerifiedUser(redirectTo: string) {
  const session = await requireUser();

  if (!session.user.emailVerified) {
    redirect(`${redirectTo}${redirectTo.includes("?") ? "&" : "?"}error=verify-email-required`);
  }

  return session;
}

export async function requireAdmin() {
  const session = await requireUser();

  if (!canManageUsers(session.user)) {
    redirect("/dashboard");
  }

  return session;
}
