"use client";

import Link from "next/link";
import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("[chefhosts:global-error]", {
      digest: error.digest,
      message: error.message,
    });
  }, [error]);

  return (
    <main className="min-h-screen bg-stone-50 px-4 py-16 sm:px-6 lg:px-8">
      <Card className="mx-auto max-w-2xl">
        <CardContent className="pt-6">
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-stone-500">
            Something went wrong
          </p>
          <h1 className="mt-4 text-3xl font-semibold tracking-tight text-stone-950">
            We could not load that ChefHosts page.
          </h1>
          <p className="mt-3 leading-7 text-stone-600">
            The error has been logged without exposing private details. You can
            retry the page or return to the marketplace.
          </p>
          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <Button type="button" onClick={reset}>
              Try again
            </Button>
            <Button asChild variant="outline">
              <Link href="/events">Browse events</Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    </main>
  );
}
