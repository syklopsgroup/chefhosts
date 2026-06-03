import { getHostEvent } from "@/lib/host-events";
import {
  canSubmitInterest,
  getMarketplaceActor,
  type PermissionUser,
} from "@/lib/permissions";

export type ChefInterestFormValues = {
  proposedMenu: string;
  estimatedPrice: string;
  notesToHost: string;
  chefWillBring: string;
  hostShouldProvide: string;
};

export type ChefInterest = ChefInterestFormValues & {
  id: string;
  eventId: string;
  chefId: string;
  chefUserId?: string;
  chefName: string;
  status: "PENDING" | "ACCEPTED" | "REJECTED" | "WITHDRAWN";
  createdAt: string;
};

const STORAGE_KEY = "chefhosts.chefInterests";

export function readChefInterests() {
  if (typeof window === "undefined") {
    return [];
  }

  try {
    const rawInterests = window.localStorage.getItem(STORAGE_KEY);
    return rawInterests ? (JSON.parse(rawInterests) as ChefInterest[]) : [];
  } catch {
    return [];
  }
}

export function getChefInterestsForEvent(eventId: string) {
  return readChefInterests().filter((interest) => interest.eventId === eventId);
}

export function getChefInterestForEvent(eventId: string, chefId: string) {
  return readChefInterests().find(
    (interest) => interest.eventId === eventId && interest.chefId === chefId,
  );
}

export function createChefInterest(
  eventId: string,
  values: ChefInterestFormValues,
  user?: PermissionUser | null,
) {
  const event = getHostEvent(eventId);

  if (!canSubmitInterest(user, event)) {
    throw new Error("Chef interest is not allowed for this event.");
  }

  const actor = getMarketplaceActor(user);
  const chefId = actor.chefIds[0] ?? user?.id ?? "chef_leo";
  const interest: ChefInterest = {
    ...values,
    id: `interest_${Date.now()}`,
    eventId,
    chefId,
    chefUserId: user?.id,
    chefName: actor.displayName ?? "Leo Ramirez",
    status: "PENDING",
    createdAt: new Date().toISOString(),
  };

  const otherInterests = readChefInterests().filter(
    (item) => !(item.eventId === eventId && item.chefId === interest.chefId),
  );

  window.localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify([interest, ...otherInterests]),
  );
  window.dispatchEvent(new Event("chefhosts:chef-interests"));

  return interest;
}

export function updateChefInterestStatus(
  interestId: string,
  status: ChefInterest["status"],
) {
  const interests = readChefInterests();
  const nextInterests = interests.map((interest) =>
    interest.id === interestId ? { ...interest, status } : interest,
  );
  const updatedInterest = nextInterests.find(
    (interest) => interest.id === interestId,
  );

  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(nextInterests));
  window.dispatchEvent(new Event("chefhosts:chef-interests"));

  return updatedInterest;
}
