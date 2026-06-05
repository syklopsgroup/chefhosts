import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { signupAction } from "@/lib/actions/account";
import { SiteHeader } from "@/components/layout/site-header";
import { MathChallengeFields } from "@/components/security/math-challenge-fields";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { SubmitButton } from "@/components/ui/submit-button";
import { createMathChallenge } from "@/lib/security/server";

export const dynamic = "force-dynamic";

const errorMessages: Record<string, string> = {
  exists: "An account already exists for that email. Try logging in instead.",
  invalid: "Enter a valid email and a password with at least 8 characters.",
  math: "Please solve the math puzzle and try again.",
  "rate-limit": "Too many attempts. Please try again later.",
  server:
    "We could not create your account right now. Please try again in a moment.",
};

export default async function SignupPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; rid?: string }>;
}) {
  const session = await auth();
  const { error, rid } = await searchParams;
  const errorMessage = error ? errorMessages[error] ?? errorMessages.server : "";
  const challenge = await createMathChallenge("signup");

  if (session?.user) {
    redirect("/dashboard");
  }

  return (
    <main className="min-h-screen bg-stone-50">
      <SiteHeader />
      <section className="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:px-8">
        <Badge>Host-first account</Badge>
        <h1 className="mt-4 text-3xl font-semibold tracking-tight text-stone-950">
          Signup
        </h1>
        <p className="mt-3 max-w-2xl text-stone-600">
          Every ChefHosts account can host by default. Add the optional Chef
          role if you want to cook for host-created events.
        </p>
        <Card className="mt-8">
          <CardHeader>
            <h2 className="text-xl font-semibold text-stone-950">
              Account details
            </h2>
          </CardHeader>
          <CardContent>
            {errorMessage ? (
              <div className="mb-5 rounded-md border border-rose-200 bg-rose-50 p-4 text-sm leading-6 text-rose-950">
                <p className="font-medium">Signup failed</p>
                <p className="mt-1">{errorMessage}</p>
                {rid ? (
                  <p className="mt-2 font-mono text-xs text-rose-800">
                    Reference: {rid}
                  </p>
                ) : null}
              </div>
            ) : null}
            <form action={signupAction} className="space-y-5">
              <div className="grid gap-4 sm:grid-cols-2">
                <TextField label="First name" name="firstName" />
                <TextField label="Last name" name="lastName" />
                <TextField label="Display name" name="displayName" />
                <TextField label="Email" name="email" type="email" />
                <TextField label="City" name="city" />
                <TextField label="State" name="state" />
                <TextField label="Password" name="password" type="password" />
              </div>
              <MathChallengeFields challenge={challenge} />
              <div>
                <p className="text-sm font-medium text-stone-950">Account roles</p>
                <div className="mt-3 grid gap-3 sm:grid-cols-2">
                  <div className="rounded-md border border-stone-200 bg-stone-50 p-3 text-sm">
                    <p className="font-medium text-stone-950">HOST</p>
                    <p className="mt-1 text-stone-600">Included for every account.</p>
                  </div>
                  <label className="flex items-center gap-3 rounded-md border border-stone-200 bg-white p-3 text-sm">
                    <input name="roles" type="checkbox" value="CHEF" />
                    CHEF
                  </label>
                </div>
                <p className="mt-3 text-sm text-stone-600">
                  Attending an event as a guest happens through invitations, not
                  account roles.
                </p>
              </div>
              <SubmitButton pendingText="Creating account...">
                Create account
              </SubmitButton>
            </form>
            <p className="mt-5 text-sm text-stone-600">
              Already have an account?{" "}
              <Link className="font-medium text-stone-950" href="/login">
                Login
              </Link>
            </p>
          </CardContent>
        </Card>
      </section>
    </main>
  );
}

function TextField({
  label,
  name,
  type = "text",
}: {
  label: string;
  name: string;
  type?: string;
}) {
  return (
    <label className="block space-y-2 text-sm font-medium">
      <span>{label}</span>
      <input
        className="h-10 w-full rounded-md border border-stone-300 bg-white px-3 text-sm outline-none focus:border-stone-950"
        name={name}
        type={type}
      />
    </label>
  );
}
