import Link from "next/link";
import { auth } from "@/auth";
import { submitGuestRatingAction } from "@/lib/actions/ratings";
import { DishCard } from "@/components/menu/event-menu";
import { MathChallengeFields } from "@/components/security/math-challenge-fields";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { SubmitButton } from "@/components/ui/submit-button";
import {
  getDbEvent,
  getDbEventDishes,
  getEventRatingSummary,
} from "@/lib/db-marketplace";
import { prisma } from "@/lib/prisma";
import { createMathChallenge } from "@/lib/security/server";

export async function RatingPage({
  error,
  eventId,
  inviteToken,
  ratingToken,
  submitted,
}: {
  error?: string;
  eventId: string;
  inviteToken?: string;
  ratingToken?: string;
  submitted?: boolean;
}) {
  const [event, dishes, summary, session] = await Promise.all([
    getDbEvent(eventId),
    getDbEventDishes(eventId),
    getEventRatingSummary(eventId),
    auth(),
  ]);
  const invite = inviteToken
    ? await prisma.eventInvite.findUnique({
        include: { guests: true },
        where: { inviteToken },
      })
    : null;
  const hasRated = invite?.guests.some((guest) => guest.hasRated) ?? false;
  const canRate = Boolean(
    event &&
      !hasRated &&
      (ratingToken === eventId ||
        (invite && invite.eventId === eventId && invite.status === "ACCEPTED")),
  );
  const errorMessage = getRatingErrorMessage(error);

  if (!event) {
    return (
      <section className="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:px-8">
        <Card>
          <CardContent className="pt-5">
            <Badge>Event not found</Badge>
            <h1 className="mt-4 text-3xl font-semibold tracking-tight text-stone-950">
              Rating unavailable
            </h1>
            <p className="mt-3 text-stone-600">
              This event is not available in the database.
            </p>
          </CardContent>
        </Card>
      </section>
    );
  }

  const challenge = session?.user?.id
    ? null
    : await createMathChallenge("guest-rating");

  if (submitted) {
    return (
      <section className="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:px-8">
        <Badge>Submitted anonymously</Badge>
        <h1 className="mt-4 text-3xl font-semibold tracking-tight text-stone-950">
          Thank you for rating {event.title}
        </h1>
        <p className="mt-3 text-stone-600">
          Your anonymous scores updated the database-backed dish and chef rating
          summaries.
        </p>
        <RatingSummaryCard className="mt-8" summary={summary} />
        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <Button asChild>
            <Link href={`/events/${event.id}`}>Back to event</Link>
          </Button>
          <Button asChild variant="outline">
            <Link href="/events">Browse events</Link>
          </Button>
        </div>
      </section>
    );
  }

  return (
    <section className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
      <Badge>No login required</Badge>
      <h1 className="mt-4 text-3xl font-semibold tracking-tight text-stone-950">
        Rate {event.title}
      </h1>
      <p className="mt-3 max-w-2xl text-stone-600">
        Anonymous guest ratings help chefs build reputation. Rate every dish
        across taste, presentation, creativity, and overall quality.
      </p>
      {errorMessage ? (
        <div className="mt-6 rounded-md border border-amber-200 bg-amber-50 p-4 text-sm leading-6 text-amber-950">
          {errorMessage}
        </div>
      ) : null}
      {!canRate ? (
        <Card className="mt-8">
          <CardContent className="pt-5">
            <Badge>Rating access required</Badge>
            <p className="mt-3 text-sm leading-6 text-stone-600">
              Use a valid invite link, attendance record, or event QR/rating
              token to submit anonymous ratings.
            </p>
          </CardContent>
        </Card>
      ) : null}

      <form
        action={submitGuestRatingAction}
        className={canRate ? "mt-8 space-y-5" : "mt-5 space-y-5 opacity-60"}
      >
        <input name="eventId" type="hidden" value={event.id} />
        <input name="inviteToken" type="hidden" value={inviteToken ?? ""} />
        <input name="ratingToken" type="hidden" value={ratingToken ?? ""} />
        <Card>
          <CardHeader>
            <h2 className="text-xl font-semibold text-stone-950">
              Dish ratings
            </h2>
          </CardHeader>
          <CardContent className="space-y-5">
            {dishes.map((dish) => (
              <div
                key={dish.id}
                className="space-y-4 rounded-md border border-stone-200 p-4"
              >
                <DishCard dish={dish} />
                <div className="grid gap-4 md:grid-cols-2">
                  <ScorePicker label="Taste" name={`taste_${dish.id}`} />
                  <ScorePicker
                    label="Presentation"
                    name={`presentation_${dish.id}`}
                  />
                  <ScorePicker
                    label="Creativity"
                    name={`creativity_${dish.id}`}
                  />
                  <ScorePicker label="Overall" name={`overall_${dish.id}`} />
                </div>
                <textarea
                  className="min-h-20 w-full rounded-md border border-stone-300 bg-white px-3 py-2 text-sm outline-none focus:border-stone-950"
                  name={`dishComment_${dish.id}`}
                  placeholder="Optional anonymous comment about this dish"
                />
              </div>
            ))}
            {dishes.length === 0 ? (
              <p className="text-sm text-stone-600">
                No dishes have been added for guest rating yet.
              </p>
            ) : null}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <h2 className="text-xl font-semibold text-stone-950">
              Chef overall
            </h2>
          </CardHeader>
          <CardContent className="grid gap-4 md:grid-cols-2">
            <ScorePicker label="Professionalism" name="chefProfessionalism" />
            <ScorePicker label="Timing" name="chefTiming" />
            <ScorePicker label="Interaction" name="chefInteraction" />
            <ScorePicker
              label="Overall experience"
              name="chefOverallExperience"
            />
          </CardContent>
        </Card>

        <Card>
          <CardContent className="space-y-4 pt-5">
            <textarea
              className="min-h-28 w-full rounded-md border border-stone-300 bg-white px-3 py-2 text-sm outline-none focus:border-stone-950"
              name="chefComment"
              placeholder="Optional anonymous comment about the chef experience"
            />
            <div className="flex flex-col gap-3 sm:flex-row">
              {challenge ? (
                <div className="w-full sm:max-w-xs">
                  <MathChallengeFields challenge={challenge} />
                </div>
              ) : null}
              <SubmitButton disabled={!canRate} pendingText="Submitting ratings...">
                Submit anonymous ratings
              </SubmitButton>
              <Button asChild variant="outline">
                <Link href={`/events/${event.id}`}>Back to event</Link>
              </Button>
            </div>
          </CardContent>
        </Card>

        <RatingSummaryCard summary={summary} />
      </form>
    </section>
  );
}

