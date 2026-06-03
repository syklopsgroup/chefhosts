import type { HostEvent } from "@/lib/host-events";
import {
  canSendGuestInvites,
  getMarketplaceActor,
  type PermissionUser,
} from "@/lib/permissions";

export type EventInviteStatus = "SENT" | "ACCEPTED" | "DECLINED" | "EXPIRED";
export type AttendanceStatus =
  | "INVITED"
  | "ACCEPTED"
  | "DECLINED"
  | "ATTENDED"
  | "NO_SHOW";

export type EventInvite = {
  id: string;
  eventId: string;
  invitedByUserId?: string;
  inviteToken: string;
  email?: string;
  status: EventInviteStatus;
  createdAt: string;
  acceptedAt?: string;
  declinedAt?: string;
  mockEmailQueued?: boolean;
};

export type EventGuest = {
  id: string;
  eventId: string;
  userId?: string;
  guestName?: string;
  guestEmail?: string;
  inviteId?: string;
  attendanceStatus: AttendanceStatus;
  hasRated: boolean;
  createdAt: string;
  updatedAt: string;
};

const INVITES_KEY = "chefhosts.eventInvites";
const ATTENDANCE_KEY = "chefhosts.eventGuests";

export function getEventInvites(eventId: string) {
  return readInvites().filter((invite) => invite.eventId === eventId);
}

export function getEventGuests(eventId: string) {
  return readGuests().filter((guest) => guest.eventId === eventId);
}

export function getAllEventGuests() {
  return readGuests();
}

export function getInviteByToken(token: string) {
  return readInvites().find((invite) => invite.inviteToken === token);
}

export function createEventInvite({
  email,
  event,
  user,
}: {
  email?: string;
  event: HostEvent;
  user?: PermissionUser | null;
}) {
  if (!canSendGuestInvites(user, event)) {
    throw new Error("Only the event owner can generate guest invites.");
  }

  const invite: EventInvite = {
    id: `invite_${Date.now()}`,
    eventId: event.id,
    invitedByUserId: user?.id,
    inviteToken: createInviteToken(event.id),
    email: email?.trim() || undefined,
    status: "SENT",
    createdAt: new Date().toISOString(),
    mockEmailQueued: Boolean(email?.trim()),
  };

  const guest: EventGuest = {
    id: `guest_${Date.now()}`,
    eventId: event.id,
    guestEmail: invite.email,
    inviteId: invite.id,
    attendanceStatus: "INVITED",
    createdAt: invite.createdAt,
    hasRated: false,
    updatedAt: invite.createdAt,
  };

  writeInvites([invite, ...readInvites()]);
  writeGuests([guest, ...readGuests()]);
  emitInviteChange();

  return invite;
}

export function acceptEventInvite({
  guestEmail,
  guestName,
  token,
  user,
}: {
  guestEmail?: string;
  guestName?: string;
  token: string;
  user?: PermissionUser | null;
}) {
  const invite = getInviteByToken(token);

  if (!invite) {
    return undefined;
  }

  const acceptedAt = new Date().toISOString();
  const nextInvite: EventInvite = {
    ...invite,
    status: "ACCEPTED",
    acceptedAt,
    declinedAt: undefined,
  };
  const actor = getMarketplaceActor(user);
  const nextGuest: EventGuest = {
    id: `guest_${Date.now()}`,
    eventId: invite.eventId,
    userId: user?.id,
    guestName: guestName?.trim() || actor.displayName,
    guestEmail: guestEmail?.trim() || user?.email || invite.email,
    inviteId: invite.id,
    attendanceStatus: "ACCEPTED",
    createdAt: acceptedAt,
    hasRated: false,
    updatedAt: acceptedAt,
  };

  upsertInvite(nextInvite);
  upsertGuest(nextGuest);
  emitInviteChange();

  return { invite: nextInvite, guest: nextGuest };
}

