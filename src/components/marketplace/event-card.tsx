import Link from "next/link";
import Image from "next/image";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import type { DbEventCard } from "@/lib/db-marketplace";
import { formatCurrency } from "@/lib/utils";

export function EventCard({ event }: { event: DbEventCard }) {
  return (
    <Card className="overflow-hidden transition hover:-translate-y-0.5 hover:shadow-[0_14px_34px_rgba(0,29,61,0.12)]">
      <div className="relative h-40 overflow-hidden bg-stone-900">
        <Image
          alt={`${event.title} private dining table`}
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
              {event.city} · {event.venue}
            </p>
          </div>
          <div className="flex flex-col items-end gap-2">
            <Badge>{event.dateLabel}</Badge>
            <Badge className="bg-white">{getVisibilityLabel(event.visibility)}</Badge>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-x-4 gap-y-3 text-sm">
          <div>
            <p className="text-stone-500">Cuisine</p>
            <p className="font-medium text-stone-900">{event.cuisine}</p>
          </div>
          <div>
            <p className="text-stone-500">Seats</p>
            <p className="font-medium text-stone-900">
              {event.seatsOpen} open
            </p>
          </div>
          <div>
            <p className="text-stone-500">Host</p>
            <p className="font-medium text-stone-900">{event.host}</p>
          </div>
          <div>
            <p className="text-stone-500">Chef</p>
            <Link
              href={`/chefs/${event.chefUserId ?? event.chefId ?? ""}`}
              className="font-medium text-stone-900 hover:text-emerald-700"
            >
              {event.chef}
            </Link>
          </div>
        </div>
        <div className="flex items-center justify-between border-t border-stone-200 pt-3">
          <Badge className="bg-white">{event.status}</Badge>
          <span className="font-semibold text-stone-950">
            {formatCurrency(event.priceCents)}
          </span>
        </div>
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
