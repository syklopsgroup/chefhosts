import { EventDetail } from "@/components/host/event-detail";
import { InterestForm } from "@/components/chef/interest-form";
import { SiteHeader } from "@/components/layout/site-header";
import { auth } from "@/auth";
import { getDbEvent } from "@/lib/db-marketplace";
import { canSubmitInterest } from "@/lib/permissions";

export const dynamic = "force-dynamic";

export default async function EventDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const session = await auth();
  const event = await getDbEvent(id);
  const interestForm =
    event && event.status === "OPEN" && canSubmitInterest(session?.user, event)
      ? <InterestForm event={event} user={session?.user} />
      : null;

  return (
    <main className="min-h-screen bg-stone-50">
      <SiteHeader />
      <EventDetail eventId={id} interestForm={interestForm} user={session?.user} />
    </main>
  );
}