export function declineEventInvite({
  guestEmail,
  guestName,
  token,
  user,
}: {
  guestEmail?: string;
  guestName?: string;
  token: string;
  user?: PermissionUser | null;
}) {
  const invite = getInviteByToken(token);

  if (!invite) {
    return undefined;
  }

  const declinedAt = new Date().toISOString();
  const nextInvite: EventInvite = {
    ...invite,
    status: "DECLINED",
    acceptedAt: undefined,
    declinedAt,
  };
  const actor = getMarketplaceActor(user);
  const nextGuest: EventGuest = {
    id: `guest_${Date.now()}`,
    eventId: invite.eventId,
    userId: user?.id,
    guestName: guestName?.trim() || actor.displayName,
    guestEmail: guestEmail?.trim() || user?.email || invite.email,
    inviteId: invite.id,
    attendanceStatus: "DECLINED",
    createdAt: declinedAt,
    hasRated: false,
    updatedAt: declinedAt,
  };

  upsertInvite(nextInvite);
  upsertGuest(nextGuest);
  emitInviteChange();

  return { invite: nextInvite, guest: nextGuest };
}

export function markGuestAttended(guestId: string) {
  const guests = readGuests();
  const nextGuests: EventGuest[] = guests.map((guest) =>
    guest.id === guestId
      ? {
          ...guest,
          attendanceStatus: "ATTENDED" as const,
          updatedAt: new Date().toISOString(),
        }
      : guest,
  );

  writeGuests(nextGuests);
  emitInviteChange();

  return nextGuests.find((guest) => guest.id === guestId);
}

export function markInviteRated(token: string) {
  const invite = getInviteByToken(token);

  if (!invite) {
    return undefined;
  }

  const guests = readGuests();
  const nextGuests = guests.map((guest) =>
    guest.inviteId === invite.id
      ? { ...guest, hasRated: true, updatedAt: new Date().toISOString() }
      : guest,
  );

  writeGuests(nextGuests);
  emitInviteChange();

  return nextGuests.find((guest) => guest.inviteId === invite.id);
}

function readInvites() {
  if (typeof window === "undefined") {
    return [];
  }

  try {
    const rawInvites = window.localStorage.getItem(INVITES_KEY);
    return rawInvites ? (JSON.parse(rawInvites) as EventInvite[]) : [];
  } catch {
    return [];
  }
}

function readGuests() {
  if (typeof window === "undefined") {
    return [];
  }

  try {
    const rawGuests = window.localStorage.getItem(ATTENDANCE_KEY);
    return rawGuests
      ? (JSON.parse(rawGuests) as EventGuest[]).map(normalizeGuest)
      : [];
  } catch {
    return [];
  }
}

function upsertInvite(invite: EventInvite) {
  writeInvites(
    readInvites().map((item) => (item.id === invite.id ? invite : item)),
  );
}

function upsertGuest(guest: EventGuest) {
  const guests = readGuests();
  const matchingInvite = guest.inviteId
    ? guests.find((item) => item.inviteId === guest.inviteId)
    : undefined;
  const matchingUser = guest.userId
    ? guests.find(
        (item) => item.eventId === guest.eventId && item.userId === guest.userId,
      )
    : undefined;
  const existingId = matchingUser?.id ?? matchingInvite?.id;
  const nextGuest = existingId ? { ...guest, id: existingId } : guest;

  writeGuests(
    existingId
      ? guests.map((item) => (item.id === existingId ? nextGuest : item))
      : [nextGuest, ...guests],
  );
}

function writeInvites(invites: EventInvite[]) {
  window.localStorage.setItem(INVITES_KEY, JSON.stringify(invites));
}

function writeGuests(guests: EventGuest[]) {
  window.localStorage.setItem(ATTENDANCE_KEY, JSON.stringify(guests));
}

function normalizeGuest(guest: EventGuest) {
  return {
    ...guest,
    hasRated: guest.hasRated ?? false,
    updatedAt: guest.updatedAt ?? guest.createdAt,
  };
}

function createInviteToken(eventId: string) {
  const suffix =
    typeof crypto !== "undefined" && "randomUUID" in crypto
      ? crypto.randomUUID()
      : `${Date.now()}_${Math.random().toString(36).slice(2)}`;

  return `${eventId}_${suffix}`.replace(/[^a-zA-Z0-9_-]/g, "");
}

function emitInviteChange() {
  window.dispatchEvent(new Event("chefhosts:event-invites"));
}
