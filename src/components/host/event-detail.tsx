"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { InterestForm } from "@/components/chef/interest-form";
import { EventMenu } from "@/components/menu/event-menu";
import { EventRatingSummary } from "@/components/rating/rating-summary";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import {
  getChefInterestsForEvent,
  updateChefInterestStatus,
  type ChefInterest,
} from "@/lib/chef-interests";
import { getHostEvent, type HostEvent } from "@/lib/host-events";
import {
  createDealFromInterest,
  getNegotiationDealForEvent,
  type NegotiationDeal,
} from "@/lib/mock-deals";
import {
  canManageEventInterest,
  canSendGuestInvites,
  canSubmitInterest,
  canViewAnonymousRatings,
  canViewEventInterests,
  type PermissionUser,
} from "@/lib/permissions";
import { formatCurrency } from "@/lib/utils";

export function EventDetail({
  eventId,
  user,
}: {
  eventId: string;
  user?: PermissionUser | null;
}) {
  const router = useRouter();
  const [event, setEvent] = useState<HostEvent | undefined>();
  const [interests, setInterests] = useState<ChefInterest[]>([]);
  const [deal, setDeal] = useState<NegotiationDeal | undefined>();

  useEffect(() => {
    const refreshEventState = () => {
      const nextEvent = getHostEvent(eventId);
      const nextDeal = getNegotiationDealForEvent(eventId);
      const visibleInterests = nextEvent
        ? getChefInterestsForEvent(eventId).filter((item) =>
            canViewEventInterests(user, nextEvent, item),
          )
        : [];

      setEvent(nextEvent);
      setInterests(visibleInterests);
      setDeal(nextDeal);
    };

    refreshEventState();
    window.addEventListener("chefhosts:chef-interests", refreshEventState);
    window.addEventListener("chefhosts:deals", refreshEventState);

    return () => {
      window.removeEventListener("chefhosts:chef-interests", refreshEventState);
      window.removeEventListener("chefhosts:deals", refreshEventState);
    };
  }, [eventId, user]);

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
              This mock event is not in the local host event list.
            </p>
            <Button asChild className="mt-6">
              <Link href="/events">Back to events</Link>
            </Button>
          </CardContent>
        </Card>
      </section>
    );
  }

  function handleAcceptInterest(interest: ChefInterest) {
    if (!event) {
      return;
    }

    updateChefInterestStatus(interest.id, "ACCEPTED");
    const acceptedDeal = createDealFromInterest(event, interest);
    router.push(`/deals/${acceptedDeal.id}`);
  }

  function handleRejectInterest(interest: ChefInterest) {
    updateChefInterestStatus(interest.id, "REJECTED");
    setInterests((current) =>
      current.map((item) =>
        item.id === interest.id ? { ...item, status: "REJECTED" } : item,
      ),
    );
  }

  return (
    <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
        <div className="space-y-5">
          <Card className="overflow-hidden">
            <div className={`h-56 bg-gradient-to-br ${event.imageGradient}`} />
            <CardContent className="pt-5">
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                <div>
                  <Badge>{event.status}</Badge>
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
          {event.status === "OPEN" && canSubmitInterest(user, event) ? (
            <InterestForm event={event} user={user} />
          ) : null}

          {interests.length > 0 && canManageEventInterest(user, event) ? (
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
                {interests.map((interest) => (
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
                        <Button
                          type="button"
                          onClick={() => handleAcceptInterest(interest)}
                        >
                          Accept interest
                        </Button>
                        <Button
                          type="button"
                          variant="outline"
                          onClick={() => handleRejectInterest(interest)}
                        >
                          Reject
                        </Button>
                      </div>
                    ) : null}
                  </div>
                ))}
              </CardContent>
            </Card>
          ) : null}

          {deal && canManageEventInterest(user, event) ? (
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
                <Link href="/login">Log in to Bid</Link>
              </Button>
            ) : null}
            {deal ? (
              <Button asChild>
                <Link href={`/deals/${deal.id}`}>View deal</Link>
              </Button>
            ) : (
              <Button asChild>
                <Link href="/events">Browse opportunities</Link>
              </Button>
            )}
            <Button asChild variant="outline">
              <Link href={`/hosts/${event.hostId}`}>View host profile</Link>
            </Button>
          
          </div>
        </div>
      </div>
    </section>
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
