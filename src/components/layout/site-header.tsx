import Link from "next/link";
import { auth, signOut } from "@/auth";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export async function SiteHeader() {
  const session = await auth();
  const user = session?.user;

  async function logoutAction() {
    "use server";
    await signOut({ redirectTo: "/" });
  }

  return (
    <header className="sticky top-0 z-30 border-b border-stone-800 bg-stone-950/96 text-stone-50 shadow-[0_12px_30px_rgba(0,8,20,0.26)] backdrop-blur">
      <div className="mx-auto grid max-w-7xl gap-3 px-4 py-3 sm:px-6 md:grid-cols-[auto_1fr_auto] md:items-center lg:px-8">
        <div className="flex items-center justify-between gap-4">
          <Link
            href="/"
            className="font-serif text-xl font-semibold tracking-tight text-stone-50 sm:text-2xl"
          >
            ChefHosts
          </Link>
          {user ? (
            <div className="flex items-center gap-2 sm:hidden">
              <span className="max-w-36 truncate text-sm text-stone-200">
                {user.displayName || user.name}
              </span>
              <form action={logoutAction}>
                <Button className="h-8 px-2.5 text-xs" type="submit" variant="outline">
                  Logout
                </Button>
              </form>
            </div>
          ) : null}
        </div>

        <nav className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-sm font-medium text-stone-200 md:justify-center">
          {user ? (
            <>
              <Link href="/dashboard" className="hover:text-amber-100">
                Dashboard
              </Link>
              <Link href="/events" className="hover:text-amber-100">
                Events
              </Link>
              <Link href="/chefs" className="hover:text-amber-100">
                Chefs
              </Link>
              <Link href="/profile" className="hover:text-amber-100">
                Profile
              </Link>
              <Link href="/settings" className="hover:text-amber-100">
                Settings
              </Link>
              {user.roles.includes("ADMIN") ? (
                <Link href="/admin" className="hover:text-amber-100">
                  Admin
                </Link>
              ) : null}
            </>
          ) : (
            <>
              <Link href="/events" className="hover:text-amber-100">
                Events
              </Link>
              <Link href="/chefs" className="hover:text-amber-100">
                Chefs
              </Link>
              <Link href="/login" className="hover:text-amber-100">
                Login
              </Link>
              <Link href="/signup" className="hover:text-amber-100">
                Signup
              </Link>
            </>
          )}
        </nav>

        <div className="hidden items-center justify-between gap-3 sm:flex md:justify-end">
          {user ? (
            <>
              <div className="hidden flex-wrap gap-1 sm:flex">
                {user.roles.map((role) => (
                  <Badge key={role}>{role}</Badge>
                ))}
              </div>
              <form action={logoutAction}>
                <Button className="h-9 px-3 text-xs" type="submit" variant="outline">
                  Logout
                </Button>
              </form>
            </>
          ) : (
            <Button asChild className="h-9 px-3 text-xs sm:h-10 sm:px-4 sm:text-sm" variant="default">
              <Link href="/signup">Join ChefHosts</Link>
            </Button>
          )}
        </div>
      </div>
    </header>
  );
}
