import { EventForm } from "@/components/host/event-form";
import { SiteHeader } from "@/components/layout/site-header";
import { Badge } from "@/components/ui/badge";
import { requireUser } from "@/lib/authz";

export default async function NewEventPage() {
  const session = await requireUser();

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
        <EventForm user={session.user} />
      </section>
    </main>
  );
}
