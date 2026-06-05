import { Prisma, type DealStatus } from "@prisma/client";
import { getPublicContactLinks } from "@/lib/contact";
import type { PermissionUser } from "@/lib/permissions";
import { prisma } from "@/lib/prisma";

export type DbEventCard = {
  id: string;
  ownerId?: string | null;
  hostId: string;
  hostUserId?: string | null;
  chefId?: string | null;
  chefUserId?: string | null;
  title: string;
  city: string;
  region: string;
  venue: string;
  cuisine: string;
  dateLabel: string;
  dateTime: string;
  status: string;
  priceCents: number;
  seatsOpen: number;
  guestCount: number;
  host: string;
  chef: string;
  description: string;
  dishes: string[];
  availableIngredients: string;
  kitchenNotes: string;
  budgetRange: string;
  chefShouldBring: string;
  diningStyle: string;
  eventType: "HOST_EVENT" | "CHEF_CREATED_EVENT";
  visibility: "PUBLIC" | "MEMBERS_ONLY" | "PRIVATE_INVITE_ONLY";
  shareToken?: string | null;
  createdByRole: "HOST" | "CHEF" | "ADMIN";
  acceptingChefInterests: boolean;
  imageUrl: string;
};

export type DbChefInterest = {
  id: string;
  eventId: string;
  chefId: string;
  chefUserId?: string | null;
  chefName: string;
  proposedMenu: string;
  estimatedPrice: string;
  notesToHost: string;
  chefWillBring: string;
  hostShouldProvide: string;
  status: string;
  createdAt: string;
};

export type DbDeal = {
  id: string;
  eventId: string;
  hostId: string;
  hostUserId?: string | null;
  chefId: string;
  chefUserId?: string | null;
  host: string;
  chef: string;
  eventTitle: string;
  eventDetails: string;
  proposedMenu: string;
  agreedMenu: string;
  agreedPrice: string;
  agreedIngredients: string;
  chefResponsibilities: string;
  hostResponsibilities: string;
  guestCount: number;
  dateTime: string;
  status: string;
  paymentStatus: string;
  payoutStatus: string;
};

export type DbDish = {
  id: string;
  eventId: string;
  chefId: string;
  name: string;
  description: string;
  courseType: string;
  ingredients: string;
  photoPlaceholder: string;
  displayOrder: number;
};

const eventInclude = {
  chefProfile: { include: { user: true } },
  dishes: { orderBy: { displayOrder: "asc" as const } },
  hostProfile: { include: { user: true } },
} satisfies Prisma.EventInclude;

export async function getMarketplaceEvents({
  includePrivate = false,
  user,
}: {
  includePrivate?: boolean;
  user?: PermissionUser | null;
} = {}) {
  const events = await prisma.event.findMany({
    include: eventInclude,
    orderBy: { eventDate: "asc" },
    where: getVisibilityWhere({ includePrivate, user }),
  });

  return events.map(mapEvent);
}

export async function getFeaturedMarketplaceEvents(limit = 3) {
  const events = await prisma.event.findMany({
    include: eventInclude,
    orderBy: { eventDate: "asc" },
    take: limit,
    where: {
      status: { in: ["OPEN", "BOOKED", "NEGOTIATING"] },
      visibility: "PUBLIC",
    },
  });

  return events.map(mapEvent);
}

export async function getDbEvent(id: string) {
  const event = await prisma.event.findUnique({
    include: eventInclude,
    where: { id },
  });

  return event ? mapEvent(event) : undefined;
}

export async function getDbEventDishes(eventId: string) {
  const dishes = await prisma.dish.findMany({
    orderBy: { displayOrder: "asc" },
    where: { eventId },
  });

  return dishes.map(mapDish);
}

