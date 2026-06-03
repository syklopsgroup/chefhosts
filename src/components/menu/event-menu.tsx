"use client";

import { useEffect, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { getEventDishes, type EventDish } from "@/lib/event-dishes";

export function EventMenu({ eventId, title = "Event menu" }: { eventId: string; title?: string }) {
  const [dishes, setDishes] = useState<EventDish[]>([]);

  useEffect(() => {
    const refreshDishes = () => setDishes(getEventDishes(eventId));

    refreshDishes();
    window.addEventListener("chefhosts:event-dishes", refreshDishes);

    return () => window.removeEventListener("chefhosts:event-dishes", refreshDishes);
  }, [eventId]);

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between gap-4">
          <h2 className="text-xl font-semibold text-stone-950">{title}</h2>
          <Badge>{dishes.length} dishes</Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        {dishes.length === 0 ? (
          <EmptyState
            description="Once the chef adds dishes for a booked event, guests and hosts will see the menu here."
            title="No dishes yet"
          />
        ) : (
          dishes.map((dish) => <DishCard key={dish.id} dish={dish} />)
        )}
      </CardContent>
    </Card>
  );
}

export function DishCard({ dish }: { dish: EventDish }) {
  return (
    <div className="grid gap-3 rounded-md border border-stone-200 p-3 sm:grid-cols-[7rem_1fr]">
      <div className="flex aspect-square items-center justify-center rounded-md bg-stone-100 px-3 text-center text-xs font-medium text-stone-500">
        {dish.photoPlaceholder}
      </div>
      <div>
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <p className="font-medium text-stone-950">
              {dish.displayOrder}. {dish.name}
            </p>
            <p className="mt-1 text-sm text-stone-600">{dish.description}</p>
          </div>
          <Badge className="bg-white">{dish.courseType}</Badge>
        </div>
        <p className="mt-3 text-sm text-stone-700">
          <span className="font-medium text-stone-950">Ingredients:</span>{" "}
          {dish.ingredients}
        </p>
      </div>
    </div>
  );
}
