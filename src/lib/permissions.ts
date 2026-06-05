export type RoleName = "HOST" | "CHEF" | "ADMIN";

export type PermissionUser = {
  id?: string;
  email?: string | null;
  name?: string | null;
  roles?: RoleName[];
};

export type PermissionEvent = {
  id?: string;
  ownerId?: string | null;
  hostId?: string | null;
  hostUserId?: string | null;
  chefId?: string | null;
  chefUserId?: string | null;
  visibility?: "PUBLIC" | "MEMBERS_ONLY" | "PRIVATE_INVITE_ONLY" | null;
  shareToken?: string | null;
  status?: string | null;
  createdByRole?: RoleName | null;
  eventType?: "HOST_EVENT" | "CHEF_CREATED_EVENT" | null;
  acceptingChefInterests?: boolean | null;
};

export type PermissionInterest = {
  chefId?: string | null;
  chefUserId?: string | null;
};

export type PermissionDeal = {
  hostId?: string | null;
  hostUserId?: string | null;
  chefId?: string | null;
  chefUserId?: string | null;
};

export type MarketplaceActor = {
  userId?: string;
  hostIds: string[];
  chefIds: string[];
  displayName?: string;
};

const userMarketplaceIds: Record<
  string,
  Omit<MarketplaceActor, "userId">
> = {
  "admin@chefhosts.test": {
    hostIds: ["host_current", "host_maya", "host_priya", "host_sam"],
    chefIds: ["chef_leo", "chef_nico", "chef_noor"],
    displayName: "Admin User",
  },
  "host@chefhosts.test": {
    hostIds: ["host_current", "host_maya"],
    chefIds: [],
    displayName: "Maya Chen",
  },
  "chef@chefhosts.test": {
    hostIds: ["host_current"],
    chefIds: ["chef_leo"],
    displayName: "Leo Ramirez",
  },
  "guest@chefhosts.test": {
    hostIds: ["host_current"],
    chefIds: [],
    displayName: "Guest Diner",
  },
};

export function getMarketplaceActor(user?: PermissionUser | null): MarketplaceActor {
  const mapped = user?.email ? userMarketplaceIds[user.email] : undefined;

  return {
    userId: user?.id,
    hostIds: mapped?.hostIds ?? [],
    chefIds: mapped?.chefIds ?? [],
    displayName: mapped?.displayName ?? user?.name ?? undefined,
  };
}

export function hasRole(user: PermissionUser | null | undefined, role: RoleName) {
  return Boolean(user?.roles?.includes(role));
}

export function isAdmin(user?: PermissionUser | null) {
  return hasRole(user, "ADMIN");
}

export function canCreateEvent(user?: PermissionUser | null) {
  return canCreateHostEvent(user);
}

export function canCreateHostEvent(user?: PermissionUser | null) {
  return Boolean(user);
}

export function canApplyAsChef(
  user: PermissionUser | null | undefined,
  event: PermissionEvent | null | undefined,
) {
  return canSubmitInterest(user, event);
}

export function canEditEvent(
  user: PermissionUser | null | undefined,
  event: PermissionEvent | null | undefined,
) {
  if (!user || !event) {
    return false;
  }

  if (isAdmin(user)) {
    return true;
  }

  return (
    (event.ownerId && event.ownerId === user.id) ||
    (hasRole(user, "HOST") && ownsEventAsHost(user, event)) ||
    (event.eventType === "CHEF_CREATED_EVENT" &&
      hasRole(user, "CHEF") &&
      ownsEventAsChef(user, event))
  );
}

export function canCloseEvent(
  user: PermissionUser | null | undefined,
  event: PermissionEvent | null | undefined,
) {
  return canEditEvent(user, event);
}

export function canViewEventInterests(
  user: PermissionUser | null | undefined,
  event: PermissionEvent | null | undefined,
  interest?: PermissionInterest | null,
) {
  if (!user || !event) {
    return false;
  }

  if (isAdmin(user) || ownsEvent(user, event)) {
    return true;
  }

  return Boolean(interest && ownsInterestAsChef(user, interest));
}

export function canManageEventInterest(
  user: PermissionUser | null | undefined,
  event: PermissionEvent | null | undefined,
) {
  return canEditEvent(user, event);
}

export function canSubmitInterest(
  user: PermissionUser | null | undefined,
  event: PermissionEvent | null | undefined,
) {
  if (!user || !event || !hasRole(user, "CHEF")) {
    return false;
  }

  if (event.status !== "OPEN") {
    return false;
  }

  if (event.visibility === "PRIVATE_INVITE_ONLY") {
    return false;
  }

  if (
    event.eventType !== "HOST_EVENT" ||
    event.acceptingChefInterests !== true ||
    event.createdByRole === "CHEF"
  ) {
    return false;
  }

  return !ownsEvent(user, event);
}

