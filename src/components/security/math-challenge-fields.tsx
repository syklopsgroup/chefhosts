import type { MathChallengeView } from "@/lib/security/shared";

export type { MathChallengeView };

export function MathChallengeFields({
  challenge,
}: {
  challenge: MathChallengeView;
}) {
  return (
    <label className="block space-y-2 text-sm font-medium">
      <span>{challenge.prompt}</span>
      <input name="mathChallengeId" type="hidden" value={challenge.id} />
      <input
        className="h-10 w-full rounded-md border border-stone-300 bg-white px-3 text-sm outline-none focus:border-stone-950"
        inputMode="numeric"
        name="mathAnswer"
        placeholder="Answer"
        required
      />
      <span className="block text-xs font-normal text-stone-500">
        Basic MVP bot protection. TODO: replace with Cloudflare Turnstile for
        production-grade abuse protection.
      </span>
    </label>
  );
}
