import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import type { DbEventCard } from "@/lib/db-marketplace";
import { cn, formatCurrency } from "@/lib/utils";

export function EventCard({ event }: { event: DbEventCard }) {
  return (
    <Card className="overflow-hidden transition hover:-translate-y-0.5 hover:shadow-md">
      <div className={cn("h-36 bg-gradient-to-br", event.imageGradient)} />
      <CardContent className="space-y-4 pt-5">
        <div className="flex items-start justify-between gap-4">
          <div>
            <Link href={`/events/${event.id}`}>
              <h3 className="text-base font-semibold text-stone-950 hover:text-emerald-700">
                {event.title}
              </h3>
            </Link>
            <p className="mt-1 text-sm text-stone-600">
              {event.city} · {event.venue}
            </p>
          </div>
          <Badge>{event.dateLabel}</Badge>
        </div>
        <div className="grid grid-cols-2 gap-3 text-sm">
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
        <div className="flex items-center justify-between border-t border-stone-100 pt-4">
          <Badge className="bg-white">{event.status}</Badge>
          <span className="font-semibold text-stone-950">
            {formatCurrency(event.priceCents)}
          </span>
        </div>
      </CardContent>
    </Card>
  );
}
