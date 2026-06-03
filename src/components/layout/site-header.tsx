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
    <header className="border-b border-stone-200 bg-white/90 backdrop-blur">
      <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-4 sm:px-6 md:flex-row md:items-center md:justify-between lg:px-8">
        <div className="flex items-center justify-between gap-4">
          <Link href="/" className="text-lg font-semibold tracking-tight">
            ChefHosts
          </Link>
          {user ? (
            <span className="text-sm text-stone-600 sm:hidden">
              {user.displayName || user.name}
            </span>
          ) : null}
        </div>

        <nav className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-stone-600">
          {user ? (
            <>
              <Link href="/dashboard" className="hover:text-stone-950">
                Dashboard
              </Link>
              <Link href="/events" className="hover:text-stone-950">
                Events
              </Link>
              <Link href="/chefs" className="hover:text-stone-950">
                Chefs
              </Link>
              <Link href="/profile" className="hover:text-stone-950">
                Profile
              </Link>
              <Link href="/settings" className="hover:text-stone-950">
                Settings
              </Link>
              {user.roles.includes("ADMIN") ? (
                <Link href="/admin" className="hover:text-stone-950">
                  Admin
                </Link>
              ) : null}
            </>
          ) : (
            <>
              <Link href="/events" className="hover:text-stone-950">
                Events
              </Link>
              <Link href="/chefs" className="hover:text-stone-950">
                Chefs
              </Link>
              <Link href="/login" className="hover:text-stone-950">
                Login
              </Link>
              <Link href="/signup" className="hover:text-stone-950">
                Signup
              </Link>
            </>
          )}
        </nav>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          {user ? (
            <>
              <div className="hidden flex-wrap gap-1 sm:flex">
                {user.roles.map((role) => (
                  <Badge key={role}>{role}</Badge>
                ))}
              </div>
              <form action={logoutAction}>
                <Button className="w-full sm:w-auto" type="submit" variant="outline">
                  Logout
                </Button>
              </form>
            </>
          ) : (
            <Button asChild className="w-full sm:w-auto">
              <Link href="/signup">Join ChefHosts</Link>
            </Button>
          )}
        </div>
      </div>
    </header>
  );
}
