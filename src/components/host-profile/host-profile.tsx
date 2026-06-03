"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { readChefHostRatings } from "@/lib/chef-host-ratings";
import { getHostEvents, type HostEvent } from "@/lib/host-events";
import { getHostReputation } from "@/lib/reputation";

export function HostProfile({ hostId }: { hostId: string }) {
  const [events, setEvents] = useState<HostEvent[]>([]);
  const [summary, setSummary] = useState(() => getHostReputation(hostId));
  const [ratings, setRatings] = useState(() =>
    readChefHostRatings().filter((rating) => rating.hostId === hostId),
  );

  useEffect(() => {
    const refreshProfile = () => {
      setEvents(getHostEvents().filter((event) => event.hostId === hostId));
      setSummary(getHostReputation(hostId));
      setRatings(
        readChefHostRatings().filter((rating) => rating.hostId === hostId),
      );
    };

    refreshProfile();
    window.addEventListener("chefhosts:host-events", refreshProfile);
    window.addEventListener("chefhosts:deals", refreshProfile);
    window.addEventListener("chefhosts:chef-host-ratings", refreshProfile);

    return () => {
      window.removeEventListener("chefhosts:host-events", refreshProfile);
      window.removeEventListener("chefhosts:deals", refreshProfile);
      window.removeEventListener("chefhosts:chef-host-ratings", refreshProfile);
    };
  }, [hostId]);

  const hostName = useMemo(
    () => events[0]?.host ?? ratings[0]?.hostName ?? "Host profile",
    [events, ratings],
  );

  return (
    <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <Badge>Host profile</Badge>
      <h1 className="mt-4 text-3xl font-semibold tracking-tight text-stone-950">
        {hostName}
      </h1>
      <p className="mt-3 max-w-2xl text-stone-600">
        Chef-submitted host ratings after completed events. These are mock
        summaries for marketplace trust signals.
      </p>

      <div className="mt-8 grid gap-4 md:grid-cols-3 xl:grid-cols-6">
        <Metric label="Host rating" value={summary.overallHostScore} />
        <Metric label="Kitchen quality" value={summary.kitchenQualityScore} />
        <Metric
          label="Communication"
          value={summary.communicationScore}
        />
        <Metric
          label="Ingredient readiness"
          value={summary.ingredientReadinessScore}
        />
        <Metric
          label="Guest behavior"
          value={summary.guestBehaviorScore}
        />
        <Metric
          label="Completed hosted events"
          value={summary.completedHostedEvents}
          whole
        />
      </div>

      <div className="mt-8 grid gap-5 lg:grid-cols-[0.9fr_1.1fr]">
        <Card>
          <CardHeader>
            <h2 className="text-xl font-semibold text-stone-950">
              Hosted events
            </h2>
          </CardHeader>
          <CardContent className="space-y-3">
            {events.map((event) => (
              <Link
                key={event.id}
                className="block rounded-md border border-stone-200 p-4 hover:bg-stone-50"
                href={`/events/${event.id}`}
              >
                <p className="font-medium text-stone-950">{event.title}</p>
                <p className="mt-1 text-sm text-stone-600">
                  {event.region} · {event.dateTime}
                </p>
              </Link>
            ))}
            {events.length === 0 ? (
              <p className="text-sm text-stone-600">
                No hosted events found for this mock profile.
              </p>
            ) : null}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <h2 className="text-xl font-semibold text-stone-950">
              Recent chef feedback
            </h2>
          </CardHeader>
          <CardContent className="space-y-3">
            {ratings.map((rating) => (
              <div
                key={rating.id}
                className="rounded-md border border-stone-200 p-4 text-sm"
              >
                <div className="flex items-center justify-between gap-4">
                  <p className="font-medium text-stone-950">
                    {rating.chefName}
                  </p>
                  <Badge>{rating.overallHostingExperience.toFixed(1)}</Badge>
                </div>
                <p className="mt-2 text-stone-600">
                  Kitchen {rating.kitchenCleanliness.toFixed(1)} · Communication{" "}
                  {rating.communication.toFixed(1)} · Guests{" "}
                  {rating.guestBehavior.toFixed(1)}
                </p>
                {rating.notes ? (
                  <p className="mt-3 rounded-md bg-stone-50 p-3 text-stone-700">
                    {rating.notes}
                  </p>
                ) : null}
              </div>
            ))}
            {ratings.length === 0 ? (
              <div className="rounded-md border border-stone-200 p-4">
                <p className="text-sm text-stone-600">
                  No chef-to-host ratings yet. Complete a deal and submit a host
                  rating to populate this profile.
                </p>
              </div>
            ) : null}
            <Button asChild variant="outline">
              <Link href="/events">Browse events</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    </section>
  );
}

function Metric({
  label,
  value,
  whole = false,
}: {
  label: string;
  value: number;
  whole?: boolean;
}) {
  return (
    <Card>
      <CardContent className="pt-5">
        <p className="text-2xl font-semibold text-stone-950">
          {whole ? value : value ? value.toFixed(1) : "—"}
        </p>
        <p className="mt-2 text-sm text-stone-600">{label}</p>
      </CardContent>
    </Card>
  );
}
