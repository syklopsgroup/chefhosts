"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ChefHostRatingForm } from "@/components/host-rating/chef-host-rating-form";
import { DishManager } from "@/components/menu/dish-manager";
import { EventMenu } from "@/components/menu/event-menu";
import { RatingLinkCard } from "@/components/rating/rating-link-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { getHostEvent } from "@/lib/host-events";
import {
  getNegotiationDeal,
  updateDealStatus,
  type MockDealStatus,
  type NegotiationDeal,
} from "@/lib/mock-deals";
import {
  canManageEventDishes,
  canSendGuestInvites,
  canViewNegotiation,
  type PermissionUser,
} from "@/lib/permissions";

export function DealNegotiation({
  dealId,
  user,
}: {
  dealId: string;
  user: PermissionUser;
}) {
  const [deal, setDeal] = useState<NegotiationDeal | undefined>();
  const event = deal ? getHostEvent(deal.eventId) : undefined;

  useEffect(() => {
    const refreshDeal = () => setDeal(getNegotiationDeal(dealId));

    refreshDeal();
    window.addEventListener("chefhosts:deals", refreshDeal);

    return () => window.removeEventListener("chefhosts:deals", refreshDeal);
  }, [dealId]);

  function applyStatus(status: MockDealStatus) {
    setDeal(updateDealStatus(dealId, status));
  }

  if (!deal) {
    return (
      <section className="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:px-8">
        <Card>
          <CardContent className="pt-5">
            <Badge>Deal not found</Badge>
            <h1 className="mt-4 text-3xl font-semibold tracking-tight text-stone-950">
              Deal unavailable
            </h1>
            <p className="mt-3 text-stone-600">
              This mock deal has not been created yet. Accept a chef interest
              from an event page to start negotiation.
            </p>
            <Button asChild className="mt-6">
              <Link href="/events">Browse events</Link>
            </Button>
          </CardContent>
        </Card>
      </section>
    );
  }

  if (!canViewNegotiation(user, deal)) {
    return (
      <section className="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:px-8">
        <Card>
          <CardContent className="pt-5">
            <Badge>Private negotiation</Badge>
            <h1 className="mt-4 text-3xl font-semibold tracking-tight text-stone-950">
              Deal unavailable
            </h1>
            <p className="mt-3 text-stone-600">
              Deal negotiations are visible only to the event host, the accepted
              chef, and admins.
            </p>
            <Button asChild className="mt-6">
              <Link href="/events">Browse events</Link>
            </Button>
          </CardContent>
        </Card>
      </section>
    );
  }

  return (
    <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <div className="flex flex-wrap gap-2">
            <Badge>{deal.status}</Badge>
            <Badge className="bg-white">Payment: {deal.paymentStatus}</Badge>
            <Badge className="bg-white">Payout: {deal.payoutStatus}</Badge>
          </div>
          <h1 className="mt-4 text-3xl font-semibold tracking-tight text-stone-950">
            Deal negotiation
          </h1>
          <p className="mt-3 max-w-2xl text-stone-600">
            {deal.host} and {deal.chef} are aligning menu, responsibilities,
            timing, and mock status before the event.
          </p>
        </div>
        <Button asChild variant="outline">
          <Link href={`/events/${deal.eventId}`}>Back to event</Link>
        </Button>
      </div>

      <div className="mt-8 grid gap-5 lg:grid-cols-[0.8fr_1.2fr]">
        <Card>
          <CardHeader>
            <h2 className="text-xl font-semibold text-stone-950">
              Deal controls
            </h2>
            <p className="text-sm text-stone-600">
              Mock status changes only. No real payments are created.
            </p>
          </CardHeader>
          <CardContent className="space-y-3">
            <Button
              className="w-full"
              disabled={deal.status === "AGREED"}
              onClick={() => applyStatus("AGREED")}
              type="button"
            >
              Agree Deal
            </Button>
            <Button
              className="w-full"
              disabled={deal.status === "COMPLETED"}
              onClick={() => applyStatus("COMPLETED")}
              type="button"
              variant="outline"
            >
              Mark Event Completed
            </Button>
            <Button
              className="w-full"
              disabled={deal.status === "CANCELLED"}
              onClick={() => applyStatus("CANCELLED")}
              type="button"
              variant="ghost"
            >
              Cancel Deal
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <h2 className="text-xl font-semibold text-stone-950">
              Event details
            </h2>
          </CardHeader>
          <CardContent className="grid gap-3 sm:grid-cols-2">
            <DetailItem
              href={`/events/${deal.eventId}`}
              label="Event"
              value={deal.eventTitle}
            />
            <DetailItem
              href={`/hosts/${deal.hostId || "host_current"}`}
              label="Host"
              value={deal.host}
            />
            <DetailItem label="Chef" value={deal.chef} />
            <DetailItem label="Guest count" value={`${deal.guestCount}`} />
            <DetailItem label="Date/time" value={deal.dateTime} />
            <DetailItem label="Status" value={deal.status} />
            <DetailItem label="Mock payment status" value={deal.paymentStatus} />
            <DetailItem label="Mock payout status" value={deal.payoutStatus} />
          </CardContent>
        </Card>
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <h2 className="text-xl font-semibold text-stone-950">Menu</h2>
          </CardHeader>
          <CardContent className="space-y-3">
            <DetailBlock label="Proposed menu" value={deal.proposedMenu} />
            <DetailBlock label="Agreed menu" value={deal.agreedMenu} />
            <DetailItem label="Agreed price" value={deal.agreedPrice} />
            <DetailBlock
              label="Agreed ingredients"
              value={deal.agreedIngredients}
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <h2 className="text-xl font-semibold text-stone-950">
              Responsibilities
            </h2>
          </CardHeader>
          <CardContent className="space-y-3">
            <DetailBlock
              label="Chef responsibilities"
              value={deal.chefResponsibilities}
            />
            <DetailBlock
              label="Host responsibilities"
              value={deal.hostResponsibilities}
            />
            <DetailBlock label="Event notes" value={deal.eventDetails} />
          </CardContent>
        </Card>
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-[0.9fr_1.1fr]">
        {(deal.status === "AGREED" || deal.status === "COMPLETED") &&
        canManageEventDishes(user, deal) ? (
          <DishManager eventId={deal.eventId} />
        ) : (
          <Card>
            <CardHeader>
              <h2 className="text-xl font-semibold text-stone-950">
                Menu management
              </h2>
            </CardHeader>
            <CardContent>
              <p className="text-sm leading-6 text-stone-600">
                The accepted chef can add dishes after the deal is agreed and
                the event is booked.
              </p>
            </CardContent>
          </Card>
        )}
        <EventMenu eventId={deal.eventId} title="Booked event dishes" />
      </div>

      {deal.status === "COMPLETED" && canManageEventDishes(user, deal) ? (
        <div className="mt-5">
          <ChefHostRatingForm eventId={deal.eventId} />
        </div>
      ) : null}

      {event && canSendGuestInvites(user, event) ? (
        <div className="mt-5">
          <RatingLinkCard eventId={deal.eventId} />
        </div>
      ) : null}
    </section>
  );
}

function DetailItem({
  href,
  label,
  value,
}: {
  href?: string;
  label: string;
  value: string;
}) {
  return (
    <div className="rounded-md border border-stone-200 p-3 text-sm">
      <p className="text-stone-500">{label}</p>
      {href ? (
        <Link className="mt-1 block font-medium text-stone-950 hover:text-emerald-700" href={href}>
          {value}
        </Link>
      ) : (
        <p className="mt-1 font-medium text-stone-950">{value}</p>
      )}
    </div>
  );
}

function DetailBlock({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-md border border-stone-200 p-4 text-sm">
      <p className="font-medium text-stone-950">{label}</p>
      <p className="mt-2 leading-6 text-stone-700">{value}</p>
    </div>
  );
}
