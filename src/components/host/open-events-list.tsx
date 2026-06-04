import { Badge } from "@/components/ui/badge";
import { HostEventCard } from "@/components/host/host-event-card";
import type { DbEventCard } from "@/lib/db-marketplace";

export function OpenEventsList({ events }: { events: DbEventCard[] }) {
  const openEvents = events.filter((event) => event.status === "OPEN");

  return (
    <>
      <div className="mt-6 flex items-center gap-3">
        <Badge>{openEvents.length} open</Badge>
        <p className="text-sm text-stone-600">
          Chef-facing opportunities ready for interest.
        </p>
      </div>
      <div className="mt-8 grid gap-5 md:grid-cols-3">
        {openEvents.map((event) => (
          <HostEventCard key={event.id} context="chef" event={event} />
        ))}
      </div>
    </>
  );
}
