import { SiteHeader } from "@/components/layout/site-header";
import { RatingPage } from "@/components/rating/rating-page";

export const dynamic = "force-dynamic";

export default async function RateEventPage({
  params,
  searchParams,
}: {
  params: Promise<{ eventId: string }>;
  searchParams: Promise<{ error?: string; invite?: string; submitted?: string; token?: string }>;
}) {
  const { eventId } = await params;
  const { error, invite, submitted, token } = await searchParams;

  return (
    <main className="min-h-screen bg-stone-50">
      <SiteHeader />
      <RatingPage
        eventId={eventId}
        error={error}
        inviteToken={invite}
        ratingToken={token ?? eventId}
        submitted={submitted === "1"}
      />
    </main>
  );
}
