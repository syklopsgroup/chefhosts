"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { DishCard } from "@/components/menu/event-menu";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { getEventDishes, type EventDish } from "@/lib/event-dishes";
import { getInviteByToken, markInviteRated } from "@/lib/event-invites";
import {
  getEventRatingSummary,
  submitGuestRatings,
  type ChefRatingInput,
  type DishRatingInput,
  type Score,
} from "@/lib/guest-ratings";
import { getHostEvent, type HostEvent } from "@/lib/host-events";
import { canSubmitRating } from "@/lib/permissions";

const defaultChefRatings: ChefRatingInput = {
  professionalism: 5,
  timing: 5,
  interaction: 5,
  overallExperience: 5,
  comment: "",
};

export function RatingPage({
  eventId,
  inviteToken,
  ratingToken,
}: {
  eventId: string;
  inviteToken?: string;
  ratingToken?: string;
}) {
  const [event, setEvent] = useState<HostEvent | undefined>();
  const [dishes, setDishes] = useState<EventDish[]>([]);
  const [dishRatings, setDishRatings] = useState<Record<string, DishRatingInput>>(
    {},
  );
  const [chefRating, setChefRating] = useState(defaultChefRatings);
  const [note, setNote] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [summary, setSummary] = useState(() => getEventRatingSummary(eventId));

  useEffect(() => {
    const refreshRatingData = () => {
      const nextDishes = getEventDishes(eventId);

      setEvent(getHostEvent(eventId));
      setDishes(nextDishes);
      setSummary(getEventRatingSummary(eventId));
      setDishRatings((current) => {
        const nextRatings = { ...current };

        for (const dish of nextDishes) {
          nextRatings[dish.id] ??= createDefaultDishRating(dish);
        }

        return nextRatings;
      });
    };

    refreshRatingData();
    window.addEventListener("chefhosts:event-dishes", refreshRatingData);
    window.addEventListener("chefhosts:guest-ratings", refreshRatingData);

    return () => {
      window.removeEventListener("chefhosts:event-dishes", refreshRatingData);
      window.removeEventListener("chefhosts:guest-ratings", refreshRatingData);
    };
  }, [eventId]);

  const orderedDishRatings = useMemo(
    () =>
      dishes.map((dish) => dishRatings[dish.id] ?? createDefaultDishRating(dish)),
    [dishes, dishRatings],
  );
  const invite = inviteToken ? getInviteByToken(inviteToken) : undefined;
  const canRate = canSubmitRating({
    attendanceStatus: invite?.status === "ACCEPTED" ? "ACCEPTED" : undefined,
    event,
    hasRated: false,
    inviteToken,
    ratingToken,
  });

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
              This event is not available in the mock event list.
            </p>
          </CardContent>
        </Card>
      </section>
    );
  }

  function updateDishScore(
    dishId: string,
    key: keyof Omit<DishRatingInput, "dishId" | "dishName">,
    score: Score,
  ) {
    setDishRatings((current) => ({
      ...current,
      [dishId]: {
        ...(current[dishId] ??
          createDefaultDishRating(dishes.find((dish) => dish.id === dishId)!)),
        [key]: score,
      },
    }));
  }

  function updateDishComment(dishId: string, comment: string) {
    setDishRatings((current) => ({
      ...current,
      [dishId]: {
        ...(current[dishId] ??
          createDefaultDishRating(dishes.find((dish) => dish.id === dishId)!)),
        comment,
      },
    }));
  }

  function updateChefScore(key: keyof ChefRatingInput, score: Score) {
    setChefRating((current) => ({ ...current, [key]: score }));
  }

  function updateChefComment(comment: string) {
    setChefRating((current) => ({ ...current, comment }));
    setNote(comment);
  }

  function handleSubmit() {
    if (!canRate) {
      return;
    }

    submitGuestRatings(eventId, orderedDishRatings, chefRating, note);
    if (inviteToken) {
      markInviteRated(inviteToken);
    }
    setSummary(getEventRatingSummary(eventId));
    setSubmitted(true);
  }

  if (submitted) {
    return (
      <section className="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:px-8">
        <Badge>Submitted anonymously</Badge>
        <h1 className="mt-4 text-3xl font-semibold tracking-tight text-stone-950">
          Thank you for rating {event.title}
        </h1>
        <p className="mt-3 text-stone-600">
          Your anonymous scores updated the mock dish and chef rating summaries.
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

      <div className={canRate ? "mt-8 space-y-5" : "mt-5 space-y-5 opacity-60"}>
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
                  <ScorePicker
                    label="Taste"
                    value={dishRatings[dish.id]?.taste ?? 5}
                    onChange={(score) => updateDishScore(dish.id, "taste", score)}
                  />
                  <ScorePicker
                    label="Presentation"
                    value={dishRatings[dish.id]?.presentation ?? 5}
                    onChange={(score) =>
                      updateDishScore(dish.id, "presentation", score)
                    }
                  />
                  <ScorePicker
                    label="Creativity"
                    value={dishRatings[dish.id]?.creativity ?? 5}
                    onChange={(score) =>
                      updateDishScore(dish.id, "creativity", score)
                    }
                  />
                  <ScorePicker
                    label="Overall"
                    value={dishRatings[dish.id]?.overall ?? 5}
                    onChange={(score) =>
                      updateDishScore(dish.id, "overall", score)
                    }
                  />
                </div>
                <textarea
                  className="min-h-20 w-full rounded-md border border-stone-300 bg-white px-3 py-2 text-sm outline-none focus:border-stone-950"
                  onChange={(event) =>
                    updateDishComment(dish.id, event.currentTarget.value)
                  }
                  placeholder="Optional anonymous comment about this dish"
                  value={dishRatings[dish.id]?.comment ?? ""}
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
            <ScorePicker
              label="Professionalism"
              value={chefRating.professionalism}
              onChange={(score) => updateChefScore("professionalism", score)}
            />
            <ScorePicker
              label="Timing"
              value={chefRating.timing}
              onChange={(score) => updateChefScore("timing", score)}
            />
            <ScorePicker
              label="Interaction"
              value={chefRating.interaction}
              onChange={(score) => updateChefScore("interaction", score)}
            />
            <ScorePicker
              label="Overall experience"
              value={chefRating.overallExperience}
              onChange={(score) => updateChefScore("overallExperience", score)}
            />
          </CardContent>
        </Card>

        <Card>
          <CardContent className="space-y-4 pt-5">
            <textarea
              className="min-h-28 w-full rounded-md border border-stone-300 bg-white px-3 py-2 text-sm outline-none focus:border-stone-950"
              onChange={(event) => updateChefComment(event.currentTarget.value)}
              placeholder="Optional anonymous comment about the chef experience"
              value={note}
            />
            <div className="flex flex-col gap-3 sm:flex-row">
              <Button type="button" onClick={handleSubmit}>
                Submit anonymous ratings
              </Button>
              <Button asChild variant="outline">
                <Link href={`/events/${event.id}`}>Back to event</Link>
              </Button>
            </div>
          </CardContent>
        </Card>

        <RatingSummaryCard summary={summary} />
      </div>
    </section>
  );
}

