import { SiteHeader } from "@/components/layout/site-header";
import { DashboardRoleSwitcher } from "@/components/auth/dashboard-role-switcher";
import { HostDashboard } from "@/components/host/host-dashboard";
import { logAuthDebug } from "@/lib/auth-config";
import { requireUser } from "@/lib/authz";
import { getMarketplaceEvents } from "@/lib/db-marketplace";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const session = await requireUser();
  logAuthDebug("dashboard-access", {
    roles: session.user.roles,
    status: session.user.status,
    userId: session.user.id,
  });
  const [events, attendingRows] = await Promise.all([
    getMarketplaceEvents(),
    prisma.eventGuest.findMany({
      where: {
        userId: session.user.id,
        attendanceStatus: { in: ["ACCEPTED", "ATTENDED"] },
      },
    }),
  ]);
  const attendingEvents = events.filter((event) =>
    attendingRows.some((guest) => guest.eventId === event.id),
  );

  return (
    <main className="min-h-screen bg-stone-50">
      <SiteHeader />
      <section className="mx-auto max-w-7xl px-4 pt-10 sm:px-6 lg:px-8">
        <DashboardRoleSwitcher roles={session.user.roles} />
      </section>
      <HostDashboard
        attendingEvents={attendingEvents}
        events={events}
        user={session.user}
      />
    </main>
  );
}
