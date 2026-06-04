"use client";

import { useMemo, useState } from "react";
import { HostEventCard } from "@/components/host/host-event-card";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import type { DbEventCard } from "@/lib/db-marketplace";
import {
  canSubmitInterest,
  type PermissionUser,
} from "@/lib/permissions";

export function OpportunityBrowser({
  events,
  user,
}: {
  events: DbEventCard[];
  user?: PermissionUser | null;
}) {
  const openEvents = events.filter(
    (event) =>
      event.status === "OPEN" &&
      event.eventType === "HOST_EVENT" &&
      event.acceptingChefInterests,
  );
  const chefHostedEvents = events.filter(
    (event) => event.eventType === "CHEF_CREATED_EVENT",
  );
  const regions = useMemo(
    () => [
      "All regions",
      ...Array.from(new Set(openEvents.map((event) => event.region))),
    ],
    [openEvents],
  );
  const [region, setRegion] = useState("All regions");
  const regionEvents =
    region === "All regions"
      ? openEvents
      : openEvents.filter((event) => event.region === region);
  const visibleEvents = user
    ? regionEvents.filter((event) => canSubmitInterest(user, event))
    : regionEvents;

  return (
    <>
      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
        <label
          className="text-sm font-medium text-stone-700"
          htmlFor="opportunity-region"
        >
          Region
        </label>
        <select
          className="h-10 max-w-xs rounded-md border border-stone-300 bg-white px-3 text-sm outline-none focus:border-stone-950"
          id="opportunity-region"
          value={region}
          onChange={(event) => setRegion(event.currentTarget.value)}
        >
          {regions.map((item) => (
            <option key={item}>{item}</option>
          ))}
        </select>
        <Badge>{visibleEvents.length} open opportunities</Badge>
      </div>
      <div className="mt-8 grid gap-5 md:grid-cols-3">
        {visibleEvents.map((event) => (
          <HostEventCard key={event.id} context="chef" event={event} />
        ))}
      </div>
      {visibleEvents.length === 0 ? (
        <EmptyState
          className="mt-8"
          description="There are no open host opportunities in this region yet. Hosts can create an event and chefs will see it here immediately."
          title="No open opportunities"
        />
      ) : null}

      <div className="mt-12">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <h2 className="text-2xl font-semibold tracking-tight text-stone-950">
              Chef-hosted dining
            </h2>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-stone-600">
              Chef-created events are showcases or chef-hosted dining
              experiences. They are visible to guests, but they do not accept
              negotiation applications from other chefs.
            </p>
          </div>
          <Badge>{chefHostedEvents.length} chef-created</Badge>
        </div>
        <div className="mt-6 grid gap-5 md:grid-cols-3">
          {chefHostedEvents.map((event) => (
            <HostEventCard key={event.id} event={event} />
          ))}
        </div>
        {chefHostedEvents.length === 0 ? (
          <EmptyState
            className="mt-6"
            description="Chef-created showcases will appear here after chefs create their own dining events."
            title="No chef-hosted dining yet"
          />
        ) : null}
      </div>
    </>
  );
}
