"use client";

import { useEffect, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import {
  createChefInterest,
  getChefInterestForEvent,
  type ChefInterest,
  type ChefInterestFormValues,
} from "@/lib/chef-interests";
import type { HostEvent } from "@/lib/host-events";
import {
  canSubmitInterest,
  canViewEventInterests,
  getMarketplaceActor,
  type PermissionUser,
} from "@/lib/permissions";

const initialValues: ChefInterestFormValues = {
  proposedMenu: "",
  estimatedPrice: "",
  notesToHost: "",
  chefWillBring: "",
  hostShouldProvide: "",
};

export function InterestForm({
  event,
  user,
}: {
  event: HostEvent;
  user?: PermissionUser | null;
}) {
  const [values, setValues] = useState(initialValues);
  const [interest, setInterest] = useState<ChefInterest | undefined>();
  const [error, setError] = useState("");
  const actor = getMarketplaceActor(user);
  const chefId = actor.chefIds[0];

  useEffect(() => {
    setInterest(chefId ? getChefInterestForEvent(event.id, chefId) : undefined);
  }, [chefId, event.id]);

  function updateValue(name: keyof ChefInterestFormValues, value: string) {
    setValues((current) => ({ ...current, [name]: value }));
  }

  function handleSubmit() {
    setError("");

    try {
      setInterest(createChefInterest(event.id, values, user));
    } catch (submitError) {
      setError(
        submitError instanceof Error
          ? submitError.message
          : "Chef interest is not allowed for this event.",
      );
    }
  }

  if (interest && canViewEventInterests(user, event, interest)) {
    return (
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between gap-4">
            <h2 className="text-xl font-semibold text-stone-950">
              Interest submitted
            </h2>
            <Badge>{interest.status}</Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-3 text-sm">
          <SummaryRow label="Chef" value={interest.chefName} />
          <SummaryRow label="Estimated price" value={interest.estimatedPrice} />
          <SummaryRow label="Menu" value={interest.proposedMenu} />
          <SummaryRow label="Chef brings" value={interest.chefWillBring} />
          <SummaryRow
            label="Host provides"
            value={interest.hostShouldProvide}
          />
          <p className="rounded-md bg-stone-50 p-3 text-stone-700">
            {interest.notesToHost}
          </p>
        </CardContent>
      </Card>
    );
  }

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

  return (
    <Card>
      <CardHeader>
        <h2 className="text-xl font-semibold text-stone-950">
          Express interest
        </h2>
        <p className="text-sm text-stone-600">
          Send the host a first proposal. This creates a mock PENDING interest.
        </p>
      </CardHeader>
      <CardContent className="space-y-4">
        <TextArea
          label="Proposed menu"
          name="proposedMenu"
          placeholder="Three-course seafood counter with hand rolls, chilled noodles, and citrus custard."
          value={values.proposedMenu}
          onChange={updateValue}
        />
        <TextField
          label="Estimated price"
          name="estimatedPrice"
          placeholder="$110 per guest"
          value={values.estimatedPrice}
          onChange={updateValue}
        />
        <TextArea
          label="Notes to host"
          name="notesToHost"
          placeholder="I can adapt the menu around your ingredients and keep service to two hours."
          value={values.notesToHost}
          onChange={updateValue}
        />
        <TextArea
          label="What chef will bring"
          name="chefWillBring"
          placeholder="Knives, specialty sauces, plating tools, printed menu cards"
          value={values.chefWillBring}
          onChange={updateValue}
        />
        <TextArea
          label="What host should provide"
          name="hostShouldProvide"
          placeholder="Clear counter space, serving plates, trash bags, access two hours before service"
          value={values.hostShouldProvide}
          onChange={updateValue}
        />
        {error ? <p className="text-sm text-rose-700">{error}</p> : null}
        <Button type="button" onClick={handleSubmit}>
          Send interest
        </Button>
      </CardContent>
    </Card>
  );
}

type FieldName = keyof ChefInterestFormValues;

type FieldProps = {
  label: string;
  name: FieldName;
  onChange: (name: FieldName, value: string) => void;
  placeholder: string;
  value: string;
};

function TextField({ label, name, onChange, placeholder, value }: FieldProps) {
  return (
    <label className="block space-y-2 text-sm font-medium">
      <span>{label}</span>
      <input
        className="h-10 w-full rounded-md border border-stone-300 bg-white px-3 text-sm outline-none focus:border-stone-950"
        onChange={(event) => onChange(name, event.currentTarget.value)}
        placeholder={placeholder}
        value={value}
      />
    </label>
  );
}

function TextArea({ label, name, onChange, placeholder, value }: FieldProps) {
  return (
    <label className="block space-y-2 text-sm font-medium">
      <span>{label}</span>
      <textarea
        className="min-h-24 w-full rounded-md border border-stone-300 bg-white px-3 py-2 text-sm outline-none focus:border-stone-950"
        onChange={(event) => onChange(name, event.currentTarget.value)}
        placeholder={placeholder}
        value={value}
      />
    </label>
  );
}

function SummaryRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-md border border-stone-200 p-3">
      <p className="text-stone-500">{label}</p>
      <p className="mt-1 font-medium text-stone-950">{value}</p>
    </div>
  );
}
