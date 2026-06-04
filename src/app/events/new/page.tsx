import { EventForm } from "@/components/host/event-form";
import { SiteHeader } from "@/components/layout/site-header";
import { Badge } from "@/components/ui/badge";
import { requireUser } from "@/lib/authz";
import { createMathChallenge } from "@/lib/security/server";

export const dynamic = "force-dynamic";

export default async function NewEventPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const session = await requireUser();
  const { error } = await searchParams;
  const challenge = await createMathChallenge("create-event");

  return (
    <main className="min-h-screen bg-stone-50">
      <SiteHeader />
      <section className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
        <Badge>Host creation flow</Badge>
        <h1 className="mt-4 text-3xl font-semibold tracking-tight text-stone-950">
          Create an event
        </h1>
        <p className="mt-3 max-w-2xl text-stone-600">
          Tell chefs what kind of private dining opportunity you are opening.
          Created events are saved locally with status OPEN so chefs can see
          them immediately.
        </p>
        {error ? (
          <div className="mt-6 rounded-md border border-amber-200 bg-amber-50 p-4 text-sm leading-6 text-amber-950">
            {getEventErrorMessage(error)}
          </div>
        ) : null}
        <EventForm challenge={challenge} user={session.user} />
      </section>
    </main>
  );
}

function getEventErrorMessage(error: string) {
  if (error === "verify-email-required") {
    return "Please verify your email before using this feature.";
  }

  if (error === "rate-limit") {
    return "Too many attempts. Please try again later.";
  }

  if (error === "math") {
    return "Please solve the math puzzle and try again.";
  }

  return "We could not create that event. Please check the form and try again.";
}
