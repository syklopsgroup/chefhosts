import Link from "next/link";
import { auth } from "@/auth";
import { OpportunityBrowser } from "@/components/chef/opportunity-browser";
import { SiteHeader } from "@/components/layout/site-header";
import { Button } from "@/components/ui/button";
import { getMarketplaceEvents } from "@/lib/db-marketplace";

export const dynamic = "force-dynamic";

export default async function EventsPage() {
  const session = await auth();
  const events = await getMarketplaceEvents({ user: session?.user });

  return (
    <main className="min-h-screen bg-stone-50">
      <SiteHeader />
      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h1 className="text-3xl font-semibold tracking-tight text-stone-950">
              Chef opportunities
            </h1>
            <p className="mt-3 max-w-2xl text-stone-600">
              Chef-facing listings from hosts. Every event here is OPEN and
              ready for chefs to review, filter by region, and express interest.
            </p>
          </div>
          <Button asChild>
            <Link href="/events/new">Create host event</Link>
          </Button>
        </div>
        <OpportunityBrowser events={events} user={session?.user} />
      </section>
    </main>
  );
}
