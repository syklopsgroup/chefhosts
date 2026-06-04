import { submitChefInterestAction } from "@/lib/actions/event-interests";
import type { DbEventCard } from "@/lib/db-marketplace";
import { MathChallengeFields } from "@/components/security/math-challenge-fields";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { createMathChallenge } from "@/lib/security/server";
import {
  canSubmitInterest,
  type PermissionUser,
} from "@/lib/permissions";

export async function InterestForm({
  event,
  user,
}: {
  event: DbEventCard;
  user?: PermissionUser | null;
}) {
  if (!canSubmitInterest(user, event)) {
    return (
      <Card>
        <CardHeader>
          <h2 className="text-xl font-semibold text-stone-950">
            Chef interest unavailable
          </h2>
        </CardHeader>
        <CardContent>
          <p className="text-sm leading-6 text-stone-600">
            Only chefs can apply to open host-created events owned by another
            user. Chef-created events do not accept chef negotiation
            applications.
          </p>
        </CardContent>
      </Card>
    );
  }

  const challenge = await createMathChallenge("chef-interest");

  return (
    <Card>
      <CardHeader>
        <h2 className="text-xl font-semibold text-stone-950">
          Express interest
        </h2>
        <p className="text-sm text-stone-600">
          Send the host a first proposal. This creates a database-backed PENDING
          interest.
        </p>
      </CardHeader>
      <CardContent>
        <form action={submitChefInterestAction} className="space-y-4">
          <input name="eventId" type="hidden" value={event.id} />
          <TextArea
            label="Proposed menu"
            name="proposedMenu"
            placeholder="Three-course seafood counter with hand rolls, chilled noodles, and citrus custard."
          />
          <TextField
            label="Estimated price"
            name="estimatedPrice"
            placeholder="$110 per guest"
          />
          <TextArea
            label="Notes to host"
            name="notesToHost"
            placeholder="I can adapt the menu around your ingredients and keep service to two hours."
          />
          <TextArea
            label="What chef will bring"
            name="chefWillBring"
            placeholder="Knives, specialty sauces, plating tools, printed menu cards"
          />
          <TextArea
            label="What host should provide"
            name="hostShouldProvide"
            placeholder="Clear counter space, serving plates, trash bags, access two hours before service"
          />
          <MathChallengeFields challenge={challenge} />
          <Button type="submit">Send interest</Button>
        </form>
      </CardContent>
    </Card>
  );
}

type FieldProps = {
  label: string;
  name: string;
  placeholder: string;
};

function TextField({ label, name, placeholder }: FieldProps) {
  return (
    <label className="block space-y-2 text-sm font-medium">
      <span>{label}</span>
      <input
        className="h-10 w-full rounded-md border border-stone-300 bg-white px-3 text-sm outline-none focus:border-stone-950"
        name={name}
        placeholder={placeholder}
      />
    </label>
  );
}

function TextArea({ label, name, placeholder }: FieldProps) {
  return (
    <label className="block space-y-2 text-sm font-medium">
      <span>{label}</span>
      <textarea
        className="min-h-24 w-full rounded-md border border-stone-300 bg-white px-3 py-2 text-sm outline-none focus:border-stone-950"
        name={name}
        placeholder={placeholder}
      />
    </label>
  );
}
