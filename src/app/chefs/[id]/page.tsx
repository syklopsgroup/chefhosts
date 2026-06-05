import Link from "next/link";
import { notFound } from "next/navigation";
import { SiteHeader } from "@/components/layout/site-header";
import { ContactCard } from "@/components/profile/contact-card";
import { ChefReputationPanel } from "@/components/reputation/chef-reputation-panel";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import {
  getChefDirectoryProfile,
  getMarketplaceEvents,
} from "@/lib/db-marketplace";

export const dynamic = "force-dynamic";

export default async function ChefDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const chef = await getChefDirectoryProfile(id);

  if (!chef) {
    notFound();
  }

  const chefEvents = (await getMarketplaceEvents()).filter(
    (event) => event.chefUserId === chef.id || event.chefId === chef.profileId,
  );

  return (
    <main className="min-h-screen bg-stone-50">
      <SiteHeader />
      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid gap-6 lg:grid-cols-[0.85fr_1.15fr]">
          <Card>
            <CardContent className="pt-5">
              <Badge>Chef profile</Badge>
              <h1 className="mt-4 text-3xl font-semibold tracking-tight text-stone-950">
                {chef.name}
              </h1>
              <p className="mt-2 text-stone-600">{chef.city}</p>
              <p className="mt-5 leading-7 text-stone-700">{chef.bio}</p>
              <div className="mt-6 grid grid-cols-3 gap-3 text-sm">
                <div className="rounded-md border border-stone-200 p-3">
                  <p className="text-lg font-semibold">
                    {chef.averageRating.toFixed(1)}
                  </p>
                  <p className="text-stone-500">Rating</p>
                </div>
                <div className="rounded-md border border-stone-200 p-3">
                  <p className="text-lg font-semibold">
                    {chef.completedEvents}
                  </p>
                  <p className="text-stone-500">Events</p>
                </div>
                <div className="rounded-md border border-stone-200 p-3">
                  <p className="text-lg font-semibold">{chef.priceRange}</p>
                  <p className="text-stone-500">Price range</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="space-y-5">
            <Card>
              <CardHeader>
                <h2 className="text-xl font-semibold text-stone-950">
                  Cuisine specialties
                </h2>
              </CardHeader>
              <CardContent className="flex flex-wrap gap-2">
                {chef.cuisines.map((cuisine) => (
                  <Badge key={cuisine} className="bg-white">
                    {cuisine}
                  </Badge>
                ))}
              </CardContent>
            </Card>

            <ContactCard contacts={chef.contactLinks} />

            <ChefReputationPanel userId={chef.id} />

            <Card>
              <CardHeader>
                <h2 className="text-xl font-semibold text-stone-950">
                  Top dishes
                </h2>
              </CardHeader>
              <CardContent className="grid gap-3 sm:grid-cols-3">
                {chef.topDishes.map((dish) => (
                  <div
                    key={dish}
                    className="rounded-md border border-stone-200 p-4 text-sm font-medium text-stone-900"
                  >
                    {dish}
                  </div>
                ))}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <h2 className="text-xl font-semibold text-stone-950">
                  Related events
                </h2>
              </CardHeader>
              <CardContent className="space-y-3">
                {chefEvents.map((event) => (
                  <Link
                    key={event.id}
                    href={`/events/${event.id}`}
                    className="flex items-center justify-between gap-4 rounded-md border border-stone-200 p-4 hover:bg-stone-50"
                  >
                    <span className="font-medium text-stone-950">
                      {event.title}
                    </span>
                    <Badge>{event.status}</Badge>
                  </Link>
                ))}
              </CardContent>
            </Card>

            <Button asChild>
              <Link href="/events">Browse open opportunities</Link>
            </Button>
          </div>
        </div>
      </section>
    </main>
  );
}
