import { SiteHeader } from "@/components/layout/site-header";
import { DashboardRoleSwitcher } from "@/components/auth/dashboard-role-switcher";
import { HostDashboard } from "@/components/host/host-dashboard";
import { requireUser } from "@/lib/authz";

export default async function DashboardPage() {
  const session = await requireUser();

  return (
    <main className="min-h-screen bg-stone-50">
      <SiteHeader />
      <section className="mx-auto max-w-7xl px-4 pt-10 sm:px-6 lg:px-8">
        <DashboardRoleSwitcher roles={session.user.roles} />
      </section>
      <HostDashboard user={session.user} />
    </main>
  );
}
