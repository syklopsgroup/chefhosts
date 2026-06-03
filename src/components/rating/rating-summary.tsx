"use client";

import { useEffect, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { getEventRatingSummary } from "@/lib/guest-ratings";
import { getAnonymousEventComments } from "@/lib/reputation";

export function EventRatingSummary({ eventId }: { eventId: string }) {
  const [summary, setSummary] = useState(() => getEventRatingSummary(eventId));
  const [comments, setComments] = useState(() =>
    getAnonymousEventComments(eventId),
  );

  useEffect(() => {
    const refreshSummary = () => {
      setSummary(getEventRatingSummary(eventId));
      setComments(getAnonymousEventComments(eventId));
    };

    refreshSummary();
    window.addEventListener("chefhosts:guest-ratings", refreshSummary);

    return () =>
      window.removeEventListener("chefhosts:guest-ratings", refreshSummary);
  }, [eventId]);

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between gap-4">
          <h2 className="text-xl font-semibold text-stone-950">
            Rating summary
          </h2>
          <Badge>{summary.submissions} anonymous</Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-3 text-sm">
        <div className="grid grid-cols-2 gap-3">
          <Metric
            label="Chef experience"
            value={summary.chefSummary.overallExperience}
          />
          <Metric label="Timing" value={summary.chefSummary.timing} />
        </div>
        {summary.dishSummaries.slice(0, 3).map((dish) => (
          <div
            key={dish.name}
            className="flex items-center justify-between gap-3 rounded-md border border-stone-200 p-3"
          >
            <span className="font-medium text-stone-950">{dish.name}</span>
            <span className="text-stone-600">{dish.average.toFixed(1)}</span>
          </div>
        ))}
        {summary.dishSummaries.length === 0 ? (
          <EmptyState
            description="Anonymous guest scores will appear here after the rating link is shared."
            title="No ratings yet"
          />
        ) : null}
        {comments.length > 0 ? (
          <div className="space-y-2 border-t border-stone-100 pt-3">
            <p className="font-medium text-stone-950">
              Anonymous guest comments
            </p>
            {comments.slice(0, 4).map((comment) => (
              <div
                className="rounded-md bg-stone-50 p-3 text-stone-700"
                key={comment.id}
              >
                <Badge className="mb-2 bg-white">
                  {comment.kind === "DISH" ? comment.dishName : "Chef"}
                </Badge>
                <p>{comment.comment}</p>
              </div>
            ))}
          </div>
        ) : null}
      </CardContent>
    </Card>
  );
}

function Metric({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-md border border-stone-200 p-3">
      <p className="text-stone-500">{label}</p>
      <p className="mt-1 font-semibold text-stone-950">
        {value ? value.toFixed(1) : "—"}
      </p>
    </div>
  );
}
