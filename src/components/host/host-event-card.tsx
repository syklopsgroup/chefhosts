"use client";

import Link from "next/link";
import Image from "next/image";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import type { DbEventCard } from "@/lib/db-marketplace";
import { formatCurrency } from "@/lib/utils";

type HostEventCardProps = {
  event: DbEventCard;
  context?: "host" | "chef";
};

export function HostEventCard({ event, context = "host" }: HostEventCardProps) {
  return (
    <Card className="overflow-hidden transition hover:-translate-y-0.5 hover:shadow-[0_14px_34px_rgba(0,29,61,0.12)]">
      <div className="relative h-40 overflow-hidden bg-stone-900">
        <Image
          alt={`${event.title} private dining event`}
          className="object-cover transition duration-500 hover:scale-105"
          fill
          sizes="(min-width: 768px) 33vw, 100vw"
          src={event.imageUrl}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-stone-950/45 via-transparent to-transparent" />
      </div>
      <CardContent className="space-y-4 p-4">
        <div className="flex items-start justify-between gap-4">
          <div>
            <Link href={`/events/${event.id}`}>
              <h3 className="text-base font-semibold leading-snug text-stone-950 hover:text-emerald-700">
                {event.title}
              </h3>
            </Link>
            <p className="mt-1 text-sm text-stone-600">
              {event.region} · {event.diningStyle}
            </p>
          </div>
          <div className="flex flex-col items-end gap-2">
            <Badge>{event.status}</Badge>
            <Badge className="bg-white">
              {event.eventType === "HOST_EVENT" ? "Host event" : "Chef event"}
            </Badge>
            <Badge className="bg-white">{getVisibilityLabel(event.visibility)}</Badge>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-x-4 gap-y-3 text-sm">
          <div>
            <p className="text-stone-500">Date/time</p>
            <p className="font-medium text-stone-900">{event.dateTime}</p>
          </div>
          <div>
            <p className="text-stone-500">Guests</p>
            <p className="font-medium text-stone-900">{event.guestCount}</p>
          </div>
          <div>
            <p className="text-stone-500">Cuisine</p>
            <p className="font-medium text-stone-900">{event.cuisine}</p>
          </div>
          <div>
            <p className="text-stone-500">Budget</p>
            <p className="font-medium text-stone-900">{event.budgetRange}</p>
          </div>
        </div>

        <div className="flex items-center justify-between border-t border-stone-200 pt-3">
          <span className="text-sm text-stone-500">
            {context === "chef" && event.acceptingChefInterests
              ? "Open for chef interest"
              : event.chef}
          </span>
          <span className="font-semibold text-stone-950">
            {formatCurrency(event.priceCents)}
          </span>
        </div>
        <Button asChild className="w-full" variant="outline">
          <Link href={`/events/${event.id}`}>View event</Link>
        </Button>
      </CardContent>
    </Card>
  );
}

function getVisibilityLabel(visibility: DbEventCard["visibility"]) {
  if (visibility === "MEMBERS_ONLY") {
    return "Members only";
  }

  if (visibility === "PRIVATE_INVITE_ONLY") {
    return "Private";
  }

  return "Public";
}
