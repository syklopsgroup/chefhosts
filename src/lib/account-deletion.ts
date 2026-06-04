import "server-only";

import { prisma } from "@/lib/prisma";

export async function softDeleteUserAccount(userId: string) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { email: true, id: true },
  });

  if (!user) {
    return null;
  }

  const deletedEmail = user.email?.startsWith(`deleted:${user.id}:`)
    ? user.email
    : user.email
      ? `deleted:${user.id}:${user.email}`
      : `deleted:${user.id}`;

  await prisma.$transaction([
    prisma.session.deleteMany({ where: { userId: user.id } }),
    prisma.account.deleteMany({ where: { userId: user.id } }),
    prisma.emailVerificationToken.deleteMany({ where: { userId: user.id } }),
    prisma.userRole.deleteMany({ where: { userId: user.id } }),
    prisma.user.update({
      where: { id: user.id },
      data: {
        deletedAt: new Date(),
        displayName: "Deleted ChefHosts user",
        email: deletedEmail,
        emailVerified: null,
        firstName: null,
        lastName: null,
        name: "Deleted ChefHosts user",
        passwordHash: null,
        status: "DELETED",
        suspendedAt: null,
        suspensionReason: null,
      },
    }),
  ]);

  return user;
}
