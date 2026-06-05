"use client";

import { useState } from "react";
import { createEventAction } from "@/lib/actions/events";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { SubmitButton } from "@/components/ui/submit-button";
import {
  canCreateEvent,
  hasRole,
  type PermissionUser,
  type RoleName,
} from "@/lib/permissions";

type HostEventFormValues = {
  title: string;
  region: string;
  dateTime: string;
  guestCount: string;
  availableIngredients: string;
  desiredCuisine: string;
  kitchenNotes: string;
  budgetRange: string;
  chefShouldBring: string;
  diningStyle: string;
  visibility: "PUBLIC" | "MEMBERS_ONLY" | "PRIVATE_INVITE_ONLY";
};

const initialValues: HostEventFormValues = {
  title: "",
  region: "",
  dateTime: "",
  guestCount: "",
  availableIngredients: "",
  desiredCuisine: "",
  kitchenNotes: "",
  budgetRange: "",
  chefShouldBring: "",
  diningStyle: "Private dinner",
  visibility: "PUBLIC",
};

const diningStyles = [
  "Private dinner",
  "Supper club",
  "Tasting menu",
  "Family celebration",
  "Corporate dinner",
];

const visibilityOptions = [
  {
    description: "Visible to everyone, included in public listings and search.",
    label: "Public",
    value: "PUBLIC",
  },
  {
    description: "Visible to logged-in members and available to chefs browsing opportunities.",
    label: "Members only",
    value: "MEMBERS_ONLY",
  },
  {
    description: "Hidden from discovery. Only owners, admins, assigned chefs, invites, and share-link visitors can access it.",
    label: "Private invite only",
    value: "PRIVATE_INVITE_ONLY",
  },
] satisfies Array<{
  description: string;
  label: string;
  value: HostEventFormValues["visibility"];
}>;

