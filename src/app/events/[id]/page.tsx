import { EventDetail } from "@/components/host/event-detail";
import { SiteHeader } from "@/components/layout/site-header";
import { auth } from "@/auth";

export const dynamic = "force-dynamic";

export default async function EventDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const session = await auth();

  return (
    <main className="min-h-screen bg-stone-50">
      <SiteHeader />
      <EventDetail eventId={id} user={session?.user} />
    </main>
  );
}
