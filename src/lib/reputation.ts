import { readChefHostRatings } from "@/lib/chef-host-ratings";
import { readGuestRatings, type DishRatingInput } from "@/lib/guest-ratings";
import { getHostEvents } from "@/lib/host-events";
import { getNegotiationDeals } from "@/lib/mock-deals";

export type AnonymousEventComment = {
  id: string;
  eventId: string;
  eventTitle: string;
  kind: "DISH" | "CHEF";
  dishName?: string;
  comment: string;
  createdAt: string;
};

export function getEventDishRatings(eventId: string) {
  return readGuestRatings()
    .filter((rating) => rating.eventId === eventId)
    .flatMap((rating) =>
      rating.dishRatings.map((dishRating) => ({
        ...dishRating,
        ratingId: rating.id,
        eventId,
        createdAt: rating.createdAt,
      })),
    );
}

export function getAnonymousEventComments(eventId: string) {
  const event = getHostEvents().find((item) => item.id === eventId);

  return readGuestRatings()
    .filter((rating) => rating.eventId === eventId)
    .flatMap((rating) => {
      const dishComments = rating.dishRatings
        .filter((dishRating) => dishRating.comment?.trim())
        .map((dishRating) => ({
          id: `${rating.id}_${dishRating.dishId}`,
          eventId,
          eventTitle: event?.title ?? eventId,
          kind: "DISH" as const,
          dishName: dishRating.dishName,
          comment: dishRating.comment?.trim() ?? "",
          createdAt: rating.createdAt,
        }));
      const chefComment = (
        rating.chefRating.comment ??
        rating.chefComment ??
        rating.note
      ).trim();

      return chefComment
        ? [
            ...dishComments,
            {
              id: `${rating.id}_chef`,
              eventId,
              eventTitle: event?.title ?? eventId,
              kind: "CHEF" as const,
              comment: chefComment,
              createdAt: rating.createdAt,
            },
          ]
        : dishComments;
    });
}

export function getChefReputation(userId: string) {
  const chefEvents = getHostEvents().filter((event) => event.chefId === userId);
  const chefEventIds = new Set(chefEvents.map((event) => event.id));
  const ratings = readGuestRatings().filter((rating) =>
    chefEventIds.has(rating.eventId),
  );
  const dishRatings = ratings.flatMap((rating) => rating.dishRatings);
  const completedChefEvents = getNegotiationDeals().filter(
    (deal) => deal.chefId === userId && deal.status === "COMPLETED",
  ).length;
  const dishScores = new Map<
    string,
    { name: string; count: number; average: number }
  >();

  for (const dishRating of dishRatings) {
    const current = dishScores.get(dishRating.dishId) ?? {
      name: dishRating.dishName,
      count: 0,
      average: 0,
    };

    dishScores.set(dishRating.dishId, {
      name: current.name,
      count: current.count + 1,
      average:
        (current.average * current.count + dishRating.overall) /
        (current.count + 1),
    });
  }

  return {
    userId,
    overallChefScore: averageChefScore(ratings),
    averageDishScore: averageDishRating(dishRatings),
    topDishes: Array.from(dishScores.values())
      .sort((first, second) => second.average - first.average)
      .slice(0, 5),
    completedChefEvents,
    anonymousGuestComments: chefEvents.flatMap((event) =>
      getAnonymousEventComments(event.id),
    ),
    eventCount: chefEvents.length,
    ratingCount: ratings.length,
  };
}

export function getHostReputation(userId: string) {
  const hostEvents = getHostEvents().filter((event) => event.hostId === userId);
  const hostEventIds = new Set(hostEvents.map((event) => event.id));
  const ratings = readChefHostRatings().filter((rating) =>
    hostEventIds.has(rating.eventId),
  );
  const completedHostedEvents = getNegotiationDeals().filter((deal) =>
    hostEventIds.has(deal.eventId) && deal.status === "COMPLETED",
  ).length;

  return {
    userId,
    overallHostScore: averageHostScore(ratings, "overallHostingExperience"),
    communicationScore: averageHostScore(ratings, "communication"),
    kitchenQualityScore: averageHostScore(ratings, "kitchenCleanliness"),
    ingredientReadinessScore: averageHostScore(ratings, "ingredientReadiness"),
    guestBehaviorScore: averageHostScore(ratings, "guestBehavior"),
    completedHostedEvents,
    ratingCount: ratings.length,
    comments: ratings
      .filter((rating) => rating.notes.trim())
      .map((rating) => ({
        id: rating.id,
        eventId: rating.eventId,
        comment: rating.notes.trim(),
        createdAt: rating.createdAt,
      })),
  };
}

function averageChefScore(ratings: ReturnType<typeof readGuestRatings>) {
  if (ratings.length === 0) {
    return 0;
  }

  return (
    ratings.reduce(
      (sum, rating) => sum + rating.chefRating.overallExperience,
      0,
    ) / ratings.length
  );
}

function averageDishRating(ratings: DishRatingInput[]) {
  if (ratings.length === 0) {
    return 0;
  }

  return ratings.reduce((sum, rating) => sum + rating.overall, 0) / ratings.length;
}

function averageHostScore(
  ratings: ReturnType<typeof readChefHostRatings>,
  key:
    | "communication"
    | "kitchenCleanliness"
    | "ingredientReadiness"
    | "guestBehavior"
    | "overallHostingExperience",
) {
  if (ratings.length === 0) {
    return 0;
  }

  return ratings.reduce((sum, rating) => sum + rating[key], 0) / ratings.length;
}