export function EventForm({
  user,
}: {
  user: PermissionUser;
}) {
  const [values, setValues] = useState(initialValues);
  const [createdByRole, setCreatedByRole] =
    useState<Extract<RoleName, "HOST" | "CHEF">>(
      hasRole(user, "HOST") ? "HOST" : "CHEF",
    );

  function updateValue(name: keyof HostEventFormValues, value: string) {
    setValues((current) => ({ ...current, [name]: value }));
  }

  const isChefCreatedEvent = createdByRole === "CHEF";

  if (!canCreateEvent(user)) {
    return (
      <Card className="mt-8">
        <CardContent className="pt-5">
          <h2 className="text-xl font-semibold text-stone-950">
            Event creation unavailable
          </h2>
          <p className="mt-2 text-sm leading-6 text-stone-600">
            Add a host or chef role to your account before creating an event.
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="mt-8">
      <CardHeader>
        <h2 className="text-xl font-semibold text-stone-950">
          Event basics
        </h2>
        <p className="text-sm text-stone-600">
          {isChefCreatedEvent
            ? "Chef-created events are visible as chef-hosted dining and do not accept chef applications."
            : "Submitting opens the event for chefs immediately."}
        </p>
      </CardHeader>
      <CardContent>
        <form action={createEventAction} className="space-y-5">
          <input
            name="eventType"
            type="hidden"
            value={isChefCreatedEvent ? "CHEF_CREATED_EVENT" : "HOST_EVENT"}
          />
          <input name="acceptingChefInterests" type="hidden" value="on" />
          {hasRole(user, "HOST") && hasRole(user, "CHEF") ? (
            <label className="block space-y-2 text-sm font-medium">
              <span>Ownership type</span>
              <select
                className="h-10 w-full rounded-md border border-stone-300 bg-white px-3 text-sm outline-none focus:border-stone-950"
                value={createdByRole}
                onChange={(event) =>
                  setCreatedByRole(
                    event.currentTarget.value as Extract<RoleName, "HOST" | "CHEF">,
                  )
                }
              >
                <option value="HOST">Host-created event - chefs can apply</option>
                <option value="CHEF">Chef-created event - chef owns/cooks</option>
              </select>
            </label>
          ) : null}
          {isChefCreatedEvent ? (
            <div className="rounded-md border border-amber-200 bg-amber-50 p-3 text-sm leading-6 text-amber-900">
              This will create a CHEF_CREATED_EVENT. Other chefs will not see an
              apply button and cannot submit interests to negotiate.
            </div>
          ) : null}

          <fieldset className="space-y-3">
            <legend className="text-sm font-semibold text-stone-950">
              Event visibility
            </legend>
            <div className="grid gap-3 md:grid-cols-3">
              {visibilityOptions.map((option) => (
                <label
                  className={`cursor-pointer rounded-xl border p-4 text-sm transition ${
                    values.visibility === option.value
                      ? "border-amber-300 bg-amber-50 text-stone-950"
                      : "border-stone-200 bg-white text-stone-700 hover:border-stone-300"
                  }`}
                  key={option.value}
                >
                  <input
                    checked={values.visibility === option.value}
                    className="sr-only"
                    name="visibility"
                    type="radio"
                    value={option.value}
                    onChange={() => updateValue("visibility", option.value)}
                  />
                  <span className="font-semibold">{option.label}</span>
                  <span className="mt-2 block leading-6 text-stone-600">
                    {option.description}
                  </span>
                </label>
              ))}
            </div>
          </fieldset>

          <div className="grid gap-4 sm:grid-cols-2">
            <TextField
              label="Title"
              name="title"
              placeholder="Rooftop harvest dinner"
              required
              value={values.title}
              onChange={updateValue}
            />
            <TextField
              label="Region"
              name="region"
              placeholder="Brooklyn, NY"
              required
              value={values.region}
              onChange={updateValue}
            />
            <TextField
              label="Date/time"
              name="dateTime"
              required
              type="datetime-local"
              value={values.dateTime}
              onChange={updateValue}
            />
            <TextField
              label="Guest count"
              name="guestCount"
              placeholder="12"
              required
              type="number"
              value={values.guestCount}
              onChange={updateValue}
            />
            <TextField
              label="Desired cuisine"
              name="desiredCuisine"
              placeholder="Modern Thai"
              required
              value={values.desiredCuisine}
              onChange={updateValue}
            />
            <TextField
              label="Budget range"
              name="budgetRange"
              placeholder="$90-$130 per guest"
              required
              value={values.budgetRange}
              onChange={updateValue}
            />
            <label className="space-y-2 text-sm font-medium">
              <span>Dining style</span>
              <select
                className="h-10 w-full rounded-md border border-stone-300 bg-white px-3 text-sm outline-none focus:border-stone-950"
                value={values.diningStyle}
                onChange={(event) =>
                  updateValue("diningStyle", event.currentTarget.value)
                }
              >
                {diningStyles.map((type) => (
                  <option key={type}>{type}</option>
                ))}
              </select>
            </label>
            <TextField
              label="Items chef should bring"
              name="chefShouldBring"
              placeholder="Knives, induction burner, specialty spices"
              required
              value={values.chefShouldBring}
              onChange={updateValue}
            />
          </div>

          <TextArea
            label="Available ingredients"
            name="availableIngredients"
            placeholder="Heirloom tomatoes, herbs, dry pasta, citrus"
            required
            value={values.availableIngredients}
            onChange={updateValue}
          />
          <TextArea
            label="Kitchen notes"
            name="kitchenNotes"
            placeholder="Gas range, small prep island, no outdoor grill, serving dishes available"
            required
            value={values.kitchenNotes}
            onChange={updateValue}
          />

          <div className="flex flex-col gap-3 border-t border-stone-100 pt-4 sm:flex-row">
            <SubmitButton pendingText="Creating event...">
              {isChefCreatedEvent ? "Create chef-hosted event" : "Create open event"}
            </SubmitButton>
            <Button type="button" variant="outline">
              Save draft
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}

type FieldName = keyof HostEventFormValues;

type FieldProps = {
  label: string;
  name: FieldName;
  onChange: (name: FieldName, value: string) => void;
  placeholder?: string;
  required?: boolean;
  type?: string;
  value: string;
};

function TextField({
  label,
  name,
  onChange,
  placeholder,
  required,
  type = "text",
  value,
}: FieldProps) {
  return (
    <label className="space-y-2 text-sm font-medium">
      <span>{label}</span>
      <input
        className="h-10 w-full rounded-md border border-stone-300 bg-white px-3 text-sm outline-none focus:border-stone-950"
        name={name}
        onChange={(event) => onChange(name, event.currentTarget.value)}
        placeholder={placeholder}
        required={required}
        type={type}
        value={value}
      />
    </label>
  );
}

function TextArea({
  label,
  name,
  onChange,
  placeholder,
  required,
  value,
}: FieldProps) {
  return (
    <label className="block space-y-2 text-sm font-medium">
      <span>{label}</span>
      <textarea
        className="min-h-28 w-full rounded-md border border-stone-300 bg-white px-3 py-2 text-sm outline-none focus:border-stone-950"
        name={name}
        onChange={(event) => onChange(name, event.currentTarget.value)}
        placeholder={placeholder}
        required={required}
        value={value}
      />
    </label>
  );
}
