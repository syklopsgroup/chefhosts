import Link from "next/link";
import { SiteHeader } from "@/components/layout/site-header";
import { EventCard } from "@/components/marketplace/event-card";
import { RoleSwitcher } from "@/components/marketplace/role-switcher";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { getFeaturedMarketplaceEvents } from "@/lib/db-marketplace";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function Home() {
  const [featuredEvents, userCount, chefCount, completedCount] =
    await Promise.all([
      getFeaturedMarketplaceEvents(3),
      prisma.user.count(),
      prisma.chefProfile.count(),
      prisma.event.count({ where: { status: "COMPLETED" } }),
    ]);
  const dashboardStats = [
    { label: "Members", value: userCount },
    { label: "Chefs", value: chefCount },
    { label: "Completed", value: completedCount },
  ];
  const heroEvent = featuredEvents[0];

  return (
    <main className="min-h-screen bg-stone-50">
      <SiteHeader />
      <section className="mx-auto grid max-w-7xl gap-8 px-4 py-10 sm:px-6 lg:grid-cols-[1.05fr_0.95fr] lg:px-8 lg:py-14">
        <div className="flex flex-col justify-center">
          <p className="text-sm font-medium uppercase tracking-[0.18em] text-emerald-700">
            Host · Chef · Invited guest
          </p>
          <h1 className="mt-4 max-w-3xl text-4xl font-semibold tracking-tight text-stone-950 sm:text-5xl">
            Run memorable private dining events from one marketplace.
          </h1>
          <p className="mt-5 max-w-2xl text-base leading-8 text-stone-600 sm:text-lg">
            Every account can host, chefs can add a cooking role, and invited
            guests anonymously rate dishes after the meal. Attendance is tracked
            through invitations instead of account roles.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Button asChild>
              <Link href="/events">Browse events</Link>
            </Button>
            <Button asChild variant="outline">
              <Link href="/events/new">Create a listing</Link>
            </Button>
          </div>
        </div>
        <Card className="bg-white">
          <CardContent className="space-y-5 p-5">
            <div className="rounded-lg bg-gradient-to-br from-emerald-200 via-white to-sky-200 p-5">
              <p className="text-sm font-medium text-stone-700">
                Tonight&apos;s featured table
              </p>
              <h2 className="mt-12 text-2xl font-semibold text-stone-950">
                {heroEvent?.title ?? "ChefHosts private table"}
              </h2>
              <p className="mt-2 text-sm text-stone-700">
                {heroEvent
                  ? `${heroEvent.guestCount} seats · ${heroEvent.cuisine} · ${heroEvent.status}`
                  : "Host events, chef reputation, anonymous ratings"}
              </p>
            </div>
            <div className="grid grid-cols-3 gap-3">
              {dashboardStats.map((stat) => (
                <div
                  key={stat.label}
                  className="rounded-md border border-stone-200 p-3"
                >
                  <p className="text-xl font-semibold text-stone-950">
                    {stat.value}
                  </p>
                  <p className="mt-1 text-xs text-stone-500">{stat.label}</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </section>
      <section className="mx-auto max-w-7xl px-4 pb-12 sm:px-6 lg:px-8">
        <div className="mb-5">
          <h2 className="text-2xl font-semibold tracking-tight text-stone-950">
            Host-first accounts
          </h2>
          <p className="mt-2 max-w-3xl text-sm leading-6 text-stone-600">
            Start as a host by default, add Chef when you want to cook, and
            attend other events through invitations. Reputation follows the role
            you actually played for each event.
          </p>
        </div>
        <RoleSwitcher />
      </section>
      <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
        <div className="mb-5 flex items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-semibold tracking-tight text-stone-950">
              Featured events
            </h2>
            <p className="mt-2 text-sm text-stone-600">
              Database-backed events from the ChefHosts marketplace.
            </p>
          </div>
        </div>
        <div className="grid gap-5 md:grid-cols-3">
          {featuredEvents.map((event) => (
            <EventCard key={event.id} event={event} />
          ))}
        </div>
      </section>
    </main>
  );
}
