import Link from "next/link";
import { ContactCard } from "@/components/profile/contact-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { getPublicContactLinks } from "@/lib/contact";
import { getHostReputation } from "@/lib/db-marketplace";
import { prisma } from "@/lib/prisma";

export async function HostProfile({ hostId }: { hostId: string }) {
  const host = await prisma.hostProfile.findFirst({
    include: {
      chefHostRatings: {
        include: { chefProfile: true },
        orderBy: { createdAt: "desc" },
      },
      events: { orderBy: { eventDate: "desc" } },
      user: true,
    },
    where: {
      OR: [{ id: hostId }, { userId: hostId }],
    },
  });

  const summary = host
    ? await getHostReputation(host.userId)
    : {
        communicationScore: 0,
        completedHostedEvents: 0,
        guestBehaviorScore: 0,
        hostRating: 0,
        ingredientReadinessScore: 0,
        kitchenQualityScore: 0,
      };
  const hostName =
    host?.displayName || host?.user.displayName || host?.user.name || "Host profile";
  const contactLinks = host
    ? getPublicContactLinks({
        accountEmail: host.user.email,
        socialLinks: host.user.socialLinks,
      })
    : [];

  return (
    <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <Badge>Host profile</Badge>
      <h1 className="mt-4 text-3xl font-semibold tracking-tight text-stone-950">
        {hostName}
      </h1>
      <p className="mt-3 max-w-2xl text-stone-600">
        Chef-submitted host ratings after completed events. Host reputation is
        tracked separately from chef reputation.
      </p>

      <div className="mt-8 grid gap-4 md:grid-cols-3 xl:grid-cols-6">
        <Metric label="Host rating" value={summary.hostRating} />
        <Metric label="Kitchen quality" value={summary.kitchenQualityScore} />
        <Metric label="Communication" value={summary.communicationScore} />
        <Metric
          label="Ingredient readiness"
          value={summary.ingredientReadinessScore}
        />
        <Metric label="Guest behavior" value={summary.guestBehaviorScore} />
        <Metric
          label="Completed hosted events"
          value={summary.completedHostedEvents}
          whole
        />
      </div>

      <div className="mt-8 grid gap-5 lg:grid-cols-[0.9fr_1.1fr]">
        <div className="space-y-5">
          <ContactCard contacts={contactLinks} />

          <Card>
            <CardHeader>
              <h2 className="text-xl font-semibold text-stone-950">
                Hosted events
              </h2>
            </CardHeader>
            <CardContent className="space-y-3">
              {host?.events.map((event) => (
                <Link
                  key={event.id}
                  className="block rounded-md border border-stone-200 p-4 hover:bg-stone-50"
                  href={`/events/${event.id}`}
                >
                  <p className="font-medium text-stone-950">{event.title}</p>
                  <p className="mt-1 text-sm text-stone-600">
                    {event.city} · {event.eventDate.toLocaleString()}
                  </p>
                </Link>
              ))}
              {!host || host.events.length === 0 ? (
                <p className="text-sm text-stone-600">
                  No hosted events found for this profile.
                </p>
              ) : null}
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <h2 className="text-xl font-semibold text-stone-950">
              Recent chef feedback
            </h2>
          </CardHeader>
          <CardContent className="space-y-3">
            {host?.chefHostRatings.map((rating) => (
              <div
                key={rating.id}
                className="rounded-md border border-stone-200 p-4 text-sm"
              >
                <div className="flex items-center justify-between gap-4">
                  <p className="font-medium text-stone-950">
                    {rating.chefProfile.displayName}
                  </p>
                  <Badge>
                    {(rating.overallHostingExperience ?? rating.rating).toFixed(1)}
                  </Badge>
                </div>
                <p className="mt-2 text-stone-600">
                  Kitchen {(rating.kitchenCleanliness ?? rating.rating).toFixed(1)} ·
                  Communication {(rating.communication ?? rating.rating).toFixed(1)} ·
                  Guests {(rating.guestBehavior ?? rating.rating).toFixed(1)}
                </p>
                {rating.comment ? (
                  <p className="mt-3 rounded-md bg-stone-50 p-3 text-stone-700">
                    {rating.comment}
                  </p>
                ) : null}
              </div>
            ))}
            {!host || host.chefHostRatings.length === 0 ? (
              <div className="rounded-md border border-stone-200 p-4">
                <p className="text-sm text-stone-600">
                  No chef-to-host ratings yet. Complete a deal and submit a host
                  rating to populate this profile.
                </p>
              </div>
            ) : null}
            <Button asChild variant="outline">
              <Link href="/events">Browse events</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    </section>
  );
}

function Metric({
  label,
  value,
  whole = false,
}: {
  label: string;
  value: number;
  whole?: boolean;
}) {
  return (
    <Card>
      <CardContent className="pt-5">
        <p className="text-2xl font-semibold text-stone-950">
          {whole ? value : value ? value.toFixed(1) : "—"}
        </p>
        <p className="mt-2 text-sm text-stone-600">{label}</p>
      </CardContent>
    </Card>
  );
}
