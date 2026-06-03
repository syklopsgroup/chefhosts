"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import {
  createEventInvite,
  getEventGuests,
  getEventInvites,
  type EventGuest,
  type EventInvite,
} from "@/lib/event-invites";
import { getHostEvent, type HostEvent } from "@/lib/host-events";
import {
  canSeeGuestInviteList,
  canSendGuestInvites,
  type PermissionUser,
} from "@/lib/permissions";

export function EventInviteDashboard({
  eventId,
  user,
}: {
  eventId: string;
  user: PermissionUser;
}) {
  const [event, setEvent] = useState<HostEvent | undefined>();
  const [invites, setInvites] = useState<EventInvite[]>([]);
  const [guests, setGuests] = useState<EventGuest[]>([]);
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");

  const latestInvite = invites[0];
  const inviteUrl = useMemo(() => {
    if (!latestInvite || typeof window === "undefined") {
      return "";
    }

    return `${window.location.origin}/invite/${latestInvite.inviteToken}`;
  }, [latestInvite]);

  useEffect(() => {
    const refreshInvites = () => {
      setEvent(getHostEvent(eventId));
      setInvites(getEventInvites(eventId));
      setGuests(getEventGuests(eventId));
    };

    refreshInvites();
    window.addEventListener("chefhosts:event-invites", refreshInvites);

    return () =>
      window.removeEventListener("chefhosts:event-invites", refreshInvites);
  }, [eventId]);

  if (!event) {
    return (
      <section className="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:px-8">
        <Card>
          <CardContent className="pt-5">
            <Badge>Event not found</Badge>
            <h1 className="mt-4 text-3xl font-semibold tracking-tight text-stone-950">
              Invite dashboard unavailable
            </h1>
            <p className="mt-3 text-stone-600">
              This event is not available in the mock event list.
            </p>
            <Button asChild className="mt-6">
              <Link href="/events">Back to events</Link>
            </Button>
          </CardContent>
        </Card>
      </section>
    );
  }

  if (!canSeeGuestInviteList(user, event)) {
    return (
      <section className="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:px-8">
        <Card>
          <CardContent className="pt-5">
            <Badge>Private invites</Badge>
            <h1 className="mt-4 text-3xl font-semibold tracking-tight text-stone-950">
              Guest list unavailable
            </h1>
            <p className="mt-3 text-stone-600">
              Only the event owner and admins can generate invites or view guest
              attendance lists.
            </p>
            <Button asChild className="mt-6">
              <Link href={`/events/${event.id}`}>Back to event</Link>
            </Button>
          </CardContent>
        </Card>
      </section>
    );
  }

  const pendingInvites = invites.filter((invite) => invite.status === "SENT");
  const acceptedGuests = guests.filter(
    (guest) =>
      guest.attendanceStatus === "ACCEPTED" ||
      guest.attendanceStatus === "ATTENDED",
  );
  const declinedGuests = guests.filter(
    (guest) => guest.attendanceStatus === "DECLINED",
  );

  function handleGenerateInvite() {
    if (!event || !canSendGuestInvites(user, event)) {
      return;
    }

    const invite = createEventInvite({ email, event, user });
    const url = `${window.location.origin}/invite/${invite.inviteToken}`;

    setMessage(
      invite.mockEmailQueued
        ? `Invite created and mock email notification queued for ${invite.email}.`
        : "Invite link created. Share it manually with guests.",
    );
    setEmail("");

    void navigator.clipboard?.writeText(url).catch(() => undefined);
  }

  async function handleCopyInvite() {
    if (!inviteUrl) {
      return;
    }

    await navigator.clipboard?.writeText(inviteUrl).catch(() => undefined);
    setMessage("Invite link copied.");
  }

  return (
    <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <Badge>Guest invitations</Badge>
          <h1 className="mt-4 text-3xl font-semibold tracking-tight text-stone-950">
            Invite guests to {event.title}
          </h1>
          <p className="mt-3 max-w-2xl text-stone-600">
            Generate a private invite link, share it manually, and track pending,
            accepted, and declined guests. Email uses the configured MVP provider.
          </p>
        </div>
        <Button asChild variant="outline">
          <Link href={`/events/${event.id}`}>Back to event</Link>
        </Button>
      </div>

      <div className="mt-8 grid gap-5 lg:grid-cols-[0.9fr_1.1fr]">
        <Card>
          <CardHeader>
            <h2 className="text-xl font-semibold text-stone-950">
              Generate invite
            </h2>
            <p className="text-sm text-stone-600">
              Add an email to send a notification through the configured provider,
              or leave it blank for a shareable link.
            </p>
          </CardHeader>
          <CardContent className="space-y-4">
            <label className="block space-y-2 text-sm font-medium">
              <span>Guest email optional</span>
              <input
                className="h-10 w-full rounded-md border border-stone-300 bg-white px-3 text-sm outline-none focus:border-stone-950"
                onChange={(event) => setEmail(event.currentTarget.value)}
                placeholder="guest@example.com"
                type="email"
                value={email}
              />
            </label>
            <Button type="button" onClick={handleGenerateInvite}>
              Generate invite link
            </Button>
            {inviteUrl ? (
              <div className="rounded-md border border-stone-200 p-3">
                <p className="text-xs font-medium uppercase tracking-wide text-stone-500">
                  Latest invite link
                </p>
                <p className="mt-2 break-all font-mono text-xs text-stone-700">
                  {inviteUrl}
                </p>
                <div className="mt-3 flex flex-col gap-2 sm:flex-row">
                  <Button type="button" variant="outline" onClick={handleCopyInvite}>
                    Copy invite link
                  </Button>
                  <Button asChild variant="ghost">
                    <Link href={`/invite/${latestInvite.inviteToken}`}>
                      Open invite
                    </Link>
                  </Button>
                </div>
              </div>
            ) : null}
            {message ? (
              <p className="rounded-md bg-emerald-50 p-3 text-sm text-emerald-900">
                {message}
              </p>
            ) : null}
          </CardContent>
        </Card>

        <div className="grid gap-4 sm:grid-cols-3">
          <Metric label="Pending" value={pendingInvites.length} />
          <Metric label="Accepted" value={acceptedGuests.length} />
          <Metric label="Declined" value={declinedGuests.length} />
        </div>
      </div>

      <div className="mt-6 grid gap-5 lg:grid-cols-3">
        <InviteList
          empty="No pending invites."
          invites={pendingInvites}
          title="Pending invites"
        />
        <GuestList
          empty="No accepted guests yet."
          guests={acceptedGuests}
          title="Accepted guests"
        />
        <GuestList
          empty="No declined guests yet."
          guests={declinedGuests}
          title="Declined guests"
        />
      </div>
    </section>
  );
}

