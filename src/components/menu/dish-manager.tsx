"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import {
  addEventDish,
  type EventDishFormValues,
} from "@/lib/event-dishes";

const initialValues: EventDishFormValues = {
  name: "",
  description: "",
  courseType: "Starter",
  ingredients: "",
  photoPlaceholder: "",
  displayOrder: "",
};

const courseTypes = ["Starter", "Main", "Side", "Dessert", "Drink"];

export function DishManager({ eventId }: { eventId: string }) {
  const [values, setValues] = useState(initialValues);

  function updateValue(name: keyof EventDishFormValues, value: string) {
    setValues((current) => ({ ...current, [name]: value }));
  }

  function handleAddDish() {
    if (!values.name.trim()) {
      return;
    }

    addEventDish(eventId, values);
    setValues(initialValues);
  }

  return (
    <Card>
      <CardHeader>
        <h2 className="text-xl font-semibold text-stone-950">Add dish</h2>
        <p className="text-sm text-stone-600">
          Chef menu management for booked events. Photos are placeholders for
          now.
        </p>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <TextField
            label="Name"
            name="name"
            placeholder="Charred scallop toast"
            value={values.name}
            onChange={updateValue}
          />
          <label className="space-y-2 text-sm font-medium">
            <span>Course type</span>
            <select
              className="h-10 w-full rounded-md border border-stone-300 bg-white px-3 text-sm outline-none focus:border-stone-950"
              value={values.courseType}
              onChange={(event) =>
                updateValue("courseType", event.currentTarget.value)
              }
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
            value={values.photoPlaceholder}
            onChange={updateValue}
          />
          <TextField
            label="Display order"
            name="displayOrder"
            placeholder="1"
            type="number"
            value={values.displayOrder}
            onChange={updateValue}
          />
        </div>
        <TextArea
          label="Description"
          name="description"
          placeholder="A crisp opening bite with citrus and herbs."
          value={values.description}
          onChange={updateValue}
        />
        <TextArea
          label="Ingredients"
          name="ingredients"
          placeholder="Scallops, sourdough, yuzu, chives, olive oil"
          value={values.ingredients}
          onChange={updateValue}
        />
        <Button type="button" onClick={handleAddDish}>
          Add dish to event
        </Button>
      </CardContent>
    </Card>
  );
}

type FieldName = keyof EventDishFormValues;

type FieldProps = {
  label: string;
  name: FieldName;
  onChange: (name: FieldName, value: string) => void;
  placeholder: string;
  type?: string;
  value: string;
};

function TextField({
  label,
  name,
  onChange,
  placeholder,
  type = "text",
  value,
}: FieldProps) {
  return (
    <label className="block space-y-2 text-sm font-medium">
      <span>{label}</span>
      <input
        className="h-10 w-full rounded-md border border-stone-300 bg-white px-3 text-sm outline-none focus:border-stone-950"
        onChange={(event) => onChange(name, event.currentTarget.value)}
        placeholder={placeholder}
        type={type}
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
