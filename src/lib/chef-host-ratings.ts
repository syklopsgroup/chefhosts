import { getHostEvents } from "@/lib/host-events";
import { getNegotiationDeals } from "@/lib/mock-deals";

export type ChefHostRatingInput = {
  communication: number;
  kitchenCleanliness: number;
  ingredientReadiness: number;
  guestBehavior: number;
  overallHostingExperience: number;
  notes: string;
};

export type ChefHostRating = ChefHostRatingInput & {
  id: string;
  eventId: string;
  hostId: string;
  hostName: string;
  chefName: string;
  createdAt: string;
};

const STORAGE_KEY = "chefhosts.chefHostRatings";

export function readChefHostRatings() {
  if (typeof window === "undefined") {
    return [];
  }

  try {
    const rawRatings = window.localStorage.getItem(STORAGE_KEY);
    return rawRatings ? (JSON.parse(rawRatings) as ChefHostRating[]) : [];
  } catch {
    return [];
  }
}

export function getChefHostRatingForEvent(eventId: string) {
  return readChefHostRatings().find((rating) => rating.eventId === eventId);
}

export function submitChefHostRating(
  eventId: string,
  input: ChefHostRatingInput,
) {
  const event = getHostEvents().find((item) => item.id === eventId);
  const deal = getNegotiationDeals().find((item) => item.eventId === eventId);

  if (!event) {
    return undefined;
  }

  const rating: ChefHostRating = {
    ...input,
    id: `chef_host_rating_${Date.now()}`,
    eventId,
    hostId: event.hostId,
    hostName: event.host,
    chefName: deal?.chef ?? event.chef,
    createdAt: new Date().toISOString(),
  };

  const otherRatings = readChefHostRatings().filter(
    (item) => item.eventId !== eventId,
  );

  window.localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify([rating, ...otherRatings]),
  );
  window.dispatchEvent(new Event("chefhosts:chef-host-ratings"));

  return rating;
}

export function getHostRatingSummary(hostId: string) {
  const hostEvents = getHostEvents().filter((event) => event.hostId === hostId);
  const ratings = readChefHostRatings().filter(
    (rating) => rating.hostId === hostId,
  );
  const completedHostedEvents = getNegotiationDeals().filter((deal) => {
    const event = hostEvents.find((item) => item.id === deal.eventId);

    return event && deal.status === "COMPLETED";
  }).length;

  return {
    hostRating: average(ratings, "overallHostingExperience"),
    kitchenQuality: average(ratings, "kitchenCleanliness"),
    communicationScore: average(ratings, "communication"),
    guestBehaviorScore: average(ratings, "guestBehavior"),
    ingredientReadiness: average(ratings, "ingredientReadiness"),
    completedHostedEvents,
    ratingCount: ratings.length,
    ratings,
  };
}

function average(
  ratings: ChefHostRating[],
  key: keyof Pick<
    ChefHostRating,
    | "communication"
    | "kitchenCleanliness"
    | "ingredientReadiness"
    | "guestBehavior"
    | "overallHostingExperience"
  >,
) {
  if (ratings.length === 0) {
    return 0;
  }

  return (
    ratings.reduce((sum, rating) => sum + rating[key], 0) / ratings.length
  );
}
