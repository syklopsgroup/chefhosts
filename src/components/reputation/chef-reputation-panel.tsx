"use client";

import { useEffect, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { getChefReputation } from "@/lib/reputation";

type ChefReputation = ReturnType<typeof getChefReputation>;

export function ChefReputationPanel({
  chefId,
  fallbackCompletedEvents,
  fallbackDishes,
  fallbackRating,
}: {
  chefId: string;
  fallbackCompletedEvents: number;
  fallbackDishes: string[];
  fallbackRating: number;
}) {
  const [reputation, setReputation] = useState<ChefReputation>(() =>
    getChefReputation(chefId),
  );

  useEffect(() => {
    const refresh = () => setReputation(getChefReputation(chefId));

    refresh();
    window.addEventListener("chefhosts:guest-ratings", refresh);
    window.addEventListener("chefhosts:deals", refresh);

    return () => {
      window.removeEventListener("chefhosts:guest-ratings", refresh);
      window.removeEventListener("chefhosts:deals", refresh);
    };
  }, [chefId]);

  const topDishes =
    reputation.topDishes.length > 0
      ? reputation.topDishes.map((dish) => dish.name)
      : fallbackDishes;

  return (
    <Card>
      <CardHeader>
        <h2 className="text-xl font-semibold text-stone-950">
          Chef Reputation
        </h2>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid gap-3 sm:grid-cols-3">
          <Metric
            label="Overall chef score"
            value={reputation.overallChefScore || fallbackRating}
          />
          <Metric
            label="Average dish score"
            value={reputation.averageDishScore}
          />
          <Metric
            label="Completed chef events"
            value={
              reputation.completedChefEvents || fallbackCompletedEvents
            }
            decimals={0}
          />
        </div>
        <div className="flex flex-wrap gap-2">
          {topDishes.map((dish) => (
            <Badge className="bg-white" key={dish}>
              {dish}
            </Badge>
          ))}
        </div>
        {reputation.anonymousGuestComments.length > 0 ? (
          <div className="space-y-2">
            <p className="text-sm font-medium text-stone-950">
              Anonymous guest comments
            </p>
            {reputation.anonymousGuestComments.slice(0, 3).map((comment) => (
              <p
                className="rounded-md bg-stone-50 p-3 text-sm leading-6 text-stone-700"
                key={comment.id}
              >
                {comment.comment}
              </p>
            ))}
          </div>
        ) : (
          <p className="text-sm text-stone-600">
            Anonymous guest comments from chefed events will appear here.
          </p>
        )}
      </CardContent>
    </Card>
  );
}

function Metric({
  decimals = 1,
  label,
  value,
}: {
  decimals?: number;
  label: string;
  value: number;
}) {
  return (
    <div className="rounded-md border border-stone-200 p-3 text-sm">
      <p className="text-stone-500">{label}</p>
      <p className="mt-1 text-lg font-semibold text-stone-950">
        {value ? value.toFixed(decimals) : "—"}
      </p>
    </div>
  );
}
