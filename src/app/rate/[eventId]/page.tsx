import { SiteHeader } from "@/components/layout/site-header";
import { RatingPage } from "@/components/rating/rating-page";

export default async function RateEventPage({
  params,
  searchParams,
}: {
  params: Promise<{ eventId: string }>;
  searchParams: Promise<{ invite?: string; token?: string }>;
}) {
  const { eventId } = await params;
  const { invite, token } = await searchParams;

  return (
    <main className="min-h-screen bg-stone-50">
      <SiteHeader />
      <RatingPage eventId={eventId} inviteToken={invite} ratingToken={token ?? eventId} />
    </main>
  );
}
