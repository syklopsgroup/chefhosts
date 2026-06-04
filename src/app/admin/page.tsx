import { AdminDashboard } from "@/components/admin/admin-dashboard";
import { SiteHeader } from "@/components/layout/site-header";
import { logAuthDebug } from "@/lib/auth-config";
import { requireAdmin } from "@/lib/authz";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const session = await requireAdmin();
  logAuthDebug("admin-access", {
    roles: session.user.roles,
    status: session.user.status,
    userId: session.user.id,
  });

  return (
    <main className="min-h-screen bg-stone-50">
      <SiteHeader />
      <AdminDashboard currentUserId={session.user.id} />
    </main>
  );
}
