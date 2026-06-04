import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import type { getChefDirectoryProfiles } from "@/lib/db-marketplace";

type ChefProfileCard = Awaited<ReturnType<typeof getChefDirectoryProfiles>>[number];

export function ChefDirectory({ chefs }: { chefs: ChefProfileCard[] }) {
  return (
    <>
      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
        <Badge>{chefs.length} chefs</Badge>
      </div>

      <div className="mt-8 grid gap-5 md:grid-cols-3">
        {chefs.map((chef) => (
          <Card key={chef.id}>
            <CardContent className="space-y-4 pt-5">
              <div>
                <div className="flex items-start justify-between gap-3">
                  <h2 className="text-lg font-semibold text-stone-950">
                    {chef.name}
                  </h2>
                  <Badge>{chef.averageRating.toFixed(1)} avg</Badge>
                </div>
                <p className="mt-1 text-sm text-stone-600">{chef.city}</p>
              </div>
              <div className="flex flex-wrap gap-2">
                {chef.cuisines.map((cuisine) => (
                  <Badge key={cuisine} className="bg-white">
                    {cuisine}
                  </Badge>
                ))}
              </div>
              <p className="text-sm leading-6 text-stone-600">{chef.bio}</p>
              <div className="grid grid-cols-2 gap-3 border-t border-stone-100 pt-4 text-sm">
                <div>
                  <p className="font-semibold text-stone-950">
                    {chef.completedEvents}
                  </p>
                  <p className="text-stone-500">completed</p>
                </div>
                <div>
                  <p className="font-semibold text-stone-950">
                    {chef.priceRange}
                  </p>
                  <p className="text-stone-500">price range</p>
                </div>
              </div>
              <Button asChild className="w-full" variant="outline">
                <Link href={`/chefs/${chef.id}`}>View profile</Link>
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>
    </>
  );
}