export async function getDbEventInterests(eventId: string) {
  const interests = await prisma.eventInterest.findMany({
    include: {
      chefProfile: { include: { user: true } },
    },
    orderBy: { createdAt: "desc" },
    where: { eventId },
  });

  return interests.map((interest) => {
    const parsed = parseInterestNote(interest.note);

    return {
      id: interest.id,
      eventId: interest.eventId,
      chefId: interest.chefProfileId,
      chefUserId: interest.chefProfile.userId,
      chefName:
        interest.chefProfile.displayName ||
        interest.chefProfile.user.displayName ||
        interest.chefProfile.user.name ||
        "Chef",
      proposedMenu: parsed.proposedMenu,
      estimatedPrice: parsed.estimatedPrice,
      notesToHost: parsed.notesToHost,
      chefWillBring: parsed.chefWillBring,
      hostShouldProvide: parsed.hostShouldProvide,
      status: interest.status,
      createdAt: interest.createdAt.toISOString(),
    } satisfies DbChefInterest;
  });
}

export async function getDbDeal(id: string) {
  const deal = await prisma.deal.findUnique({
    include: dealInclude,
    where: { id },
  });

  return deal ? mapDeal(deal) : undefined;
}

export async function getDbDealForEvent(eventId: string) {
  const deal = await prisma.deal.findFirst({
    include: dealInclude,
    orderBy: { createdAt: "desc" },
    where: { eventId },
  });

  return deal ? mapDeal(deal) : undefined;
}

export async function getDbDeals() {
  const deals = await prisma.deal.findMany({
    include: dealInclude,
    orderBy: { createdAt: "desc" },
  });

  return deals.map(mapDeal);
}

export async function getChefDirectoryProfiles() {
  const chefs = await prisma.chefProfile.findMany({
    include: {
      dishes: true,
      guestChefRatings: true,
      user: true,
    },
    orderBy: { createdAt: "asc" },
  });

  return chefs.map((chef) => ({
    id: chef.userId,
    profileId: chef.id,
    name: chef.displayName || chef.user.displayName || chef.user.name || "Chef",
    city: chef.city,
    contactLinks: getPublicContactLinks({
      accountEmail: chef.user.email,
      socialLinks: chef.user.socialLinks,
    }),
    region: chef.city,
    cuisines: chef.cuisines,
    bio: chef.bio ?? "ChefHosts chef building private dining reputation.",
    completedEvents: 0,
    averageRating: average(chef.guestChefRatings.map((rating) => rating.rating)),
    topDishes: chef.dishes.slice(0, 3).map((dish) => dish.name),
    priceRange: chef.hourlyRateCents
      ? formatCurrency(chef.hourlyRateCents)
      : "$90-$150 per guest",
    badges: ["Verified profile", "ChefHosts MVP"],
  }));
}

export async function getChefDirectoryProfile(userId: string) {
  const chefs = await getChefDirectoryProfiles();
  return chefs.find((chef) => chef.id === userId || chef.profileId === userId);
}

export async function getChefReputation(userId: string) {
  const chef = await prisma.chefProfile.findUnique({
    include: {
      dishes: {
        include: { guestDishRatings: true },
        orderBy: { displayOrder: "asc" },
      },
      events: { where: { status: "COMPLETED" } },
      guestChefRatings: true,
    },
    where: { userId },
  });

  if (!chef) {
    return {
      averageDishScore: 0,
      comments: [],
      completedChefEvents: 0,
      overallChefScore: 0,
      topDishes: [],
    };
  }

  const dishRatings = chef.dishes.flatMap((dish) => dish.guestDishRatings);

  return {
    averageDishScore: average(dishRatings.map((rating) => rating.overall ?? rating.rating)),
    comments: chef.guestChefRatings
      .map((rating) => rating.comment)
      .filter((comment): comment is string => Boolean(comment)),
    completedChefEvents: chef.events.length,
    overallChefScore: average(chef.guestChefRatings.map((rating) => rating.overallExperience ?? rating.rating)),
    topDishes: chef.dishes
      .map((dish) => ({
        name: dish.name,
        score: average(dish.guestDishRatings.map((rating) => rating.overall ?? rating.rating)),
      }))
      .sort((a, b) => b.score - a.score)
      .slice(0, 3),
  };
}

