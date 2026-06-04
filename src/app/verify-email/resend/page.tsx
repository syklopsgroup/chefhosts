import Link from "next/link";
import { resendVerificationEmailAction } from "@/lib/actions/account";
import { SiteHeader } from "@/components/layout/site-header";
import { MathChallengeFields } from "@/components/security/math-challenge-fields";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { createMathChallenge } from "@/lib/security/server";

export const dynamic = "force-dynamic";

const errorMessages: Record<string, string> = {
  math: "Please solve the math puzzle and try again.",
  "rate-limit": "Too many attempts. Please try again later.",
};

export default async function ResendVerificationPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; sent?: string }>;
}) {
  const { error, sent } = await searchParams;
  const challenge = await createMathChallenge("resend-verification");

  return (
    <main className="min-h-screen bg-stone-50">
      <SiteHeader />
      <section className="mx-auto max-w-xl px-4 py-10 sm:px-6 lg:px-8">
        <Badge>Email verification</Badge>
        <h1 className="mt-4 text-3xl font-semibold tracking-tight text-stone-950">
          Resend verification email
        </h1>
        <p className="mt-3 text-stone-600">
          Enter the email for your ChefHosts account. If it needs verification,
          we will send a fresh 24-hour link.
        </p>
        <Card className="mt-8">
          <CardHeader>
            <h2 className="text-xl font-semibold text-stone-950">
              Send a fresh link
            </h2>
          </CardHeader>
          <CardContent>
            {sent ? (
              <div className="mb-4 rounded-md border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-950">
                If that account needs verification, a fresh email is on its way.
              </div>
            ) : null}
            {error ? (
              <div className="mb-4 rounded-md border border-rose-200 bg-rose-50 p-3 text-sm text-rose-950">
                {errorMessages[error] ?? "We could not send that email right now."}
              </div>
            ) : null}
            <form action={resendVerificationEmailAction} className="space-y-4">
              <label className="block space-y-2 text-sm font-medium">
                <span>Email</span>
                <input
                  className="h-10 w-full rounded-md border border-stone-300 bg-white px-3 text-sm outline-none focus:border-stone-950"
                  name="email"
                  placeholder="you@example.com"
                  required
                  type="email"
                />
              </label>
              <MathChallengeFields challenge={challenge} />
              <div className="flex flex-col gap-3 sm:flex-row">
                <Button type="submit">Resend email</Button>
                <Button asChild variant="outline">
                  <Link href="/login">Back to login</Link>
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </section>
    </main>
  );
}
