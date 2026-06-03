"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { LoadingState } from "@/components/ui/loading-state";
import { readChefHostRatings } from "@/lib/chef-host-ratings";
import { getAllEventGuests } from "@/lib/event-invites";
import { readGuestRatings } from "@/lib/guest-ratings";
import { getHostEvents, type HostEvent } from "@/lib/host-events";
import { getNegotiationDeals, type NegotiationDeal } from "@/lib/mock-deals";
import { chefs } from "@/lib/mock-data";

const mockUsers = [
  {
    id: "user_maya",
    name: "Maya Chen",
    email: "maya@chefhosts.test",
    roles: ["HOST"],
    city: "Brooklyn, NY",
  },
  {
    id: "user_leo",
    name: "Leo Ramirez",
    email: "leo@chefhosts.test",
    roles: ["HOST", "CHEF"],
    city: "Brooklyn, NY",
  },
  {
    id: "user_sam",
    name: "Sam Rivera",
    email: "sam@chefhosts.test",
    roles: ["HOST"],
    city: "Los Angeles, CA",
  },
  {
    id: "user_admin",
    name: "Admin User",
    email: "admin@chefhosts.test",
    roles: ["ADMIN"],
    city: "Remote",
  },
];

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

export function AdminDashboard() {
  const [events, setEvents] = useState<HostEvent[]>([]);
  const [deals, setDeals] = useState<NegotiationDeal[]>([]);
  const [guestRatings, setGuestRatings] = useState<
    ReturnType<typeof readGuestRatings>
  >([]);
  const [hostRatings, setHostRatings] = useState<
    ReturnType<typeof readChefHostRatings>
  >([]);
  const [eventGuests, setEventGuests] = useState<
    ReturnType<typeof getAllEventGuests>
  >([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const refreshAdminData = () => {
      setEvents(getHostEvents());
      setDeals(getNegotiationDeals());
      setGuestRatings(readGuestRatings());
      setHostRatings(readChefHostRatings());
      setEventGuests(getAllEventGuests());
      setIsLoading(false);
    };

    refreshAdminData();
    window.addEventListener("chefhosts:host-events", refreshAdminData);
    window.addEventListener("chefhosts:deals", refreshAdminData);
    window.addEventListener("chefhosts:guest-ratings", refreshAdminData);
    window.addEventListener("chefhosts:chef-host-ratings", refreshAdminData);
    window.addEventListener("chefhosts:event-invites", refreshAdminData);

    return () => {
      window.removeEventListener("chefhosts:host-events", refreshAdminData);
      window.removeEventListener("chefhosts:deals", refreshAdminData);
      window.removeEventListener("chefhosts:guest-ratings", refreshAdminData);
      window.removeEventListener("chefhosts:chef-host-ratings", refreshAdminData);
      window.removeEventListener("chefhosts:event-invites", refreshAdminData);
    };
  }, []);

  const hostProfiles = useMemo(() => {
    const hosts = new Map<string, HostEvent>();

    for (const event of events) {
      hosts.set(event.hostId, event);
    }

    return Array.from(hosts.values());
  }, [events]);

  const roleRows = mockUsers.flatMap((user) =>
    user.roles.map((role) => ({
      id: `${user.id}_${role}`,
      user: user.name,
      role,
      email: user.email,
    })),
  );

  const ratingRows = [
    ...guestRatings.map((rating) => ({
      id: rating.id,
      type: "Guest → dishes/chef",
      eventId: rating.eventId,
      score: rating.chefRating.overallExperience.toFixed(1),
      detail: `${rating.dishRatings.length} dish ratings`,
    })),
    ...hostRatings.map((rating) => ({
      id: rating.id,
      type: "Chef → host",
      eventId: rating.eventId,
      score: rating.overallHostingExperience.toFixed(1),
      detail: rating.hostName,
    })),
  ];

  return (
    <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <Badge>Admin mock console</Badge>
      <h1 className="mt-4 text-3xl font-semibold tracking-tight text-stone-950">
        Admin dashboard
      </h1>
      <p className="mt-3 max-w-2xl text-stone-600">
        Clean read-only tables for the current mock marketplace state. No real
        moderation, payments, or admin actions are wired yet.
      </p>

      {isLoading ? (
        <LoadingState className="mt-8" label="Loading admin tables" />
      ) : null}

      <div className="mt-8 grid gap-4 md:grid-cols-5">
        <Metric label="Users" value={mockUsers.length} />
        <Metric label="Events" value={events.length} />
        <Metric label="Deals" value={deals.length} />
        <Metric label="Ratings" value={ratingRows.length} />
        <Metric label="Event guests" value={eventGuests.length} />
      </div>

      <div className="mt-8 space-y-6">
        <AdminTable
          columns={["Name", "Email", "City", "Roles"]}
          rows={mockUsers.map((user) => [
            user.name,
            user.email,
            user.city,
            user.roles.join(", "),
          ])}
          title="Users"
        />

        <AdminTable
          columns={["User", "Role", "Email"]}
          rows={roleRows.map((row) => [row.user, row.role, row.email])}
          title="Roles"
        />

        <AdminTable
          columns={["Chef", "Region", "Specialties", "Rating", "Completed"]}
          rows={chefs.map((chef) => [
            <Link
              className="font-medium text-stone-950 hover:text-emerald-700"
              href={`/chefs/${chef.id}`}
              key={chef.id}
            >
              {chef.name}
            </Link>,
            chef.city,
            chef.cuisines.join(", "),
            chef.rating.toFixed(1),
            `${chef.completedEvents}`,
          ])}
          title="Chef profiles"
        />

        <AdminTable
          columns={["Host", "Region", "Events", "Profile"]}
          rows={hostProfiles.map((event) => [
            event.host,
            event.region,
            `${events.filter((item) => item.hostId === event.hostId).length}`,
            <Link
              className="font-medium text-stone-950 hover:text-emerald-700"
              href={`/hosts/${event.hostId}`}
              key={event.hostId}
            >
              View host
            </Link>,
          ])}
          title="Host profiles"
        />

        <AdminTable
          columns={["Event", "Host", "Chef", "Status", "Guests"]}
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
            <Badge key={`${event.id}_status`}>{event.status}</Badge>,
            `${event.guestCount}`,
          ])}
          title="Events"
        />

        <AdminTable
          columns={["Event", "Name", "Email", "Attendance", "Rated"]}
          empty="No event guest records yet."
          rows={eventGuests.map((guest) => [
            <Link
              className="font-medium text-stone-950 hover:text-emerald-700"
              href={`/events/${guest.eventId}`}
              key={guest.id}
            >
              {guest.eventId}
            </Link>,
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
          columns={["Type", "Event", "Score", "Detail"]}
          empty="No ratings submitted yet."
          rows={ratingRows.map((rating) => [
            rating.type,
            <Link
              className="font-medium text-stone-950 hover:text-emerald-700"
              href={`/events/${rating.eventId}`}
              key={rating.id}
            >
              {rating.eventId}
            </Link>,
            rating.score,
            rating.detail,
          ])}
          title="Ratings"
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

type Cell = string | number | React.ReactNode;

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