function ScorePicker({
  label,
  onChange,
  value,
}: {
  label: string;
  onChange: (score: Score) => void;
  value: Score;
}) {
  return (
    <div>
      <p className="text-sm font-medium text-stone-950">{label}</p>
      <div className="mt-2 flex gap-2">
        {([1, 2, 3, 4, 5] as Score[]).map((score) => (
          <button
            key={score}
            className={
              score === value
                ? "h-9 w-9 rounded-md bg-stone-950 text-sm font-medium text-white"
                : "h-9 w-9 rounded-md border border-stone-300 bg-white text-sm font-medium hover:bg-stone-100"
            }
            onClick={() => onChange(score)}
            type="button"
          >
            {score}
          </button>
        ))}
      </div>
    </div>
  );
}

function RatingSummaryCard({
  className,
  summary,
}: {
  className?: string;
  summary: ReturnType<typeof getEventRatingSummary>;
}) {
  return (
    <Card className={className}>
      <CardHeader>
        <div className="flex items-center justify-between gap-4">
          <h2 className="text-xl font-semibold text-stone-950">
            Mock rating summary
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

function createDefaultDishRating(dish: EventDish): DishRatingInput {
  return {
    dishId: dish.id,
    dishName: dish.name,
    taste: 5,
    presentation: 5,
    creativity: 5,
    overall: 5,
    comment: "",
  };
}
