import { featuredEvents, type ChefHostEvent } from "@/lib/mock-data";
import {
  getMarketplaceActor,
  type PermissionUser,
  type RoleName,
} from "@/lib/permissions";

export type ChefHostsEventType = "HOST_EVENT" | "CHEF_CREATED_EVENT";

export type HostEventFormValues = {
  title: string;
  region: string;
  dateTime: string;
  guestCount: string;
  availableIngredients: string;
  desiredCuisine: string;
  kitchenNotes: string;
  budgetRange: string;
  chefShouldBring: string;
  diningStyle: string;
};

export type HostEvent = ChefHostEvent & {
  region: string;
  dateTime: string;
  guestCount: number;
  availableIngredients: string;
  kitchenNotes: string;
  budgetRange: string;
  chefShouldBring: string;
  diningStyle: string;
};

const STORAGE_KEY = "chefhosts.hostEvents";

const seedHostEvents: HostEvent[] = featuredEvents.map((event) => ({
  ...event,
  region: event.region ?? event.city,
  dateTime: event.dateTime ?? `${event.dateLabel}, 7:00 PM`,
  guestCount: event.guestCount ?? event.seatsOpen,
  availableIngredients:
    event.availableIngredients ?? "Host pantry staples and seasonal produce",
  kitchenNotes:
    event.kitchenNotes ?? `${event.venue} with standard prep space and plating area`,
  budgetRange: event.budgetRange ?? "$75-$125 per guest",
  chefShouldBring:
    event.chefShouldBring ?? "Specialty tools, finishing ingredients, and service notes",
  diningStyle: event.diningStyle ?? "Private dinner",
  eventType: event.eventType ?? "HOST_EVENT",
  createdByRole: event.createdByRole ?? "HOST",
  acceptingChefInterests: event.acceptingChefInterests ?? true,
}));

export function getSeedHostEvents() {
  return seedHostEvents;
}

export function readStoredHostEvents() {
  if (typeof window === "undefined") {
    return [];
  }

  try {
    const rawEvents = window.localStorage.getItem(STORAGE_KEY);
    return rawEvents
      ? (JSON.parse(rawEvents) as HostEvent[]).map(normalizeHostEvent)
      : [];
  } catch {
    return [];
  }
}

export function getHostEvents() {
  return [...readStoredHostEvents(), ...seedHostEvents];
}

export function getHostEvent(id: string) {
  return getHostEvents().find((event) => event.id === id);
}

export function createHostEvent(
  values: HostEventFormValues,
  user?: PermissionUser | null,
  createdByRole: Extract<RoleName, "HOST" | "CHEF"> = "HOST",
) {
  const guestCount = Number.parseInt(values.guestCount, 10);
  const actor = getMarketplaceActor(user);
  const hostId = actor.hostIds[0] ?? user?.id ?? "host_current";
  const eventType: ChefHostsEventType =
    createdByRole === "CHEF" ? "CHEF_CREATED_EVENT" : "HOST_EVENT";
  const chefId =
    eventType === "CHEF_CREATED_EVENT"
      ? actor.chefIds[0] ?? "chef_current"
      : "chef_open";
  const displayName = actor.displayName ?? "Alex Morgan";
  const event: HostEvent = {
    id: `evt_host_${Date.now()}`,
    ownerId: user?.id,
    title: values.title,
    city: values.region,
    region: values.region,
    venue: "Host venue",
    cuisine: values.desiredCuisine,
    dateLabel: formatDateLabel(values.dateTime),
    dateTime: values.dateTime,
    status: "OPEN",
    priceCents: parseBudgetFloor(values.budgetRange),
    seatsOpen: Number.isNaN(guestCount) ? 1 : guestCount,
    guestCount: Number.isNaN(guestCount) ? 1 : guestCount,
    host: displayName,
    hostId,
    chef: createdByRole === "CHEF" ? displayName : "Open for chef interest",
    chefId,
    description: `${values.diningStyle} seeking ${values.desiredCuisine} cooking in ${values.region}.`,
    dishes: values.availableIngredients
      .split(",")
      .map((dish) => dish.trim())
      .filter(Boolean)
      .slice(0, 3),
    availableIngredients: values.availableIngredients,
    kitchenNotes: values.kitchenNotes,
    budgetRange: values.budgetRange,
    chefShouldBring: values.chefShouldBring,
    diningStyle: values.diningStyle,
    eventType,
    createdByRole,
    acceptingChefInterests: eventType === "HOST_EVENT",
    imageGradient: "from-emerald-200 via-white to-amber-200",
  };

  const storedEvents = readStoredHostEvents();
  window.localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify([event, ...storedEvents]),
  );

  window.dispatchEvent(new Event("chefhosts:host-events"));

  return event;
}

function formatDateLabel(value: string) {
  if (!value) {
    return "Date TBD";
  }

  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "2-digit",
  }).format(new Date(value));
}

function parseBudgetFloor(value: string) {
  const match = value.match(/\d+/);
  return match ? Number.parseInt(match[0], 10) * 100 : 7500;
}

function normalizeHostEvent(event: HostEvent) {
  const legacyEventType = event.eventType;
  const eventType: ChefHostsEventType =
    legacyEventType === "CHEF_CREATED_EVENT" ? "CHEF_CREATED_EVENT" : "HOST_EVENT";

  return {
    ...event,
    diningStyle:
      event.diningStyle ??
      (legacyEventType === "HOST_EVENT" || legacyEventType === "CHEF_CREATED_EVENT"
        ? "Private dinner"
        : legacyEventType ?? "Private dinner"),
    eventType,
    createdByRole:
      event.createdByRole ?? (eventType === "CHEF_CREATED_EVENT" ? "CHEF" : "HOST"),
    acceptingChefInterests:
      eventType === "HOST_EVENT" && event.acceptingChefInterests !== false,
  } satisfies HostEvent;
}
