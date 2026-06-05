import Link from "next/link";
import type { ReactNode } from "react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import {
  deleteUserAction,
  suspendUserAction,
  unsuspendUserAction,
} from "@/lib/actions/admin";
import { getDbDeals, getMarketplaceEvents } from "@/lib/db-marketplace";
import { prisma } from "@/lib/prisma";

const flaggedContent = [
  {
    id: "flag_placeholder_1",
    type: "Event",
    target: "No active flags",
    status: "Placeholder",
    note: "Moderation queue will live here later.",
  },
  {
    id: "flag_placeholder_2",
    type: "Message",
    target: "No active flags",
    status: "Placeholder",
    note: "No real moderation actions yet.",
  },
];

export async function AdminDashboard({
  currentUserId,
}: {
  currentUserId: string;
}) {
  const [
    users,
    chefProfiles,
    hostProfiles,
    events,
    interests,
    deals,
    invites,
    guests,
    dishRatings,
    chefRatings,
    hostRatings,
  ] = await Promise.all([
    prisma.user.findMany({ include: { roles: true }, orderBy: { createdAt: "desc" } }),
    prisma.chefProfile.findMany({ include: { user: true } }),
    prisma.hostProfile.findMany({ include: { user: true } }),
    getMarketplaceEvents({ includePrivate: true }),
    prisma.eventInterest.findMany({
      include: { chefProfile: true, event: true },
      orderBy: { createdAt: "desc" },
    }),
    getDbDeals(),
    prisma.eventInvite.findMany({ orderBy: { createdAt: "desc" } }),
    prisma.eventGuest.findMany({ orderBy: { createdAt: "desc" } }),
    prisma.guestDishRating.findMany({ include: { dish: true, event: true } }),
    prisma.guestChefRating.findMany({ include: { chefProfile: true, event: true } }),
    prisma.chefHostRating.findMany({ include: { hostProfile: true, event: true } }),
  ]);

  const ratingRows = [
    ...dishRatings.map((rating) => ({
      detail: rating.comment ?? rating.dish.name,
      eventId: rating.eventId ?? "",
      id: rating.id,
      score: `${rating.overall ?? rating.rating}`,
      type: "Guest → dish",
    })),
    ...chefRatings.map((rating) => ({
      detail: rating.comment ?? rating.chefProfile.displayName,
      eventId: rating.eventId ?? "",
      id: rating.id,
      score: `${rating.overallExperience ?? rating.rating}`,
      type: "Guest → chef",
    })),
    ...hostRatings.map((rating) => ({
      detail: rating.comment ?? rating.hostProfile.displayName,
      eventId: rating.eventId ?? "",
      id: rating.id,
      score: `${rating.overallHostingExperience ?? rating.rating}`,
      type: "Chef → host",
    })),
  ];

  return (
    <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <Badge>Admin database console</Badge>
      <h1 className="mt-4 text-3xl font-semibold tracking-tight text-stone-950">
        Admin dashboard
      </h1>
      <p className="mt-3 max-w-2xl text-stone-600">
        Clean tables for the current PostgreSQL marketplace state. Account
        suspension and deletion actions are audited.
      </p>

      <div className="mt-8 grid gap-4 md:grid-cols-5">
        <Metric label="Users" value={users.length} />
        <Metric label="Events" value={events.length} />
        <Metric label="Deals" value={deals.length} />
        <Metric label="Ratings" value={ratingRows.length} />
        <Metric label="Event guests" value={guests.length} />
      </div>

      <div className="mt-8 space-y-6">
        <AdminTable
          columns={["Name", "Email", "City", "Status", "Roles", "Admin actions"]}
          rows={users.map((user) => [
            user.displayName ?? user.name ?? "User",
            user.email ?? "No email",
            [user.city, user.state].filter(Boolean).join(", ") || "—",
            <Badge key={`${user.id}_status`}>{user.status}</Badge>,
            user.roles.map((role) => role.role).join(", ") || "—",
            <UserAdminActions
              currentUserId={currentUserId}
              key={`${user.id}_actions`}
              user={{
                id: user.id,
                isAdmin: user.roles.some((role) => role.role === "ADMIN"),
                status: user.status,
              }}
            />,
          ])}
          title="Users"
        />

        <AdminTable
          columns={["User", "Role", "Email"]}
          rows={users.flatMap((user) =>
            user.roles.map((role) => [
              user.displayName ?? user.name ?? "User",
              role.role,
              user.email ?? "No email",
            ]),
          )}
          title="Roles"
        />

        <AdminTable
          columns={["Chef", "Region", "Specialties", "Profile"]}
          rows={chefProfiles.map((chef) => [
            chef.displayName,
            chef.city,
            chef.cuisines.join(", "),
            <Link
              className="font-medium text-stone-950 hover:text-emerald-700"
              href={`/chefs/${chef.userId}`}
              key={chef.id}
            >
              View chef
            </Link>,
          ])}
          title="Chef profiles"
        />

        <AdminTable
          columns={["Host", "Region", "Profile"]}
          rows={hostProfiles.map((host) => [
            host.displayName,
            host.city,
            <Link
              className="font-medium text-stone-950 hover:text-emerald-700"
              href={`/hosts/${host.userId}`}
              key={host.id}
            >
              View host
            </Link>,
          ])}
          title="Host profiles"
        />

        <AdminTable
          columns={["Event", "Host", "Chef", "Visibility", "Status", "Guests"]}
          rows={events.map((event) => [
            <Link
              className="font-medium text-stone-950 hover:text-emerald-700"
              href={`/events/${event.id}`}
              key={event.id}
            >
              {event.title}
            </Link>,
            event.host,
            event.chef,
            <Badge key={`${event.id}_visibility`}>
              {getVisibilityLabel(event.visibility)}
            </Badge>,
            <Badge key={`${event.id}_status`}>{event.status}</Badge>,
            `${event.guestCount}`,
          ])}
          title="Events"
        />

        <AdminTable
          columns={["Event", "Chef", "Status", "Note"]}
          rows={interests.map((interest) => [
            <Link
              className="font-medium text-stone-950 hover:text-emerald-700"
              href={`/events/${interest.eventId}`}
              key={interest.id}
            >
              {interest.event.title}
            </Link>,
            interest.chefProfile.displayName,
            <Badge key={`${interest.id}_status`}>{interest.status}</Badge>,
            interest.note ?? "—",
          ])}
          title="Interests"
        />

        <AdminTable
          columns={["Deal", "Host", "Chef", "Status", "Payment", "Payout"]}
          rows={deals.map((deal) => [
            <Link
              className="font-medium text-stone-950 hover:text-emerald-700"
              href={`/deals/${deal.id}`}
              key={deal.id}
            >
              {deal.eventTitle}
            </Link>,
            deal.host,
            deal.chef,
            <Badge key={`${deal.id}_status`}>{deal.status}</Badge>,
            <Badge key={`${deal.id}_payment`}>{deal.paymentStatus}</Badge>,
            <Badge key={`${deal.id}_payout`}>{deal.payoutStatus}</Badge>,
          ])}
          title="Deals"
        />

        <AdminTable
          columns={["Event", "Email", "Status", "Token"]}
          rows={invites.map((invite) => [
            invite.eventId,
            invite.email ?? "Manual share",
            <Badge key={`${invite.id}_status`}>{invite.status}</Badge>,
            invite.inviteToken,
          ])}
          title="Invites"
        />

        <AdminTable
          columns={["Event", "Name", "Email", "Attendance", "Rated"]}
          empty="No event guest records yet."
          rows={guests.map((guest) => [
            guest.eventId,
            guest.guestName ?? "Guest",
            guest.guestEmail ?? "—",
            <Badge key={`${guest.id}_attendance`}>
              {guest.attendanceStatus}
            </Badge>,
            guest.hasRated ? "Yes" : "No",
          ])}
          title="EventGuest attendance records"
        />

        <AdminTable
          columns={["Type", "Event", "Score", "Detail"]}
          empty="No ratings submitted yet."
          rows={ratingRows.map((rating) => [
            rating.type,
            rating.eventId,
            rating.score,
            rating.detail,
          ])}
          title="Ratings and comments"
        />

        <AdminTable
          columns={["Type", "Target", "Status", "Note"]}
          rows={flaggedContent.map((item) => [
            item.type,
            item.target,
            item.status,
            item.note,
          ])}
          title="Flagged content placeholder"
        />
      </div>
    </section>
  );
}

