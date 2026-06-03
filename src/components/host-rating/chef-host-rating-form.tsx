"use client";

import { useEffect, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import {
  getChefHostRatingForEvent,
  submitChefHostRating,
  type ChefHostRating,
  type ChefHostRatingInput,
} from "@/lib/chef-host-ratings";

const defaultValues: ChefHostRatingInput = {
  communication: 5,
  kitchenCleanliness: 5,
  ingredientReadiness: 5,
  guestBehavior: 5,
  overallHostingExperience: 5,
  notes: "",
};

export function ChefHostRatingForm({ eventId }: { eventId: string }) {
  const [values, setValues] = useState(defaultValues);
  const [rating, setRating] = useState<ChefHostRating | undefined>();

  useEffect(() => {
    setRating(getChefHostRatingForEvent(eventId));
  }, [eventId]);

  function updateScore(
    key: Exclude<keyof ChefHostRatingInput, "notes">,
    value: number,
  ) {
    setValues((current) => ({ ...current, [key]: value }));
  }

  function handleSubmit() {
    setRating(submitChefHostRating(eventId, values));
  }

  if (rating) {
    return (
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between gap-4">
            <h2 className="text-xl font-semibold text-stone-950">
              Host rating submitted
            </h2>
            <Badge>{rating.overallHostingExperience.toFixed(1)} overall</Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-3 text-sm">
          <SummaryRow label="Communication" value={rating.communication} />
          <SummaryRow
            label="Kitchen cleanliness"
            value={rating.kitchenCleanliness}
          />
          <SummaryRow
            label="Ingredient readiness"
            value={rating.ingredientReadiness}
          />
          <SummaryRow label="Guest behavior" value={rating.guestBehavior} />
          <SummaryRow
            label="Overall hosting experience"
            value={rating.overallHostingExperience}
          />
          {rating.notes ? (
            <p className="rounded-md bg-stone-50 p-3 text-stone-700">
              {rating.notes}
            </p>
          ) : null}
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <h2 className="text-xl font-semibold text-stone-950">
          Rate the host
        </h2>
        <p className="text-sm text-stone-600">
          Chef-to-host ratings unlock after event completion.
        </p>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid gap-4 md:grid-cols-2">
          <ScorePicker
            label="Communication"
            value={values.communication}
            onChange={(score) => updateScore("communication", score)}
          />
          <ScorePicker
            label="Kitchen cleanliness"
            value={values.kitchenCleanliness}
            onChange={(score) => updateScore("kitchenCleanliness", score)}
          />
          <ScorePicker
            label="Ingredient readiness"
            value={values.ingredientReadiness}
            onChange={(score) => updateScore("ingredientReadiness", score)}
          />
          <ScorePicker
            label="Guest behavior"
            value={values.guestBehavior}
            onChange={(score) => updateScore("guestBehavior", score)}
          />
          <ScorePicker
            label="Overall hosting experience"
            value={values.overallHostingExperience}
            onChange={(score) =>
              updateScore("overallHostingExperience", score)
            }
          />
        </div>
        <textarea
          className="min-h-24 w-full rounded-md border border-stone-300 bg-white px-3 py-2 text-sm outline-none focus:border-stone-950"
          onChange={(event) =>
            setValues((current) => ({
              ...current,
              notes: event.currentTarget.value,
            }))
          }
          placeholder="Optional comment about the host setup"
          value={values.notes}
        />
        <Button type="button" onClick={handleSubmit}>
          Submit host rating
        </Button>
      </CardContent>
    </Card>
  );
}

function ScorePicker({
  label,
  onChange,
  value,
}: {
  label: string;
  onChange: (score: number) => void;
  value: number;
}) {
  return (
    <div>
      <p className="text-sm font-medium text-stone-950">{label}</p>
      <div className="mt-2 flex gap-2">
        {[1, 2, 3, 4, 5].map((score) => (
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

function SummaryRow({ label, value }: { label: string; value: number }) {
  return (
    <div className="flex items-center justify-between gap-4 rounded-md border border-stone-200 p-3">
      <span className="text-stone-500">{label}</span>
      <span className="font-semibold text-stone-950">{value.toFixed(1)}</span>
    </div>
  );
}
