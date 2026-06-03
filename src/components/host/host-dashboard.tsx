"use client";

import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { HostEventCard } from "@/components/host/host-event-card";
import { useHostEvents } from "@/components/host/use-host-events";
import { EmptyState } from "@/components/ui/empty-state";
import { getAllEventGuests } from "@/lib/event-invites";
import {
  canEditEvent,
  getMarketplaceActor,
  hasRole,
  isAdmin,
  type PermissionUser,
} from "@/lib/permissions";

export function HostDashboard({ user }: { user: PermissionUser }) {
  const allEvents = useHostEvents();
  const actor = getMarketplaceActor(user);
  const events = allEvents.filter((event) => canEditEvent(user, event));
  const chefEvents = hasRole(user, "CHEF")
    ? allEvents.filter((event) => event.chefId && actor.chefIds.includes(event.chefId))
    : [];
  const attendingEvents = getAllEventGuests()
    .filter(
      (guest) =>
        guest.userId === user.id &&
        (guest.attendanceStatus === "ACCEPTED" ||
          guest.attendanceStatus === "ATTENDED"),
    )
    .map((guest) => allEvents.find((event) => event.id === guest.eventId))
    .filter(Boolean);
  const openEvents = events.filter((event) => event.status === "OPEN");
  const negotiatingEvents = events.filter(
    (event) => event.status === "NEGOTIATING",
  );

  return (
    <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <Badge>Host flow</Badge>
          <h1 className="mt-4 text-3xl font-semibold tracking-tight text-stone-950">
            Dashboard
          </h1>
          <p className="mt-3 max-w-2xl text-stone-600">
            Manage hosted events, chef work, and events you are attending
            through invitations.
          </p>
        </div>
        <Button asChild>
          <Link href="/events/new">Create event</Link>
        </Button>
      </div>

      <div className="mt-8 grid gap-4 md:grid-cols-3">
        <Card>
          <CardContent className="pt-5">
            <p className="text-3xl font-semibold text-stone-950">
              {openEvents.length}
            </p>
            <p className="mt-2 text-sm text-stone-600">Open for chefs</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-5">
            <p className="text-3xl font-semibold text-stone-950">
              {negotiatingEvents.length}
            </p>
            <p className="mt-2 text-sm text-stone-600">Negotiating</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-5">
            <p className="text-3xl font-semibold text-stone-950">
              {events.length}
            </p>
            <p className="mt-2 text-sm text-stone-600">My hosted events</p>
          </CardContent>
        </Card>
      </div>

      <Card className="mt-8">
        <CardHeader>
          <h2 className="text-xl font-semibold text-stone-950">
            My Hosted Events
          </h2>
        </CardHeader>
        <CardContent>
          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {events.map((event) => (
              <HostEventCard key={event.id} event={event} />
            ))}
          </div>
          {events.length === 0 ? (
            <EmptyState
              className="mt-4"
              description={
                isAdmin(user)
                  ? "No host events have been created in the mock workspace yet."
                  : "Create a private dining opportunity to start matching with chefs."
              }
              title={isAdmin(user) ? "No events yet" : "No host events yet"}
            />
          ) : null}
        </CardContent>
      </Card>

      {hasRole(user, "CHEF") ? (
        <Card className="mt-8">
          <CardHeader>
            <h2 className="text-xl font-semibold text-stone-950">
              My Chef Events
            </h2>
          </CardHeader>
          <CardContent>
            <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
              {chefEvents.map((event) => (
                <HostEventCard key={event.id} event={event} />
              ))}
            </div>
            {chefEvents.length === 0 ? (
              <EmptyState
                className="mt-4"
                description="Chef-created or booked cooking events will appear here."
                title="No chef events yet"
              />
            ) : null}
          </CardContent>
        </Card>
      ) : null}

      <Card className="mt-8">
        <CardHeader>
          <h2 className="text-xl font-semibold text-stone-950">
            Events I&apos;m Attending
          </h2>
        </CardHeader>
        <CardContent>
          <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {attendingEvents.map((event) => (
              event ? <HostEventCard key={event.id} event={event} /> : null
            ))}
          </div>
          {attendingEvents.length === 0 ? (
            <EmptyState
              className="mt-4"
              description="Accepted guest invitations will appear here. Attending as a guest does not add an account role."
              title="No attending events yet"
            />
          ) : null}
        </CardContent>
      </Card>
    </section>
  );
}
