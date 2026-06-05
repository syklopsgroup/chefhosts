import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="border-t border-stone-800 bg-stone-950 text-stone-100">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 sm:px-6 md:grid-cols-[1.2fr_1fr_1fr] lg:px-8">
        <div>
          <Link
            className="font-serif text-2xl font-semibold tracking-tight text-stone-50"
            href="/"
          >
            ChefHosts
          </Link>
          <p className="mt-3 max-w-sm text-sm leading-6 text-stone-200">
            Private dining tools for hosts, chefs, and invited guests. Built
            for warm tables, clear workflows, and community reputation.
          </p>
        </div>
        <nav className="grid gap-2 text-sm text-stone-200">
          <p className="font-semibold uppercase tracking-[0.16em] text-amber-200">
            Marketplace
          </p>
          <Link href="/events" className="hover:text-amber-100">
            Events
          </Link>
          <Link href="/chefs" className="hover:text-amber-100">
            Chefs
          </Link>
          <Link href="/signup" className="hover:text-amber-100">
            Join ChefHosts
          </Link>
        </nav>
        <div className="text-sm leading-6 text-stone-200">
          <p className="font-semibold uppercase tracking-[0.16em] text-amber-200">
            MVP note
          </p>
          <p className="mt-2">
            Payments, payouts, and moderation remain mock-first until the
            product is ready for production workflows.
          </p>
        </div>
      </div>
    </footer>
  );
}
