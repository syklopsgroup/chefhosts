import type { ChefInterest } from "@/lib/chef-interests";
import type { HostEvent } from "@/lib/host-events";
import { getSeedHostEvents } from "@/lib/host-events";
import { deals as seedDeals } from "@/lib/mock-data";

export type MockDealStatus = "PENDING" | "AGREED" | "COMPLETED" | "CANCELLED";
export type MockPaymentStatus = "UNPAID" | "PENDING" | "PAID_MOCK" | "CANCELLED";
export type MockPayoutStatus =
  | "NOT_APPLICABLE"
  | "PENDING_MOCK"
  | "COMPLETED_MOCK";

// Stripe Connect future integration notes:
// TODO: Chef Stripe onboarding will require connected account ids on chef profiles before payouts.
// TODO: Host checkout will replace paymentStatus transitions with PaymentIntent lifecycle state.
// TODO: Platform fee will be calculated from agreed price and applied as an application fee.
// TODO: Chef payout will replace payoutStatus transitions with transfer/payout state.
// TODO: Refund/cancellation logic will branch by cancellation timing and captured/uncaptured funds.
// TODO: Payment dispute handling will persist Stripe dispute ids, evidence state, deadlines, and outcomes.
// Keep this MVP on mock payment and payout statuses only until Stripe is explicitly integrated.

export type NegotiationDeal = {
  id: string;
  eventId: string;
  hostId: string;
  chefId: string;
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
  status: MockDealStatus;
  paymentStatus: MockPaymentStatus;
  payoutStatus: MockPayoutStatus;
};

const STORAGE_KEY = "chefhosts.deals";

const seedNegotiationDeals: NegotiationDeal[] = seedDeals.map((deal) => {
  const event = getSeedHostEvents().find((item) => item.id === deal.eventId);

  return {
    id: deal.id,
    eventId: deal.eventId,
    hostId: event?.hostId ?? "host_unknown",
    chefId: deal.chefId,
    host: deal.host,
    chef: deal.chef,
    eventTitle: event?.title ?? "Private dining event",
    eventDetails:
      event?.description ?? "Seeded mock deal awaiting richer event details.",
    proposedMenu:
      event?.dishes.join(", ") ?? "Chef proposal to be confirmed with host.",
    agreedMenu:
      event?.dishes.join(", ") ?? "Menu will be agreed during negotiation.",
    agreedPrice: formatSeedPrice(deal.agreedFeeCents),
    agreedIngredients:
      event?.availableIngredients ?? "Host pantry staples and chef sourcing.",
    chefResponsibilities:
      event?.chefShouldBring ?? "Chef brings prep tools and finishing items.",
    hostResponsibilities:
      event?.kitchenNotes ?? "Host provides venue access and kitchen readiness.",
    guestCount: event?.guestCount ?? 8,
    dateTime: event?.dateTime ?? "Date TBD",
    status: deal.status,
    paymentStatus: deal.paymentStatus,
    payoutStatus: deal.payoutStatus,
  };
});

export function readStoredDeals() {
  if (typeof window === "undefined") {
    return [];
  }

  try {
    const rawDeals = window.localStorage.getItem(STORAGE_KEY);
    return rawDeals ? (JSON.parse(rawDeals) as NegotiationDeal[]) : [];
  } catch {
    return [];
  }
}

export function getNegotiationDeals() {
  return [...readStoredDeals(), ...seedNegotiationDeals];
}

export function getNegotiationDeal(id: string) {
  return getNegotiationDeals().find((deal) => deal.id === id);
}

export function getNegotiationDealForEvent(eventId: string) {
  return getNegotiationDeals().find((deal) => deal.eventId === eventId);
}

export function createDealFromInterest(event: HostEvent, interest: ChefInterest) {
  const existingDeal = getNegotiationDealForEvent(event.id);

  if (existingDeal) {
    return existingDeal;
  }

  const deal: NegotiationDeal = {
    id: `deal_${Date.now()}`,
    eventId: event.id,
    hostId: event.hostId,
    chefId: interest.chefId,
    host: event.host,
    chef: interest.chefName,
    eventTitle: event.title,
    eventDetails: event.description,
    proposedMenu: interest.proposedMenu,
    agreedMenu: interest.proposedMenu,
    agreedPrice: interest.estimatedPrice,
    agreedIngredients: event.availableIngredients,
    chefResponsibilities: interest.chefWillBring,
    hostResponsibilities: interest.hostShouldProvide,
    guestCount: event.guestCount,
    dateTime: event.dateTime,
    status: "PENDING",
    // Mock-only: real host checkout should not run here until Stripe Connect is integrated.
    paymentStatus: "UNPAID",
    payoutStatus: "NOT_APPLICABLE",
  };

  saveStoredDeals([deal, ...readStoredDeals()]);
  window.dispatchEvent(new Event("chefhosts:deals"));

  return deal;
}

export function updateDealStatus(
  dealId: string,
  status: MockDealStatus,
): NegotiationDeal | undefined {
  const deals = getNegotiationDeals();
  const deal = deals.find((item) => item.id === dealId);

  if (!deal) {
    return undefined;
  }

  const nextDeal: NegotiationDeal = {
    ...deal,
    status,
    paymentStatus: getNextPaymentStatus(status),
    payoutStatus: getNextPayoutStatus(status),
  };

  const storedDeals = readStoredDeals();
  const storedDealExists = storedDeals.some((item) => item.id === dealId);
  const nextStoredDeals = storedDealExists
    ? storedDeals.map((item) => (item.id === dealId ? nextDeal : item))
    : [nextDeal, ...storedDeals];

  saveStoredDeals(nextStoredDeals);
  window.dispatchEvent(new Event("chefhosts:deals"));

  return nextDeal;
}

function saveStoredDeals(deals: NegotiationDeal[]) {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(deals));
}

function getNextPaymentStatus(status: MockDealStatus): MockPaymentStatus {
  if (status === "AGREED") {
    // TODO: Host checkout should create/confirm a PaymentIntent instead of setting PENDING.
    // TODO: Platform fee should be attached to the future PaymentIntent/application fee.
    return "PENDING";
  }

  if (status === "COMPLETED") {
    // TODO: Completion should capture/reconcile funds before moving to paid state.
    return "PAID_MOCK";
  }

  if (status === "CANCELLED") {
    // TODO: Refund/cancellation logic should decide full refund, partial refund, or no refund.
    // TODO: Payment dispute handling should prevent unsafe cancellation transitions during active disputes.
    return "CANCELLED";
  }

  return "UNPAID";
}

function getNextPayoutStatus(status: MockDealStatus): MockPayoutStatus {
  if (status === "AGREED") {
    // TODO: Chef payout should stay pending until event completion and Stripe account eligibility are verified.
    return "PENDING_MOCK";
  }

  if (status === "COMPLETED") {
    // TODO: Chef payout should create a transfer/payout to the connected chef account.
    return "COMPLETED_MOCK";
  }

  return "NOT_APPLICABLE";
}

function formatSeedPrice(cents: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(cents / 100);
}
