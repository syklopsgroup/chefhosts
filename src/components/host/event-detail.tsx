import Link from "next/link";
import Image from "next/image";
import type { ReactNode } from "react";
import { acceptInterestAction, rejectInterestAction } from "@/lib/actions/deals";
import {
  disableEventShareTokenAction,
  regenerateEventShareTokenAction,
  updateEventVisibilityAction,
} from "@/lib/actions/events";
import { EventMenu } from "@/components/menu/event-menu";
import { EventRatingSummary } from "@/components/rating/rating-summary";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { SubmitButton } from "@/components/ui/submit-button";
import {
  getDbDealForEvent,
  getDbEvent,
  getDbEventInterests,
} from "@/lib/db-marketplace";
import {
  canManageEventInterest,
  canSendGuestInvites,
  canSubmitInterest,
  canViewAnonymousRatings,
  canViewEventInterests,
  type PermissionUser,
} from "@/lib/permissions";
import { formatCurrency } from "@/lib/utils";

export async function EventDetail({
  eventId,
  interestForm,
  user,
}: {
  eventId: string;
  interestForm?: ReactNode;
  user?: PermissionUser | null;
}) {
  const [event, interests, deal] = await Promise.all([
    getDbEvent(eventId),
    getDbEventInterests(eventId),
    getDbDealForEvent(eventId),
  ]);

  if (!event) {
    return (
      <section className="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:px-8">
        <Card>
          <CardContent className="pt-5">
            <Badge>Event not found</Badge>
            <h1 className="mt-4 text-3xl font-semibold tracking-tight text-stone-950">
              Event unavailable
            </h1>
            <p className="mt-3 text-stone-600">
              This event is not available in the marketplace.
            </p>
            <Button asChild className="mt-6">
              <Link href="/events">Back to events</Link>
            </Button>
          </CardContent>
        </Card>
      </section>
    );
  }

  const visibleInterests = interests.filter((interest) =>
    canViewEventInterests(user, event, interest),
  );
  const canManageInterests = canManageEventInterest(user, event);
  const canManagePrivateLinks = canSendGuestInvites(user, event);
  const privateShareUrl =
    event.visibility === "PRIVATE_INVITE_ONLY" && event.shareToken
      ? `${getAppUrl()}/events/${event.id}?token=${event.shareToken}`
      : "";

  return (
    <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
        <div className="space-y-5">
          <Card className="overflow-hidden">
            <div className="relative h-64 overflow-hidden bg-stone-900">
              <Image
                alt={`${event.title} private dining event`}
                className="object-cover"
                fill
                priority
                sizes="(min-width: 1024px) 60vw, 100vw"
                src={event.imageUrl}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-stone-950/40 via-transparent to-transparent" />
            </div>
            <CardContent className="pt-5">
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                <div>
                  <div className="flex flex-wrap gap-2">
                    <Badge>{event.status}</Badge>
                    <Badge className="bg-white">{getVisibilityLabel(event.visibility)}</Badge>
                  </div>
                  <h1 className="mt-4 text-3xl font-semibold tracking-tight text-stone-950">
                    {event.title}
                  </h1>
                  <p className="mt-2 text-stone-600">
                    {event.region} · {event.diningStyle} · {event.dateTime}
                  </p>
                </div>
                <p className="text-2xl font-semibold text-stone-950">
                  {formatCurrency(event.priceCents)}
                </p>
              </div>
              <p className="mt-6 leading-7 text-stone-700">
                {event.description}
              </p>
            </CardContent>
          </Card>
          <EventMenu eventId={event.id} />
        </div>

        <div className="space-y-5">
          {event.status === "OPEN" && canSubmitInterest(user, event)
            ? interestForm
            : null}

          {canManagePrivateLinks ? (
            <Card>
              <CardHeader>
                <h2 className="text-xl font-semibold text-stone-950">
                  Visibility settings
                </h2>
                <p className="text-sm text-stone-600">
                  Control whether this event appears publicly, only to members,
                  or only by private link and invite.
                </p>
              </CardHeader>
              <CardContent>
                <form action={updateEventVisibilityAction} className="space-y-3">
                  <input name="eventId" type="hidden" value={event.id} />
                  <label className="block space-y-2 text-sm font-medium">
                    <span>Event visibility</span>
                    <select
                      className="h-10 w-full rounded-md border border-stone-300 bg-white px-3 text-sm outline-none focus:border-stone-950"
                      defaultValue={event.visibility}
                      name="visibility"
                    >
                      <option value="PUBLIC">Public</option>
                      <option value="MEMBERS_ONLY">Members only</option>
                      <option value="PRIVATE_INVITE_ONLY">
                        Private invite only
                      </option>
                    </select>
                  </label>
                  <SubmitButton pendingText="Saving visibility...">
                    Save visibility
                  </SubmitButton>
                </form>
              </CardContent>
            </Card>
          ) : null}

          {event.visibility === "PRIVATE_INVITE_ONLY" && canManagePrivateLinks ? (
            <Card>
              <CardHeader>
                <h2 className="text-xl font-semibold text-stone-950">
                  Private share link
                </h2>
                <p className="text-sm text-stone-600">
                  Anyone with this link can view the private event. Regenerating
                  the link disables the previous one.
                </p>
              </CardHeader>
              <CardContent className="space-y-3">
                {privateShareUrl ? (
                  <input
                    className="h-10 w-full rounded-md border border-stone-300 bg-white px-3 text-sm text-stone-700"
                    readOnly
                    value={privateShareUrl}
                  />
                ) : (
                  <p className="rounded-md border border-amber-200 bg-amber-50 p-3 text-sm text-amber-950">
                    Sharing is disabled. Regenerate a link to allow private
                    access.
                  </p>
                )}
                <div className="flex flex-col gap-2 sm:flex-row">
                  <form action={regenerateEventShareTokenAction}>
                    <input name="eventId" type="hidden" value={event.id} />
                    <SubmitButton pendingText="Regenerating...">
                      Regenerate share link
                    </SubmitButton>
                  </form>
                  <form action={disableEventShareTokenAction}>
                    <input name="eventId" type="hidden" value={event.id} />
                    <SubmitButton pendingText="Disabling..." variant="outline">
                      Disable link
                    </SubmitButton>
                  </form>
                </div>
              </CardContent>
            </Card>
          ) : null}

          {visibleInterests.length > 0 && canManageInterests ? (
            <Card>
              <CardHeader>
                <h2 className="text-xl font-semibold text-stone-950">
                  Chef interests
                </h2>
                <p className="text-sm text-stone-600">
                  Event owners can accept or reject proposals. Accepting an
                  interest creates a private negotiation.
                </p>
              </CardHeader>
              <CardContent className="space-y-3">
                {visibleInterests.map((interest) => (
                  <div
                    className="rounded-md border border-stone-200 p-3 text-sm"
                    key={interest.id}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="font-medium text-stone-950">
                          {interest.chefName}
                        </p>
                        <p className="mt-1 text-stone-600">
                          {interest.estimatedPrice} · {interest.proposedMenu}
                        </p>
                      </div>
                      <Badge>{interest.status}</Badge>
                    </div>
                    {interest.status === "PENDING" ? (
                      <div className="mt-3 flex flex-col gap-2 sm:flex-row">
                        <form action={acceptInterestAction}>
                          <input
                            name="interestId"
                            type="hidden"
                            value={interest.id}
                          />
                          <SubmitButton pendingText="Accepting...">
                            Accept interest
                          </SubmitButton>
                        </form>
                        <form action={rejectInterestAction}>
                          <input
                            name="interestId"
                            type="hidden"
                            value={interest.id}
                          />
                          <SubmitButton pendingText="Rejecting..." variant="outline">
                            Reject
                          </SubmitButton>
                        </form>
                      </div>
                    ) : null}
                  </div>
                ))}
              </CardContent>
            </Card>
          ) : null}

          {deal && canManageInterests ? (
            <Card>
              <CardHeader>
                <h2 className="text-xl font-semibold text-stone-950">
                  Negotiations
                </h2>
              </CardHeader>
              <CardContent>
                <Button asChild variant="outline">
                  <Link href={`/deals/${deal.id}`}>View active negotiation</Link>
                </Button>
              </CardContent>
            </Card>
          ) : null}

          <Card>
            <CardHeader>
              <h2 className="text-xl font-semibold text-stone-950">
                Host brief
              </h2>
            </CardHeader>
            <CardContent className="space-y-4 text-sm">
              <DetailRow
                label="Event type"
                value={
                  event.eventType === "HOST_EVENT"
                    ? "Host-created event"
                    : "Chef-created event"
                }
              />
              <DetailRow
                label="Visibility"
                value={getVisibilityLabel(event.visibility)}
              />
              <DetailRow
                label="Chef interests"
                value={event.acceptingChefInterests ? "Accepting" : "Closed"}
              />
              <DetailRow label="Host" value={event.host} />
              <DetailRow label="Guest count" value={`${event.guestCount}`} />
              <DetailRow label="Cuisine" value={event.cuisine} />
              <DetailRow label="Budget" value={event.budgetRange} />
              <DetailRow label="Chef brings" value={event.chefShouldBring} />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <h2 className="text-xl font-semibold text-stone-950">
                Kitchen notes
              </h2>
            </CardHeader>
            <CardContent className="space-y-3 text-sm text-stone-700">
              <p>{event.kitchenNotes}</p>
              <div className="rounded-md border border-stone-200 p-3">
                <p className="font-medium text-stone-950">
                  Available ingredients
                </p>
                <p className="mt-1">{event.availableIngredients}</p>
              </div>
            </CardContent>
          </Card>

          {canViewAnonymousRatings(user, event, deal) ? (
            <EventRatingSummary eventId={event.id} />
          ) : null}
          {canSendGuestInvites(user, event) ? (
            <Card>
              <CardHeader>
                <h2 className="text-xl font-semibold text-stone-950">
                  Guest invitations
                </h2>
                <p className="text-sm text-stone-600">
                  Generate invite links, manually share them, and track pending,
                  accepted, and declined guests.
                </p>
              </CardHeader>
              <CardContent>
                <Button asChild>
                  <Link href={`/events/${event.id}/invites`}>
                    Manage guest invites
                  </Link>
                </Button>
              </CardContent>
            </Card>
          ) : null}

          <div className="flex flex-col gap-3">
            {!user ? (
              <Button asChild variant="outline">
                <Link href="/login">Login to Bid</Link>
              </Button>
            ) : null}
            <Button asChild variant="outline">
              <Link href={`/hosts/${event.hostUserId ?? event.hostId}`}>
                View host profile
              </Link>
            </Button>
            {deal ? (
              <Button asChild>
                <Link href={`/deals/${deal.id}`}>View deal</Link>
              </Button>
            ) : (
              <Button asChild>
                <Link href="/events">Browse opportunities</Link>
              </Button>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

function getVisibilityLabel(visibility: string) {
  if (visibility === "MEMBERS_ONLY") {
    return "Members only";
  }

  if (visibility === "PRIVATE_INVITE_ONLY") {
    return "Private invite only";
  }

  return "Public";
}

function getAppUrl() {
  return (
    process.env.NEXT_PUBLIC_APP_URL?.replace(/\/$/, "") ||
    process.env.NEXTAUTH_URL?.replace(/\/$/, "") ||
    process.env.AUTH_URL?.replace(/\/$/, "") ||
    "http://localhost:3000"
  );
}

function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between gap-4">
      <span className="text-stone-500">{label}</span>
      <span className="max-w-56 text-right font-medium text-stone-950">
        {value}
      </span>
    </div>
  );
}
