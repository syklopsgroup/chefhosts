"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import {
  acceptEventInvite,
  declineEventInvite,
  getInviteByToken,
  type EventInvite,
} from "@/lib/event-invites";
import { getHostEvent, type HostEvent } from "@/lib/host-events";
import type { PermissionUser } from "@/lib/permissions";

export function InviteResponsePage({
  token,
  user,
}: {
  token: string;
  user?: PermissionUser | null;
}) {
  const [invite, setInvite] = useState<EventInvite | undefined>();
  const [event, setEvent] = useState<HostEvent | undefined>();
  const [guestName, setGuestName] = useState(user?.name ?? "");
  const [guestEmail, setGuestEmail] = useState(user?.email ?? "");
  const [response, setResponse] = useState<"ACCEPTED" | "DECLINED" | "">("");

  useEffect(() => {
    const refreshInvite = () => {
      const nextInvite = getInviteByToken(token);

      setInvite(nextInvite);
      setEvent(nextInvite ? getHostEvent(nextInvite.eventId) : undefined);
    };

    refreshInvite();
    window.addEventListener("chefhosts:event-invites", refreshInvite);

    return () =>
      window.removeEventListener("chefhosts:event-invites", refreshInvite);
  }, [token]);

  if (!invite || !event) {
    return (
      <section className="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:px-8">
        <Card>
          <CardContent className="pt-5">
            <Badge>Invite not found</Badge>
            <h1 className="mt-4 text-3xl font-semibold tracking-tight text-stone-950">
              This invite is unavailable
            </h1>
            <p className="mt-3 text-stone-600">
              Ask the host for a fresh ChefHosts invite link.
            </p>
            <Button asChild className="mt-6">
              <Link href="/events">Browse events</Link>
            </Button>
          </CardContent>
        </Card>
      </section>
    );
  }

  function handleAccept() {
    const result = acceptEventInvite({
      guestEmail,
      guestName,
      token,
      user,
    });

    if (result) {
      setInvite(result.invite);
      setResponse("ACCEPTED");
    }
  }

  function handleDecline() {
    const result = declineEventInvite({
      guestEmail,
      guestName,
      token,
      user,
    });

    if (result) {
      setInvite(result.invite);
      setResponse("DECLINED");
    }
  }

  const accepted = response === "ACCEPTED" || invite.status === "ACCEPTED";
  const declined = response === "DECLINED" || invite.status === "DECLINED";

  return (
    <section className="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:px-8">
      <Badge>Guest invite</Badge>
      <h1 className="mt-4 text-3xl font-semibold tracking-tight text-stone-950">
        You are invited to {event.title}
      </h1>
      <p className="mt-3 text-stone-600">
        Hosts, chefs, and guests can all attend another user&apos;s event as a
        guest. Your rating remains anonymous after the event.
      </p>

      <Card className="mt-8">
        <CardHeader>
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="text-xl font-semibold text-stone-950">
                {event.diningStyle} in {event.region}
              </h2>
              <p className="mt-2 text-sm text-stone-600">
                {event.dateTime} · {event.cuisine} · hosted by {event.host}
              </p>
            </div>
            <Badge>{invite.status}</Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {accepted ? (
            <div className="rounded-md bg-emerald-50 p-4 text-sm leading-6 text-emerald-950">
              You accepted this invite. You can access the rating page after
              attending or through the host&apos;s QR code.
              <div className="mt-4 flex flex-col gap-3 sm:flex-row">
                <Button asChild>
                  <Link href={`/rate/${event.id}`}>Open rating page</Link>
                </Button>
                <Button asChild variant="outline">
                  <Link href={`/events/${event.id}`}>View event</Link>
                </Button>
              </div>
            </div>
          ) : null}

          {declined ? (
            <div className="rounded-md bg-stone-100 p-4 text-sm leading-6 text-stone-700">
              You declined this invite. The host&apos;s declined guest list has
              been updated.
            </div>
          ) : null}

          {!accepted && !declined ? (
            <>
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="block space-y-2 text-sm font-medium">
                  <span>Name optional</span>
                  <input
                    className="h-10 w-full rounded-md border border-stone-300 bg-white px-3 text-sm outline-none focus:border-stone-950"
                    onChange={(event) => setGuestName(event.currentTarget.value)}
                    placeholder="Your name"
                    value={guestName}
                  />
                </label>
                <label className="block space-y-2 text-sm font-medium">
                  <span>Email optional</span>
                  <input
                    className="h-10 w-full rounded-md border border-stone-300 bg-white px-3 text-sm outline-none focus:border-stone-950"
                    onChange={(event) => setGuestEmail(event.currentTarget.value)}
                    placeholder={invite.email ?? "you@example.com"}
                    type="email"
                    value={guestEmail}
                  />
                </label>
              </div>
              <div className="flex flex-col gap-3 sm:flex-row">
                <Button type="button" onClick={handleAccept}>
                  Accept invite
                </Button>
                <Button type="button" variant="outline" onClick={handleDecline}>
                  Decline
                </Button>
              </div>
            </>
          ) : null}
        </CardContent>
      </Card>
    </section>
  );
}