function getVisibilityLabel(visibility: string) {
  if (visibility === "MEMBERS_ONLY") {
    return "Members only";
  }

  if (visibility === "PRIVATE_INVITE_ONLY") {
    return "Private";
  }

  return "Public";
}

type Cell = string | number | ReactNode;

function UserAdminActions({
  currentUserId,
  user,
}: {
  currentUserId: string;
  user: {
    id: string;
    isAdmin: boolean;
    status: string;
  };
}) {
  if (user.id === currentUserId) {
    return <span className="text-stone-500">Current admin</span>;
  }

  if (user.status === "DELETED") {
    return <span className="text-stone-500">Deleted</span>;
  }

  return (
    <div className="space-y-3">
      {user.status === "SUSPENDED" ? (
        <form action={unsuspendUserAction}>
          <input name="userId" type="hidden" value={user.id} />
          <button className="font-medium text-emerald-700" type="submit">
            Unsuspend
          </button>
        </form>
      ) : user.isAdmin ? (
        <span className="block text-xs text-stone-500">Admin role</span>
      ) : (
        <form action={suspendUserAction} className="space-y-2">
          <input name="userId" type="hidden" value={user.id} />
          <input
            className="h-8 w-full rounded-md border border-stone-300 px-2 text-xs"
            name="reason"
            placeholder="Reason optional"
          />
          <button className="font-medium text-rose-700" type="submit">
            Suspend
          </button>
        </form>
      )}
      <form action={deleteUserAction}>
        <input name="userId" type="hidden" value={user.id} />
        <button className="font-medium text-rose-700" type="submit">
          Delete account
        </button>
      </form>
    </div>
  );
}

