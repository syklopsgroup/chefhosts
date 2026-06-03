export type Score = 1 | 2 | 3 | 4 | 5;

export type DishRatingInput = {
  dishId: string;
  dishName: string;
  taste: Score;
  presentation: Score;
  creativity: Score;
  overall: Score;
  comment?: string;
};

export type ChefRatingInput = {
  professionalism: Score;
  timing: Score;
  interaction: Score;
  overallExperience: Score;
  comment?: string;
};

export type GuestRatingSubmission = {
  id: string;
  eventId: string;
  dishRatings: DishRatingInput[];
  chefRating: ChefRatingInput;
  chefComment?: string;
  note: string;
  createdAt: string;
};

export type RatingSummary = {
  count: number;
  average: number;
};

const STORAGE_KEY = "chefhosts.guestRatings";

export function readGuestRatings() {
  if (typeof window === "undefined") {
    return [];
  }

  try {
    const rawRatings = window.localStorage.getItem(STORAGE_KEY);
    return rawRatings
      ? (JSON.parse(rawRatings) as GuestRatingSubmission[])
      : [];
  } catch {
    return [];
  }
}

export function submitGuestRatings(
  eventId: string,
  dishRatings: DishRatingInput[],
  chefRating: ChefRatingInput,
  note: string,
) {
  const submission: GuestRatingSubmission = {
    id: `rating_${Date.now()}`,
    eventId,
    dishRatings,
    chefRating: {
      ...chefRating,
      comment: chefRating.comment ?? note,
    },
    chefComment: chefRating.comment ?? note,
    note,
    createdAt: new Date().toISOString(),
  };

  window.localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify([submission, ...readGuestRatings()]),
  );
  window.dispatchEvent(new Event("chefhosts:guest-ratings"));

  return submission;
}

export function getEventRatingSummary(eventId: string) {
  const eventRatings = readGuestRatings().filter(
    (rating) => rating.eventId === eventId,
  );

  const dishSummaries = new Map<string, RatingSummary & { name: string }>();

  for (const rating of eventRatings) {
    for (const dishRating of rating.dishRatings) {
      const current = dishSummaries.get(dishRating.dishId) ?? {
        name: dishRating.dishName,
        count: 0,
        average: 0,
      };

      dishSummaries.set(dishRating.dishId, {
        name: current.name,
        count: current.count + 1,
        average:
          (current.average * current.count + dishRating.overall) /
          (current.count + 1),
      });
    }
  }

  return {
    submissions: eventRatings.length,
    dishSummaries: Array.from(dishSummaries.values()),
    chefSummary: summarizeChefRatings(eventRatings),
  };
}

function summarizeChefRatings(ratings: GuestRatingSubmission[]) {
  if (ratings.length === 0) {
    return {
      professionalism: 0,
      timing: 0,
      interaction: 0,
      overallExperience: 0,
    };
  }

  return {
    professionalism: average(ratings, "professionalism"),
    timing: average(ratings, "timing"),
    interaction: average(ratings, "interaction"),
    overallExperience: average(ratings, "overallExperience"),
  };
}

function average(
  ratings: GuestRatingSubmission[],
  key: keyof Omit<ChefRatingInput, "comment">,
) {
  return (
    ratings.reduce((sum, rating) => sum + rating.chefRating[key], 0) /
    ratings.length
  );
}