export async function getHostReputation(userId: string) {
  const host = await prisma.hostProfile.findUnique({
    include: {
      chefHostRatings: true,
      events: { where: { status: "COMPLETED" } },
    },
    where: { userId },
  });

  if (!host) {
    return {
      communicationScore: 0,
      completedHostedEvents: 0,
      guestBehaviorScore: 0,
      hostRating: 0,
      ingredientReadinessScore: 0,
      kitchenQualityScore: 0,
    };
  }

  return {
    communicationScore: average(host.chefHostRatings.map((rating) => rating.communication ?? rating.rating)),
    completedHostedEvents: host.events.length,
    guestBehaviorScore: average(host.chefHostRatings.map((rating) => rating.guestBehavior ?? rating.rating)),
    hostRating: average(host.chefHostRatings.map((rating) => rating.overallHostingExperience ?? rating.rating)),
    ingredientReadinessScore: average(host.chefHostRatings.map((rating) => rating.ingredientReadiness ?? rating.rating)),
    kitchenQualityScore: average(host.chefHostRatings.map((rating) => rating.kitchenCleanliness ?? rating.rating)),
  };
}

export async function getEventDishRatings(eventId: string) {
  const ratings = await prisma.guestDishRating.findMany({
    include: { dish: true },
    where: { eventId },
  });
  const byDish = new Map<string, { count: number; name: string; total: number }>();

  for (const rating of ratings) {
    const current = byDish.get(rating.dishId) ?? {
      count: 0,
      name: rating.dish.name,
      total: 0,
    };

    byDish.set(rating.dishId, {
      count: current.count + 1,
      name: current.name,
      total: current.total + (rating.overall ?? rating.rating),
    });
  }

  return Array.from(byDish.values()).map((dish) => ({
    average: dish.count ? dish.total / dish.count : 0,
    count: dish.count,
    name: dish.name,
  }));
}

export async function getAnonymousEventComments(eventId: string) {
  const [dishRatings, chefRatings, hostRatings] = await Promise.all([
    prisma.guestDishRating.findMany({ where: { eventId } }),
    prisma.guestChefRating.findMany({ where: { eventId } }),
    prisma.chefHostRating.findMany({ where: { eventId } }),
  ]);

  return [...dishRatings, ...chefRatings, ...hostRatings]
    .map((rating) => rating.comment)
    .filter((comment): comment is string => Boolean(comment));
}

export async function getEventRatingSummary(eventId: string) {
  const [dishSummaries, chefRatings] = await Promise.all([
    getEventDishRatings(eventId),
    prisma.guestChefRating.findMany({ where: { eventId } }),
  ]);

  return {
    chefSummary: {
      interaction: average(chefRatings.map((rating) => rating.interaction ?? rating.rating)),
      overallExperience: average(chefRatings.map((rating) => rating.overallExperience ?? rating.rating)),
      professionalism: average(chefRatings.map((rating) => rating.professionalism ?? rating.rating)),
      timing: average(chefRatings.map((rating) => rating.timing ?? rating.rating)),
    },
    dishSummaries,
    submissions: chefRatings.length,
  };
}

const dealInclude = {
  chefProfile: { include: { user: true } },
  event: true,
  eventInterest: true,
  hostProfile: { include: { user: true } },
} satisfies Prisma.DealInclude;

type IncludedEvent = Prisma.EventGetPayload<{ include: typeof eventInclude }>;
type IncludedDeal = Prisma.DealGetPayload<{ include: typeof dealInclude }>;

function getVisibilityWhere({
  includePrivate,
  user,
}: {
  includePrivate: boolean;
  user?: PermissionUser | null;
}): Prisma.EventWhereInput {
  if (includePrivate) {
    return {};
  }

  return {
    visibility: {
      in: user?.id ? ["PUBLIC", "MEMBERS_ONLY"] : ["PUBLIC"],
    },
  };
}

