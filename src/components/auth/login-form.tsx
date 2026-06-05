"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { signIn } from "next-auth/react";
import { useState } from "react";
import { MathChallengeFields, type MathChallengeView } from "@/components/security/math-challenge-fields";
import { Button } from "@/components/ui/button";

export function LoginForm({
  challenge,
  googleEnabled,
}: {
  challenge: MathChallengeView;
  googleEnabled: boolean;
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get("callbackUrl") ?? "/dashboard";
  const [error, setError] = useState("");
  const [isPending, setIsPending] = useState(false);

  async function handleSubmit(formData: FormData) {
    setError("");
    setIsPending(true);

    const result = await signIn("credentials", {
      email: String(formData.get("email") ?? ""),
      mathAnswer: String(formData.get("mathAnswer") ?? ""),
      mathChallengeId: String(formData.get("mathChallengeId") ?? ""),
      password: String(formData.get("password") ?? ""),
      redirect: false,
    });

    setIsPending(false);

    if (result?.error) {
      setError("Email or password is incorrect.");
      return;
    }

    router.push(callbackUrl);
    router.refresh();
  }

  return (
    <div className="space-y-4">
      <form action={handleSubmit} className="space-y-4">
        <label className="block space-y-2 text-sm font-medium">
          <span>Email</span>
          <input
            className="h-10 w-full rounded-md border border-stone-300 bg-white px-3 text-sm outline-none focus:border-stone-950"
            name="email"
            placeholder="maya@chefhosts.test"
            type="email"
          />
        </label>
        <label className="block space-y-2 text-sm font-medium">
          <span>Password</span>
          <input
            className="h-10 w-full rounded-md border border-stone-300 bg-white px-3 text-sm outline-none focus:border-stone-950"
            name="password"
            placeholder="••••••••"
            type="password"
          />
        </label>
        <MathChallengeFields challenge={challenge} />
        {error ? <p className="text-sm text-rose-700">{error}</p> : null}
        <Button className="w-full gap-2" disabled={isPending} type="submit">
          {isPending ? (
            <>
              <span
                aria-hidden="true"
                className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-current border-t-transparent"
              />
              <span>Signing in...</span>
            </>
          ) : (
            "Login"
          )}
        </Button>
      </form>
      <Button
        className="w-full"
        disabled={!googleEnabled}
        onClick={() => signIn("google", { callbackUrl })}
        type="button"
        variant="outline"
      >
        {googleEnabled ? "Continue with Google" : "Google login not configured"}
      </Button>
    </div>
  );
}