function getRatingErrorMessage(error?: string) {
  if (error === "already-rated") {
    return "You have already rated this event. Thank you!";
  }

  if (error === "verify-email-required") {
    return "Please verify your email before using this feature.";
  }

  if (error === "math") {
    return "Please solve the math puzzle and try again.";
  }

  if (error === "rate-limit") {
    return "Too many attempts. Please try again later.";
  }

  if (error === "rating-access") {
    return "Use a valid invite link, attendance record, or event rating token.";
  }

  return "";
}

function ScorePicker({ label, name }: { label: string; name: string }) {
  return (
    <label>
      <p className="text-sm font-medium text-stone-950">{label}</p>
      <select
        className="mt-2 h-10 rounded-md border border-stone-300 bg-white px-3 text-sm outline-none focus:border-stone-950"
        defaultValue="5"
        name={name}
      >
        {[1, 2, 3, 4, 5].map((score) => (
          <option key={score} value={score}>
            {score}
          </option>
        ))}
      </select>
    </label>
  );
}

function RatingSummaryCard({
  className,
  summary,
}: {
  className?: string;
  summary: Awaited<ReturnType<typeof getEventRatingSummary>>;
}) {
  return (
    <Card className={className}>
      <CardHeader>
        <div className="flex items-center justify-between gap-4">
          <h2 className="text-xl font-semibold text-stone-950">
            Rating summary
          </h2>
          <Badge>{summary.submissions} submissions</Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid gap-3 md:grid-cols-4">
          <SummaryMetric
            label="Professionalism"
            value={summary.chefSummary.professionalism}
          />
          <SummaryMetric label="Timing" value={summary.chefSummary.timing} />
          <SummaryMetric
            label="Interaction"
            value={summary.chefSummary.interaction}
          />
          <SummaryMetric
            label="Experience"
            value={summary.chefSummary.overallExperience}
          />
        </div>
        {summary.dishSummaries.length > 0 ? (
          <div className="space-y-2">
            {summary.dishSummaries.map((dish) => (
              <div
                key={dish.name}
                className="flex items-center justify-between gap-4 rounded-md border border-stone-200 p-3 text-sm"
              >
                <span className="font-medium text-stone-950">{dish.name}</span>
                <span className="text-stone-600">
                  {dish.average.toFixed(1)} overall · {dish.count} ratings
                </span>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-stone-600">
            No anonymous ratings have been submitted yet.
          </p>
        )}
      </CardContent>
    </Card>
  );
}

function SummaryMetric({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-md border border-stone-200 p-3 text-sm">
      <p className="text-stone-500">{label}</p>
      <p className="mt-1 text-lg font-semibold text-stone-950">
        {value ? value.toFixed(1) : "—"}
      </p>
    </div>
  );
}
