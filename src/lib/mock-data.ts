import type { MockRole } from "@/lib/mock-auth";

export type ChefHostEvent = {
  id: string;
  ownerId?: string;
  title: string;
  city: string;
  region?: string;
  venue: string;
  cuisine: string;
  dateLabel: string;
  dateTime?: string;
  status: "DRAFT" | "OPEN" | "NEGOTIATING" | "BOOKED" | "COMPLETED" | "CANCELLED";
  priceCents: number;
  seatsOpen: number;
  guestCount?: number;
  host: string;
  hostId: string;
  chef: string;
  chefId: string;
  description: string;
  dishes: string[];
  availableIngredients?: string;
  kitchenNotes?: string;
  budgetRange?: string;
  chefShouldBring?: string;
  diningStyle?: string;
  eventType: "HOST_EVENT" | "CHEF_CREATED_EVENT";
  createdByRole?: "HOST" | "CHEF";
  acceptingChefInterests: boolean;
  imageGradient: string;
};

export type Chef = {
  id: string;
  name: string;
  city: string;
  cuisines: string[];
  rating: number;
  completedEvents: number;
  bio: string;
  signatureDishes: string[];
  hourlyRateCents: number;
  priceRange: string;
};

export type Deal = {
  id: string;
  eventId: string;
  chefId: string;
  host: string;
  chef: string;
  status: "PENDING" | "AGREED" | "COMPLETED" | "CANCELLED";
  paymentStatus: "UNPAID" | "PENDING" | "PAID_MOCK" | "CANCELLED";
  payoutStatus: "NOT_APPLICABLE" | "PENDING_MOCK" | "COMPLETED_MOCK";
  agreedFeeCents: number;
  platformFeeCents: number;
  notes: string[];
};

export const roleModes: Array<{
  role: MockRole | "ATTENDING";
  title: string;
  description: string;
}> = [
  {
    role: "ATTENDING",
    title: "Open your table",
    description: "Create intimate dinners, chef pop-ups, and supper clubs.",
  },
  {
    role: "CHEF",
    title: "Cook for a room",
    description: "Match with vetted hosts and shape menus around the event.",
  },
  {
    role: "HOST",
    title: "Attend as guest",
    description: "Use event invitations to attend and rate anonymously.",
  },
];

export const featuredEvents: ChefHostEvent[] = [
  {
    id: "evt_greenpoint",
    title: "Greenpoint Seafood Counter",
    city: "Brooklyn, NY",
    venue: "Loft kitchen",
    cuisine: "Coastal Japanese",
    dateLabel: "Jun 14",
    status: "OPEN",
    priceCents: 9200,
    seatsOpen: 6,
    host: "Maya Chen",
    hostId: "host_maya",
    chef: "Leo Ramirez",
    chefId: "chef_leo",
    description:
      "A ten-seat seafood counter built around hand rolls, chilled broth, and a final citrus custard.",
    dishes: ["Scallop hand rolls", "Kombu chilled noodles", "Yuzu custard"],
    imageGradient: "from-cyan-200 via-white to-emerald-200",
    diningStyle: "Private dinner",
    eventType: "HOST_EVENT",
    createdByRole: "HOST",
    acceptingChefInterests: true,
  },
  {
    id: "evt_logan",
    title: "Logan Square Pasta Night",
    city: "Chicago, IL",
    venue: "Garden apartment",
    cuisine: "Northern Italian",
    dateLabel: "Jun 21",
    status: "NEGOTIATING",
    priceCents: 7800,
    seatsOpen: 4,
    host: "Priya Shah",
    hostId: "host_priya",
    chef: "Nico Bellini",
    chefId: "chef_nico",
    description:
      "A backyard pasta night with seasonal antipasti, fresh extruded pasta, and a family-style finish.",
    dishes: ["Spring pea agnolotti", "Charred radicchio", "Olive oil cake"],
    imageGradient: "from-rose-200 via-amber-100 to-lime-200",
    diningStyle: "Supper club",
    eventType: "HOST_EVENT",
    createdByRole: "HOST",
    acceptingChefInterests: true,
  },
  {
    id: "evt_echo",
    title: "Echo Park Vegan Mezze",
    city: "Los Angeles, CA",
    venue: "Courtyard",
    cuisine: "Levantine",
    dateLabel: "Jul 03",
    status: "BOOKED",
    priceCents: 6400,
    seatsOpen: 8,
    host: "Sam Rivera",
    hostId: "host_sam",
    chef: "Noor Haddad",
    chefId: "chef_noor",
    description:
      "A plant-forward courtyard dinner with mezze, flatbreads, and anonymous guest dish ratings after service.",
    dishes: ["Smoked eggplant", "Herbed chickpea fritters", "Rosewater melon"],
    imageGradient: "from-fuchsia-200 via-orange-100 to-teal-200",
    diningStyle: "Private dinner",
    eventType: "HOST_EVENT",
    createdByRole: "HOST",
    acceptingChefInterests: true,
  },
];