function mapEvent(event: IncludedEvent): DbEventCard {
  return {
    id: event.id,
    ownerId: event.ownerId,
    hostId: event.hostProfileId,
    hostUserId: event.hostProfile.userId,
    chefId: event.chefProfileId,
    chefUserId: event.chefProfile?.userId,
    title: event.title,
    city: event.city,
    region: event.city,
    venue: event.venueName ?? "Host venue",
    cuisine: event.cuisine,
    dateLabel: formatDateLabel(event.eventDate),
    dateTime: formatDateTime(event.eventDate),
    status: event.status,
    priceCents: event.pricePerSeatCents ?? parseBudgetFloor(event.budgetRange),
    seatsOpen: event.seats,
    guestCount: event.seats,
    host:
      event.hostProfile.displayName ||
      event.hostProfile.user.displayName ||
      event.hostProfile.user.name ||
      "Host",
    chef:
      event.chefProfile?.displayName ||
      event.chefProfile?.user.displayName ||
      event.chefProfile?.user.name ||
      "Open for chef interest",
    description: event.description,
    dishes: event.dishes.map((dish) => dish.name),
    availableIngredients:
      event.availableIngredients ?? "Host pantry staples and seasonal produce",
    kitchenNotes: event.kitchenNotes ?? "Kitchen notes will be confirmed.",
    budgetRange: event.budgetRange ?? formatCurrency(event.pricePerSeatCents ?? 0),
    chefShouldBring:
      event.chefShouldBring ?? "Chef will confirm tools and finishing ingredients.",
    diningStyle: event.diningStyle ?? "Private dinner",
    eventType: event.eventType,
    visibility: event.visibility,
    shareToken: event.shareToken,
    createdByRole: event.createdByRole,
    acceptingChefInterests: event.acceptingChefInterests,
    imageUrl: imageFor(event.id, event.title, event.cuisine),
  };
}

function mapDeal(deal: IncludedDeal): DbDeal {
  const parsed = parseInterestNote(deal.eventInterest?.note);
  const hostName =
    deal.hostProfile.displayName ||
    deal.hostProfile.user.displayName ||
    deal.hostProfile.user.name ||
    "Host";
  const chefName =
    deal.chefProfile.displayName ||
    deal.chefProfile.user.displayName ||
    deal.chefProfile.user.name ||
    "Chef";

  return {
    id: deal.id,
    eventId: deal.eventId,
    hostId: deal.hostProfileId,
    hostUserId: deal.hostProfile.userId,
    chefId: deal.chefProfileId,
    chefUserId: deal.chefProfile.userId,
    host: hostName,
    chef: chefName,
    eventTitle: deal.event.title,
    eventDetails: deal.event.description,
    proposedMenu: deal.proposedMenu ?? parsed.proposedMenu,
    agreedMenu: deal.agreedMenu ?? deal.proposedMenu ?? parsed.proposedMenu,
    agreedPrice: formatCurrency(deal.agreedFeeCents ?? deal.proposedFeeCents ?? 0),
    agreedIngredients:
      deal.agreedIngredients ??
      deal.event.availableIngredients ??
      "Ingredients to be confirmed.",
    chefResponsibilities:
      deal.chefResponsibilities ??
      parsed.chefWillBring ??
      deal.event.chefShouldBring ??
      "Chef responsibilities to be confirmed.",
    hostResponsibilities:
      deal.hostResponsibilities ??
      parsed.hostShouldProvide ??
      deal.event.kitchenNotes ??
      "Host responsibilities to be confirmed.",
    guestCount: deal.event.seats,
    dateTime: formatDateTime(deal.event.eventDate),
    status: deal.status,
    paymentStatus: deal.paymentStatus,
    payoutStatus: deal.payoutStatus,
  };
}