function AdminTable({
  columns,
  empty = "No rows.",
  rows,
  title,
}: {
  columns: string[];
  empty?: string;
  rows: Cell[][];
  title: string;
}) {
  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between gap-4">
          <h2 className="text-xl font-semibold text-stone-950">{title}</h2>
          <Badge>{rows.length} rows</Badge>
        </div>
      </CardHeader>
      <CardContent>
        <div className="hidden overflow-x-auto md:block">
          <table className="w-full table-auto border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-stone-200 text-stone-500">
                {columns.map((column) => (
                  <th key={column} className="px-3 py-2 font-medium">
                    {column}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row, index) => (
                <tr key={`${title}_${index}`} className="border-b border-stone-100">
                  {row.map((cell, cellIndex) => (
                    <td
                      key={`${title}_${index}_${cellIndex}`}
                      className="max-w-xs break-words px-3 py-3 align-top text-stone-700"
                    >
                      {cell}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="space-y-3 md:hidden">
          {rows.map((row, index) => (
            <div
              key={`${title}_mobile_${index}`}
              className="rounded-md border border-stone-200 p-4"
            >
              {row.map((cell, cellIndex) => (
                <div
                  key={`${title}_mobile_${index}_${cellIndex}`}
                  className="grid gap-1 py-2 text-sm first:pt-0 last:pb-0"
                >
                  <span className="text-xs font-medium uppercase tracking-wide text-stone-500">
                    {columns[cellIndex]}
                  </span>
                  <span className="break-words text-stone-800">{cell}</span>
                </div>
              ))}
            </div>
          ))}
        </div>
        {rows.length === 0 ? (
          <p className="mt-4 text-sm text-stone-600">{empty}</p>
        ) : null}
      </CardContent>
    </Card>
  );
}

function Metric({ label, value }: { label: string; value: number }) {
  return (
    <Card>
      <CardContent className="pt-5">
        <p className="text-3xl font-semibold text-stone-950">{value}</p>
        <p className="mt-2 text-sm text-stone-600">{label}</p>
      </CardContent>
    </Card>
  );
}
