import Link from "next/link";
import { SiteHeader } from "@/components/layout/site-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { verifyEmailToken } from "@/lib/security/server";

export default async function VerifyEmailPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string }>;
}) {
  const { token } = await searchParams;
  const result = token ? await verifyEmailToken(token) : { ok: false as const };

  return (
    <main className="min-h-screen bg-stone-50">
      <SiteHeader />
      <section className="mx-auto max-w-2xl px-4 py-10 sm:px-6 lg:px-8">
        <Card>
          <CardContent className="pt-6">
            <Badge>{result.ok ? "Email verified" : "Verification failed"}</Badge>
            <h1 className="mt-4 text-3xl font-semibold tracking-tight text-stone-950">
              {result.ok
                ? "Your ChefHosts account is ready"
                : "This verification link is invalid or expired"}
            </h1>
            <p className="mt-3 text-stone-600">
              {result.ok
                ? "You can now create events, submit chef interests, send invites, and rate events."
                : "Verification links expire after 24 hours. Request a fresh link and try again."}
            </p>
            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <Button asChild>
                <Link href="/dashboard">Go to dashboard</Link>
              </Button>
              {!result.ok ? (
                <Button asChild variant="outline">
                  <Link href="/verify-email/resend">Resend verification</Link>
                </Button>
              ) : null}
            </div>
          </CardContent>
        </Card>
      </section>
    </main>
  );
}