function Metric({ label, value }: { label: string; value: number }) {
  return (
    <Card>
      <CardContent className="pt-5">
        <p className="text-3xl font-semibold text-stone-950">{value}</p>
        <p className="mt-2 text-sm text-stone-600">{label}</p>
      </CardContent>
    </Card>
  );
}

function InviteList({
  empty,
  invites,
  title,
}: {
  empty: string;
  invites: EventInvite[];
  title: string;
}) {
  return (
    <Card>
      <CardHeader>
        <h2 className="text-xl font-semibold text-stone-950">{title}</h2>
      </CardHeader>
      <CardContent className="space-y-3">
        {invites.map((invite) => (
          <div className="rounded-md border border-stone-200 p-3 text-sm" key={invite.id}>
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="font-medium text-stone-950">
                  {invite.email ?? "Manual share link"}
                </p>
                <p className="mt-1 text-stone-500">
                  Created {new Date(invite.createdAt).toLocaleString()}
                </p>
              </div>
              <Badge>{invite.status}</Badge>
            </div>
          </div>
        ))}
        {invites.length === 0 ? (
          <EmptyState
            description="Generated invite links that have not been answered will appear here."
            title={empty}
          />
        ) : null}
      </CardContent>
    </Card>
  );
}

function GuestList({
  empty,
  guests,
  title,
}: {
  empty: string;
  guests: EventGuest[];
  title: string;
}) {
  return (
    <Card>
      <CardHeader>
        <h2 className="text-xl font-semibold text-stone-950">{title}</h2>
      </CardHeader>
      <CardContent className="space-y-3">
        {guests.map((guest) => (
          <div className="rounded-md border border-stone-200 p-3 text-sm" key={guest.id}>
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="font-medium text-stone-950">
                  {guest.guestName ?? guest.guestEmail ?? "Guest"}
                </p>
                <p className="mt-1 text-stone-500">
                  {guest.guestEmail ?? "No email provided"}
                </p>
              </div>
              <Badge>{guest.attendanceStatus}</Badge>
            </div>
          </div>
        ))}
        {guests.length === 0 ? (
          <EmptyState
            description="Guest responses will appear here after invite links are opened."
            title={empty}
          />
        ) : null}
      </CardContent>
    </Card>
  );
}
