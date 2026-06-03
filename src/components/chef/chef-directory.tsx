"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { chefs } from "@/lib/mock-data";

export function ChefDirectory() {
  const regions = useMemo(
    () => ["All regions", ...Array.from(new Set(chefs.map((chef) => chef.city)))],
    [],
  );
  const [region, setRegion] = useState(regions[0]);
  const visibleChefs =
    region === "All regions"
      ? chefs
      : chefs.filter((chef) => chef.city === region);

  return (
    <>
      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
        <label className="text-sm font-medium text-stone-700" htmlFor="region">
          Region
        </label>
        <select
          className="h-10 max-w-xs rounded-md border border-stone-300 bg-white px-3 text-sm outline-none focus:border-stone-950"
          id="region"
          value={region}
          onChange={(event) => setRegion(event.currentTarget.value)}
        >
          {regions.map((item) => (
            <option key={item}>{item}</option>
          ))}
        </select>
        <Badge>{visibleChefs.length} chefs</Badge>
      </div>

      <div className="mt-8 grid gap-5 md:grid-cols-3">
        {visibleChefs.map((chef) => (
          <Card key={chef.id}>
            <CardContent className="space-y-4 pt-5">
              <div>
                <div className="flex items-start justify-between gap-3">
                  <h2 className="text-lg font-semibold text-stone-950">
                    {chef.name}
                  </h2>
                  <Badge>{chef.rating.toFixed(1)} avg</Badge>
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
