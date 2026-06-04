import { EventInviteDashboard } from "@/components/invites/event-invite-dashboard";
import { SiteHeader } from "@/components/layout/site-header";
import { requireUser } from "@/lib/authz";

export const dynamic = "force-dynamic";

export default async function EventInvitesPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await requireUser();
  const { id } = await params;

  return (
    <main className="min-h-screen bg-stone-50">
      <SiteHeader />
      <EventInviteDashboard eventId={id} user={session.user} />
    </main>
  );
}