function mapDish(dish: Prisma.DishGetPayload<object>): DbDish {
  return {
    id: dish.id,
    eventId: dish.eventId ?? "",
    chefId: dish.chefProfileId,
    name: dish.name,
    description: dish.description ?? "",
    courseType: dish.courseType ?? "Course",
    ingredients: dish.ingredients ?? dish.cuisine ?? "",
    photoPlaceholder: dish.imageUrl ?? "Dish photo",
    displayOrder: dish.displayOrder,
  };
}

function parseInterestNote(note?: string | null) {
  const sections = String(note ?? "")
    .split(/\n\n+/)
    .map((section) => section.trim())
    .filter(Boolean);

  return {
    proposedMenu: valueAfter(sections, "Proposed menu") ?? "Menu to be proposed",
    estimatedPrice: valueAfter(sections, "Estimated price") ?? "Price TBD",
    chefWillBring: valueAfter(sections, "Chef brings") ?? "Chef items TBD",
    hostShouldProvide:
      valueAfter(sections, "Host provides") ?? "Host items TBD",
    notesToHost:
      sections.find((section) => !section.includes(":")) ??
      "No additional notes yet.",
  };
}

function valueAfter(sections: string[], label: string) {
  const prefix = `${label}:`;
  return sections
    .find((section) => section.toLowerCase().startsWith(prefix.toLowerCase()))
    ?.slice(prefix.length)
    .trim();
}

function parseBudgetFloor(value?: string | null) {
  const match = value?.match(/\d+/);
  return match ? Number.parseInt(match[0], 10) * 100 : 0;
}

export function parsePriceCents(value: string) {
  const match = value.match(/\d+/);
  return match ? Number.parseInt(match[0], 10) * 100 : 0;
}

export function getNextDealStatuses(status: DealStatus) {
  if (status === "AGREED") {
    return { paymentStatus: "PENDING" as const, payoutStatus: "PENDING_MOCK" as const };
  }

  if (status === "COMPLETED") {
    return { paymentStatus: "PAID_MOCK" as const, payoutStatus: "COMPLETED_MOCK" as const };
  }

  if (status === "CANCELLED") {
    return { paymentStatus: "CANCELLED" as const, payoutStatus: "NOT_APPLICABLE" as const };
  }

  return { paymentStatus: "UNPAID" as const, payoutStatus: "NOT_APPLICABLE" as const };
}

function formatDateLabel(value: Date) {
  return new Intl.DateTimeFormat("en-US", {
    day: "2-digit",
    month: "short",
  }).format(value);
}

function formatDateTime(value: Date) {
  return new Intl.DateTimeFormat("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(value);
}

function formatCurrency(cents: number) {
  if (!cents) {
    return "Budget TBD";
  }

  return new Intl.NumberFormat("en-US", {
    currency: "USD",
    maximumFractionDigits: 0,
    style: "currency",
  }).format(cents / 100);
}

function average(values: number[]) {
  const realValues = values.filter((value) => Number.isFinite(value));

  if (realValues.length === 0) {
    return 0;
  }

  return realValues.reduce((sum, value) => sum + value, 0) / realValues.length;
}

function imageFor(id: string, title: string, cuisine: string) {
  const eventText = `${title} ${cuisine}`.toLowerCase();

  if (
    eventText.includes("coastal") ||
    eventText.includes("japanese") ||
    eventText.includes("seafood")
  ) {
    return "/images/events/chef-plating.png";
  }

  if (
    eventText.includes("rooftop") ||
    eventText.includes("harvest") ||
    eventText.includes("mediterranean")
  ) {
    return "/images/events/tasting-table.png";
  }

  if (eventText.includes("levantine") || eventText.includes("table")) {
    return "/images/events/private-table.png";
  }

  const images = [
    "/images/events/private-table.png",
    "/images/events/chef-plating.png",
    "/images/events/tasting-table.png",
  ];
  const index = Array.from(id).reduce((sum, char) => sum + char.charCodeAt(0), 0);

  return images[index % images.length];
}
