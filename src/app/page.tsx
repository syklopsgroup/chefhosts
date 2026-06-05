import Link from "next/link";
import Image from "next/image";
import { SiteHeader } from "@/components/layout/site-header";
import { ProcessSection } from "@/components/marketing/process-section";
import { EventCard } from "@/components/marketplace/event-card";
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
      <section className="bg-stone-950 text-stone-50">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 sm:px-6 lg:grid-cols-[1.05fr_0.95fr] lg:px-8 lg:py-16">
          <div className="flex flex-col justify-center">
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-amber-200 sm:text-sm">
              Host · Chef · Invited guest
            </p>
            <h1 className="mt-4 max-w-4xl text-4xl font-semibold leading-[1.02] tracking-tight text-stone-50 sm:text-5xl lg:text-6xl">
              Private dining, beautifully coordinated.
            </h1>
            <p className="mt-5 max-w-2xl text-base leading-7 text-stone-200 sm:text-lg sm:leading-8">
              ChefHosts brings hosts, chefs, and invited guests into one
              polished workflow: create intimate tables, match with culinary
              talent, send invitations, and collect dish-level feedback after
              the final course.
            </p>
            <div className="mt-7 grid max-w-sm grid-cols-1 gap-3 sm:flex sm:max-w-none">
              <Button asChild className="sm:min-w-36">
                <Link href="/events">Browse events</Link>
              </Button>
              <Button asChild className="sm:min-w-36" variant="outline">
                <Link href="/events/new">Create a listing</Link>
              </Button>
            </div>
            <div className="mt-8 grid grid-cols-3 gap-2.5 sm:max-w-2xl sm:gap-3">
              {[
                ["Plan", "Host publishes a private table"],
                ["Match", "Chefs propose menus"],
                ["Remember", "Guests rate dishes"],
              ].map(([step, copy]) => (
                <div
                  key={step}
                  className="rounded-xl border border-stone-800 bg-stone-900/45 p-3 sm:p-4"
                >
                  <p className="font-serif text-lg text-amber-100 sm:text-xl">{step}</p>
                  <p className="mt-1.5 text-[0.7rem] leading-4 text-stone-300 sm:text-xs sm:leading-5">
                    {copy}
                  </p>
                </div>
              ))}
            </div>
          </div>
          <div className="relative">
            <Card className="relative overflow-hidden border-stone-800 bg-stone-900/80 text-stone-50 shadow-[0_20px_55px_rgba(0,0,0,0.28)]">
              <CardContent className="space-y-4 p-4 sm:p-5">
                <div className="relative min-h-64 overflow-hidden rounded-xl border border-stone-800 bg-stone-950 p-4">
                  {heroEvent ? (
                    <Image
                      alt={`${heroEvent.title} private dining table`}
                      className="object-cover"
                      fill
                      priority
                      sizes="(min-width: 1024px) 45vw, 100vw"
                      src={heroEvent.imageUrl}
                    />
                  ) : (
                    <Image
                      alt="ChefHosts private dining table"
                      className="object-cover"
                      fill
                      priority
                      sizes="(min-width: 1024px) 45vw, 100vw"
                      src="/images/events/private-table.png"
                    />
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-stone-950 via-stone-950/35 to-stone-950/10" />
                  <div className="relative flex min-h-56 flex-col justify-between">
                    <p className="text-xs font-bold uppercase tracking-[0.16em] text-amber-100">
                      Tonight&apos;s featured table
                    </p>
                    <div className="max-w-md">
                      <h2 className="font-serif text-2xl font-semibold leading-tight text-stone-50 sm:text-3xl">
                        {heroEvent?.title ?? "ChefHosts private table"}
                      </h2>
                      <p className="mt-3 text-sm leading-6 text-stone-200">
                        {heroEvent
                          ? `${heroEvent.guestCount} seats · ${heroEvent.cuisine} · ${heroEvent.status}`
                          : "Host events, chef reputation, anonymous ratings"}
                      </p>
                    </div>
                  </div>
                </div>
                <div className="grid max-w-xl grid-cols-3 gap-2.5">
                  {dashboardStats.map((stat) => (
                    <div
                      key={stat.label}
                      className="rounded-xl border border-stone-800 bg-stone-950/45 p-3"
                    >
                      <p className="font-serif text-2xl font-semibold text-amber-100 sm:text-3xl">
                        {stat.value}
                      </p>
                      <p className="mt-1 text-[0.64rem] font-bold uppercase tracking-[0.14em] text-stone-300 sm:text-xs">
                        {stat.label}
                      </p>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="mb-6 max-w-3xl">
          <p className="text-sm font-bold uppercase tracking-[0.2em] text-amber-700">
            One account, three ways to gather
          </p>
          <h2 className="mt-3 text-3xl font-semibold tracking-tight text-stone-950 sm:text-4xl">
            Built around the role you play at the table.
          </h2>
        </div>
        <div className="grid gap-5 md:grid-cols-3">
          {[
            [
              "Hosts",
              "Create the opportunity, share kitchen notes, invite guests, and manage the event arc.",
            ],
            [
              "Chefs",
              "Add a chef role, express interest with menus, negotiate deals, and build reputation.",
            ],
            [
              "Guests",
              "Join by invitation, attend without account-role friction, and leave anonymous dish feedback.",
            ],
          ].map(([title, copy]) => (
            <Card key={title}>
              <CardContent className="pt-6">
                <p className="font-serif text-2xl font-semibold text-stone-950">
                  {title}
                </p>
                <p className="mt-3 text-sm leading-6 text-stone-600">{copy}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>
      <ProcessSection
        eyebrow="The process"
        title="Four steps to a remarkable evening"
        steps={[
          {
            body: "Any account becomes a host. Set the date, theme, and add dishes to your menu.",
            icon: "utensils",
            title: "Create an event",
          },
          {
            body: "Collaborating cooks? Chefs can add their cooking role to any dish on the menu.",
            icon: "chef",
            title: "Chefs claim roles",
          },
          {
            body: "Invite guests by email. Attendance is tracked through the invite — no account needed.",
            icon: "invite",
            title: "Send invitations",
          },
          {
            body: "After the meal, guests anonymously rate each dish. Results belong to the host.",
            icon: "rating",
            title: "Guests rate dishes",
          },
        ]}
      />
      <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
        <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm font-bold uppercase tracking-[0.2em] text-amber-700">
              Discovery
            </p>
            <h2 className="mt-3 text-3xl font-semibold tracking-tight text-stone-950 sm:text-4xl">
              Featured events
            </h2>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-stone-600">
              Database-backed opportunities from the ChefHosts marketplace,
              styled for quick scanning and repeat use.
            </p>
          </div>
          <Button asChild variant="outline">
            <Link href="/events">View all events</Link>
          </Button>
        </div>
        <div className="grid gap-5 md:grid-cols-3">
          {featuredEvents.map((event) => (
            <EventCard key={event.id} event={event} />
          ))}
        </div>
        {featuredEvents.length === 0 ? (
          <Card>
            <CardContent className="pt-6">
              <p className="font-serif text-2xl font-semibold text-stone-950">
                No featured events yet
              </p>
              <p className="mt-2 text-sm leading-6 text-stone-600">
                Create the first private dining opportunity to populate this
                section.
              </p>
              <Button asChild className="mt-5">
                <Link href="/events/new">Create event</Link>
              </Button>
            </CardContent>
          </Card>
        ) : null}
      </section>
      <section className="bg-stone-950 px-4 py-14 text-stone-50 sm:px-6 lg:px-8">
        <div className="mx-auto grid max-w-7xl gap-8 md:grid-cols-[1fr_0.85fr] md:items-center">
          <div>
            <p className="text-sm font-bold uppercase tracking-[0.2em] text-amber-200">
              ChefHosts MVP
            </p>
            <h2 className="mt-3 text-4xl font-semibold tracking-tight text-stone-50">
              Keep the operations calm while the dinner feels special.
            </h2>
          </div>
          <div className="rounded-xl border border-stone-800 bg-stone-900/80 p-5 text-sm leading-7 text-stone-200">
            <p>
              Auth, invitations, role permissions, chef interest, ratings, and
              admin controls stay intact. The new theme simply gives every
              workflow the same premium culinary atmosphere.
            </p>
            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <Button asChild>
                <Link href="/signup">Join ChefHosts</Link>
              </Button>
              <Button asChild variant="outline">
                <Link href="/chefs">Meet chefs</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