export const dashboardStats = [
  { label: "Open events", value: "18" },
  { label: "Chef matches", value: "42" },
  { label: "Mock bookings", value: "$12.4k" },
];

export const chefs: Chef[] = [
  {
    id: "chef_leo",
    name: "Leo Ramirez",
    city: "Brooklyn, NY",
    cuisines: ["Coastal Japanese", "Seafood", "Raw bar"],
    rating: 4.9,
    completedEvents: 18,
    bio: "Leo cooks intimate seafood counters with clean broths, bright acids, and calm service pacing.",
    signatureDishes: ["Scallop hand rolls", "Tuna conserva toast", "Yuzu custard"],
    hourlyRateCents: 12500,
    priceRange: "$95-$145 per guest",
  },
  {
    id: "chef_nico",
    name: "Nico Bellini",
    city: "Chicago, IL",
    cuisines: ["Northern Italian", "Pasta", "Seasonal"],
    rating: 4.8,
    completedEvents: 24,
    bio: "Nico turns small apartments and gardens into warm pasta rooms with handmade dough and generous plating.",
    signatureDishes: ["Pea agnolotti", "Braised fennel", "Olive oil cake"],
    hourlyRateCents: 11000,
    priceRange: "$80-$130 per guest",
  },
  {
    id: "chef_noor",
    name: "Noor Haddad",
    city: "Los Angeles, CA",
    cuisines: ["Levantine", "Vegan", "Mezze"],
    rating: 4.95,
    completedEvents: 31,
    bio: "Noor builds abundant vegan tables with layered spices, soft breads, and dishes designed for sharing.",
    signatureDishes: ["Smoked eggplant", "Chickpea fritters", "Rosewater melon"],
    hourlyRateCents: 11800,
    priceRange: "$75-$125 per guest",
  },
];

export const deals: Deal[] = [
  {
    id: "deal_logan",
    eventId: "evt_logan",
    chefId: "chef_nico",
    host: "Priya Shah",
    chef: "Nico Bellini",
    status: "PENDING",
    paymentStatus: "UNPAID",
    payoutStatus: "NOT_APPLICABLE",
    agreedFeeCents: 120000,
    platformFeeCents: 18000,
    notes: [
      "Host requested family-style service.",
      "Chef proposed three pasta courses.",
      "Mock payment will be collected after both sides agree.",
    ],
  },
  {
    id: "deal_echo",
    eventId: "evt_echo",
    chefId: "chef_noor",
    host: "Sam Rivera",
    chef: "Noor Haddad",
    status: "AGREED",
    paymentStatus: "PAID_MOCK",
    payoutStatus: "PENDING_MOCK",
    agreedFeeCents: 98000,
    platformFeeCents: 14700,
    notes: [
      "Menu and date are locked.",
      "Mock host payment is marked paid.",
      "Chef payout is pending mock completion.",
    ],
  },
];

export const messages = [
  {
    id: "msg_1",
    dealId: "deal_logan",
    sender: "Priya Shah",
    body: "Can we keep the final course light and citrusy?",
    time: "9:12 AM",
  },
  {
    id: "msg_2",
    dealId: "deal_logan",
    sender: "Nico Bellini",
    body: "Absolutely. I can swap the cake for a lemon granita.",
    time: "9:34 AM",
  },
];

export const adminQueue = [
  { label: "Pending chef profiles", value: "6" },
  { label: "Open event reports", value: "2" },
  { label: "Mock payouts queued", value: "9" },
];

export function getEvent(id: string) {
  return featuredEvents.find((event) => event.id === id);
}

export function getChef(id: string) {
  return chefs.find((chef) => chef.id === id);
}

export function getDeal(id: string) {
  return deals.find((deal) => deal.id === id);
}

export function getEventDeal(eventId: string) {
  return deals.find((deal) => deal.eventId === eventId);
}
