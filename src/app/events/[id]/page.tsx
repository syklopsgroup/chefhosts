import { EventDetail } from "@/components/host/event-detail";
import { InterestForm } from "@/components/chef/interest-form";
import { SiteHeader } from "@/components/layout/site-header";
import { auth } from "@/auth";
import { getDbEvent } from "@/lib/db-marketplace";
import { canSubmitInterest, canViewEvent, requiresEventLogin } from "@/lib/permissions";
import { notFound, redirect } from "next/navigation";

export const dynamic = "force-dynamic";

export default async function EventDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ token?: string }>;
}) {
  const { id } = await params;
  const { token } = await searchParams;
  const session = await auth();
  const event = await getDbEvent(id);

  if (!event) {
    notFound();
  }

  if (!session?.user?.id && requiresEventLogin(event)) {
    redirect(`/login?callbackUrl=${encodeURIComponent(`/events/${id}`)}`);
  }

  if (!canViewEvent({ event, shareToken: token, user: session?.user })) {
    notFound();
  }

  const interestForm =
    event && event.status === "OPEN" && canSubmitInterest(session?.user, event)
      ? <InterestForm event={event} user={session?.user} />
      : null;

  return (
    <main className="min-h-screen bg-stone-50">
      <SiteHeader />
      <EventDetail
        eventId={id}
        interestForm={interestForm}
        user={session?.user}
      />
    </main>
  );
}
