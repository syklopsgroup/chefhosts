import Link from "next/link";
import {
  acceptEventInviteAction,
  declineEventInviteAction,
} from "@/lib/actions/event-invites";
import { getDbEvent } from "@/lib/db-marketplace";
import { prisma } from "@/lib/prisma";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { SubmitButton } from "@/components/ui/submit-button";
import type { PermissionUser } from "@/lib/permissions";
import { MathChallengeFields } from "@/components/security/math-challenge-fields";
import { createMathChallenge } from "@/lib/security/server";

export async function InviteResponsePage({
  token,
  user,
}: {
  token: string;
  user?: PermissionUser | null;
}) {
  const invite = await prisma.eventInvite.findUnique({
    where: { inviteToken: token },
  });
  const event = invite ? await getDbEvent(invite.eventId) : undefined;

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

  const accepted = invite.status === "ACCEPTED";
  const declined = invite.status === "DECLINED";
  const needsChallenge = !user?.id;
  const acceptChallenge = needsChallenge
    ? await createMathChallenge("invite-response")
    : null;
  const declineChallenge = needsChallenge
    ? await createMathChallenge("invite-response")
    : null;

  return (
    <section className="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:px-8">
      <Badge>Guest invite</Badge>
      <h1 className="mt-4 text-3xl font-semibold tracking-tight text-stone-950">
        You are invited to {event.title}
      </h1>
      <p className="mt-3 text-stone-600">
        Hosts and chefs can attend another user&apos;s event as a guest. Your
        rating remains anonymous after the event.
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
                  <Link href={`/rate/${event.id}?invite=${token}`}>
                    Open rating page
                  </Link>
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
            <div className="space-y-4">
              <form action={acceptEventInviteAction} className="space-y-4">
                <input name="token" type="hidden" value={token} />
                <div className="grid gap-4 sm:grid-cols-2">
                  <TextField
                    defaultValue={user?.name ?? ""}
                    label="Name optional"
                    name="guestName"
                    placeholder="Your name"
                  />
                  <TextField
                    defaultValue={user?.email ?? invite.email ?? ""}
                    label="Email optional"
                    name="guestEmail"
                    placeholder={invite.email ?? "you@example.com"}
                    type="email"
                  />
                </div>
                {acceptChallenge ? (
                  <MathChallengeFields challenge={acceptChallenge} />
                ) : null}
                <SubmitButton pendingText="Accepting invite...">
                  Accept invite
                </SubmitButton>
              </form>
              <form action={declineEventInviteAction} className="space-y-4">
                <input name="token" type="hidden" value={token} />
                <input name="guestName" type="hidden" value={user?.name ?? ""} />
                <input
                  name="guestEmail"
                  type="hidden"
                  value={user?.email ?? invite.email ?? ""}
                />
                {declineChallenge ? (
                  <MathChallengeFields challenge={declineChallenge} />
                ) : null}
                <SubmitButton pendingText="Declining..." variant="outline">
                  Decline
                </SubmitButton>
              </form>
            </div>
          ) : null}
        </CardContent>
      </Card>
    </section>
  );
}

function TextField({
  defaultValue,
  label,
  name,
  placeholder,
  type = "text",
}: {
  defaultValue?: string;
  label: string;
  name: string;
  placeholder: string;
  type?: string;
}) {
  return (
    <label className="block space-y-2 text-sm font-medium">
      <span>{label}</span>
      <input
        className="h-10 w-full rounded-md border border-stone-300 bg-white px-3 text-sm outline-none focus:border-stone-950"
        defaultValue={defaultValue}
        name={name}
        placeholder={placeholder}
        type={type}
      />
    </label>
  );
}
