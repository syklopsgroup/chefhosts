import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { LoginForm } from "@/components/auth/login-form";
import { SiteHeader } from "@/components/layout/site-header";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { createMathChallenge } from "@/lib/security/server";

export const dynamic = "force-dynamic";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const session = await auth();
  const { error } = await searchParams;

  if (session?.user) {
    redirect("/dashboard");
  }

  const googleEnabled = Boolean(
    (process.env.AUTH_GOOGLE_ID ?? process.env.GOOGLE_CLIENT_ID) &&
      (process.env.AUTH_GOOGLE_SECRET ?? process.env.GOOGLE_CLIENT_SECRET),
  );
  const challenge = await createMathChallenge("login");

  return (
    <main className="min-h-screen bg-stone-50">
      <SiteHeader />
      <section className="mx-auto max-w-md px-4 py-10 sm:px-6 lg:px-8">
        <Badge>Secure session</Badge>
        <h1 className="mt-4 text-3xl font-semibold tracking-tight text-stone-950">
          Login
        </h1>
        <p className="mt-3 text-stone-600">
          Sign in with email/password or Google OAuth when configured.
        </p>
        <Card className="mt-8">
          <CardHeader>
            <h2 className="text-xl font-semibold text-stone-950">
              Welcome back
            </h2>
          </CardHeader>
          <CardContent>
            {error === "suspended" ? (
              <div className="mb-4 rounded-md border border-rose-200 bg-rose-50 p-3 text-sm text-rose-900">
                This account is suspended. Contact ChefHosts support if this
                looks wrong.
              </div>
            ) : null}
            <LoginForm challenge={challenge} googleEnabled={googleEnabled} />
            <div className="mt-5 flex justify-between gap-4 text-sm">
              <Link className="text-stone-600 hover:text-stone-950" href="/forgot-password">
                Forgot password?
              </Link>
              <Link className="font-medium text-stone-950" href="/signup">
                Create account
              </Link>
            </div>
          </CardContent>
        </Card>
      </section>
    </main>
  );
}
