import { ChefDirectory } from "@/components/chef/chef-directory";
import { SiteHeader } from "@/components/layout/site-header";
import { getChefDirectoryProfiles } from "@/lib/db-marketplace";

export const dynamic = "force-dynamic";

export default async function ChefsPage() {
  const chefs = await getChefDirectoryProfiles();

  return (
    <main className="min-h-screen bg-stone-50">
      <SiteHeader />
      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <h1 className="text-3xl font-semibold tracking-tight text-stone-950">
          Chefs by region
        </h1>
        <p className="mt-3 max-w-2xl text-stone-600">
          Browse chef profiles by region, cuisine specialties, reputation, top
          dishes, and price range before inviting someone into an event.
        </p>
        <ChefDirectory chefs={chefs} />
      </section>
    </main>
  );
}
