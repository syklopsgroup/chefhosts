import Link from "next/link";
import { SiteHeader } from "@/components/layout/site-header";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export default function NotFound() {
  return (
    <main className="min-h-screen bg-stone-50">
      <SiteHeader />
      <section className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
        <Card>
          <CardContent className="pt-6">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-stone-500">
              Not found
            </p>
            <h1 className="mt-4 text-3xl font-semibold tracking-tight text-stone-950">
              This page is unavailable.
            </h1>
            <p className="mt-3 leading-7 text-stone-600">
              The link may be expired, private, or no longer available.
            </p>
            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <Button asChild>
                <Link href="/events">Browse events</Link>
              </Button>
              <Button asChild variant="outline">
                <Link href="/">Go home</Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      </section>
    </main>
  );
}