export function canViewEvent({
  hasInviteAccess,
  shareToken,
  event,
  user,
}: {
  hasInviteAccess?: boolean;
  shareToken?: string | null;
  event: PermissionEvent | null | undefined;
  user?: PermissionUser | null;
}) {
  if (!event) {
    return false;
  }

  if (event.visibility === "PUBLIC" || !event.visibility) {
    return true;
  }

  if (event.visibility === "MEMBERS_ONLY") {
    return Boolean(user?.id);
  }

  if (isAdmin(user) || (user && ownsEvent(user, event))) {
    return true;
  }

  if (hasInviteAccess) {
    return true;
  }

  return Boolean(
    shareToken &&
      event.shareToken &&
      shareToken === event.shareToken,
  );
}

export function requiresEventLogin(
  event: PermissionEvent | null | undefined,
) {
  return event?.visibility === "MEMBERS_ONLY";
}

export function canAttendEvent({
  attendanceStatus,
  event,
  inviteToken,
  ratingToken,
}: {
  attendanceStatus?: string | null;
  event?: PermissionEvent | null;
  inviteToken?: string | null;
  ratingToken?: string | null;
}) {
  return Boolean(
    event &&
      (inviteToken ||
        ratingToken ||
        attendanceStatus === "ACCEPTED" ||
        attendanceStatus === "ATTENDED"),
  );
}

export function canSubmitRating({
  attendanceStatus,
  event,
  hasRated,
  inviteToken,
  ratingToken,
}: {
  attendanceStatus?: string | null;
  event?: PermissionEvent | null;
  hasRated?: boolean;
  inviteToken?: string | null;
  ratingToken?: string | null;
}) {
  return (
    !hasRated &&
    canAttendEvent({ attendanceStatus, event, inviteToken, ratingToken })
  );
}

export function canViewNegotiation(
  user: PermissionUser | null | undefined,
  deal: PermissionDeal | null | undefined,
) {
  if (!user || !deal) {
    return false;
  }

  return isAdmin(user) || ownsDealAsHost(user, deal) || ownsDealAsChef(user, deal);
}

export function canViewAnonymousRatings(
  user: PermissionUser | null | undefined,
  event: PermissionEvent | null | undefined,
  deal?: PermissionDeal | null,
) {
  if (!user || !event) {
    return false;
  }

  return (
    isAdmin(user) ||
    ownsEventAsHost(user, event) ||
    ownsEventAsChef(user, event) ||
    Boolean(deal && ownsDealAsChef(user, deal))
  );
}

export function canSendGuestInvites(
  user: PermissionUser | null | undefined,
  event: PermissionEvent | null | undefined,
) {
  return canEditEvent(user, event);
}

export function canSeeGuestInviteList(
  user: PermissionUser | null | undefined,
  event: PermissionEvent | null | undefined,
) {
  return canEditEvent(user, event);
}

export function canManageEventDishes(
  user: PermissionUser | null | undefined,
  deal: PermissionDeal | null | undefined,
) {
  if (!user || !deal) {
    return false;
  }

  return isAdmin(user) || ownsDealAsChef(user, deal);
}

export function canManageUsers(user?: PermissionUser | null) {
  return isAdmin(user);
}

export function getPublicProfileVisibility() {
  return {
    showHostReputationSeparately: true,
    showChefReputationSeparately: true,
    showPrivateNegotiationsPublicly: false,
  };
}

function ownsEventAsHost(user: PermissionUser, event: PermissionEvent) {
  const actor = getMarketplaceActor(user);
  return Boolean(
    (event.hostUserId && event.hostUserId === user.id) ||
      (event.hostId && actor.hostIds.includes(event.hostId)),
  );
}

function ownsEventAsChef(user: PermissionUser, event: PermissionEvent) {
  const actor = getMarketplaceActor(user);
  return Boolean(
    (event.chefUserId && event.chefUserId === user.id) ||
      (event.chefId && actor.chefIds.includes(event.chefId)),
  );
}

function ownsEvent(user: PermissionUser, event: PermissionEvent) {
  return Boolean(
    (event.ownerId && event.ownerId === user.id) ||
      ownsEventAsHost(user, event) ||
      ownsEventAsChef(user, event),
  );
}

function ownsInterestAsChef(user: PermissionUser, interest: PermissionInterest) {
  const actor = getMarketplaceActor(user);
  return Boolean(
    (interest.chefUserId && interest.chefUserId === user.id) ||
      (interest.chefId && actor.chefIds.includes(interest.chefId)),
  );
}

function ownsDealAsHost(user: PermissionUser, deal: PermissionDeal) {
  const actor = getMarketplaceActor(user);
  return Boolean(
    (deal.hostUserId && deal.hostUserId === user.id) ||
      (deal.hostId && actor.hostIds.includes(deal.hostId)),
  );
}

function ownsDealAsChef(user: PermissionUser, deal: PermissionDeal) {
  const actor = getMarketplaceActor(user);
  return Boolean(
    (deal.chefUserId && deal.chefUserId === user.id) ||
      (deal.chefId && actor.chefIds.includes(deal.chefId)),
  );
}
