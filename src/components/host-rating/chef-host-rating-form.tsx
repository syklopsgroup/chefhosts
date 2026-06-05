import { submitChefHostRatingAction } from "@/lib/actions/ratings";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { SubmitButton } from "@/components/ui/submit-button";

export function ChefHostRatingForm({ eventId }: { eventId: string }) {
  return (
    <Card>
      <CardHeader>
        <h2 className="text-xl font-semibold text-stone-950">Rate the host</h2>
        <p className="text-sm text-stone-600">
          Chef-to-host ratings unlock after event completion.
        </p>
      </CardHeader>
      <CardContent>
        <form action={submitChefHostRatingAction} className="space-y-4">
          <input name="eventId" type="hidden" value={eventId} />
          <div className="grid gap-4 md:grid-cols-2">
            <ScorePicker label="Communication" name="communication" />
            <ScorePicker
              label="Kitchen cleanliness"
              name="kitchenCleanliness"
            />
            <ScorePicker
              label="Ingredient readiness"
              name="ingredientReadiness"
            />
            <ScorePicker label="Guest behavior" name="guestBehavior" />
            <ScorePicker
              label="Overall hosting experience"
              name="overallHostingExperience"
            />
          </div>
          <textarea
            className="min-h-24 w-full rounded-md border border-stone-300 bg-white px-3 py-2 text-sm outline-none focus:border-stone-950"
            name="comment"
            placeholder="Optional comment about the host setup"
          />
          <SubmitButton pendingText="Submitting rating...">
            Submit host rating
          </SubmitButton>
        </form>
      </CardContent>
    </Card>
  );
}

function ScorePicker({ label, name }: { label: string; name: string }) {
  return (
    <label>
      <p className="text-sm font-medium text-stone-950">{label}</p>
      <select
        className="mt-2 h-10 rounded-md border border-stone-300 bg-white px-3 text-sm outline-none focus:border-stone-950"
        defaultValue="5"
        name={name}
      >
        {[1, 2, 3, 4, 5].map((score) => (
          <option key={score} value={score}>
            {score}
          </option>
        ))}
      </select>
    </label>
  );
}
