import { AdminDashboard } from "@/components/admin/admin-dashboard";
import { SiteHeader } from "@/components/layout/site-header";
import { requireAdmin } from "@/lib/authz";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const session = await requireAdmin();

  return (
    <main className="min-h-screen bg-stone-50">
      <SiteHeader />
      <AdminDashboard currentUserId={session.user.id} />
    </main>
  );
}
