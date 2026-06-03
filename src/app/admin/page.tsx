import { AdminDashboard } from "@/components/admin/admin-dashboard";
import { SiteHeader } from "@/components/layout/site-header";
import { requireAdmin } from "@/lib/authz";

export default async function AdminPage() {
  await requireAdmin();

  return (
    <main className="min-h-screen bg-stone-50">
      <SiteHeader />
      <AdminDashboard />
    </main>
  );
}
