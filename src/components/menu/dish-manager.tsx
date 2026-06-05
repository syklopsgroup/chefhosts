import { addEventDishAction } from "@/lib/actions/dishes";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { SubmitButton } from "@/components/ui/submit-button";

const courseTypes = ["Starter", "Main", "Side", "Dessert", "Drink"];

export function DishManager({ eventId }: { eventId: string }) {
  return (
    <Card>
      <CardHeader>
        <h2 className="text-xl font-semibold text-stone-950">Add dish</h2>
        <p className="text-sm text-stone-600">
          Chef menu management for booked events. Photos are placeholders for
          now.
        </p>
      </CardHeader>
      <CardContent>
        <form action={addEventDishAction} className="space-y-4">
          <input name="eventId" type="hidden" value={eventId} />
          <div className="grid gap-4 sm:grid-cols-2">
            <TextField
              label="Name"
              name="name"
              placeholder="Charred scallop toast"
            />
            <label className="space-y-2 text-sm font-medium">
              <span>Course type</span>
              <select
                className="h-10 w-full rounded-md border border-stone-300 bg-white px-3 text-sm outline-none focus:border-stone-950"
                name="courseType"
              >
                {courseTypes.map((courseType) => (
                  <option key={courseType}>{courseType}</option>
                ))}
              </select>
            </label>
            <TextField
              label="Photo placeholder"
              name="photoPlaceholder"
              placeholder="Bright overhead plated dish"
            />
            <TextField
              label="Display order"
              name="displayOrder"
              placeholder="1"
              type="number"
            />
          </div>
          <TextArea
            label="Description"
            name="description"
            placeholder="A crisp opening bite with citrus and herbs."
          />
          <TextArea
            label="Ingredients"
            name="ingredients"
            placeholder="Scallops, sourdough, yuzu, chives, olive oil"
          />
          <SubmitButton pendingText="Adding dish...">
            Add dish to event
          </SubmitButton>
        </form>
      </CardContent>
    </Card>
  );
}

type FieldProps = {
  label: string;
  name: string;
  placeholder: string;
  type?: string;
};

function TextField({ label, name, placeholder, type = "text" }: FieldProps) {
  return (
    <label className="block space-y-2 text-sm font-medium">
      <span>{label}</span>
      <input
        className="h-10 w-full rounded-md border border-stone-300 bg-white px-3 text-sm outline-none focus:border-stone-950"
        name={name}
        placeholder={placeholder}
        type={type}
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
