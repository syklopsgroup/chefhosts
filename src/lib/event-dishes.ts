import { getHostEvent, getSeedHostEvents } from "@/lib/host-events";

export type EventDishFormValues = {
  name: string;
  description: string;
  courseType: string;
  ingredients: string;
  photoPlaceholder: string;
  displayOrder: string;
};

export type EventDish = {
  id: string;
  eventId: string;
  name: string;
  description: string;
  courseType: string;
  ingredients: string;
  photoPlaceholder: string;
  displayOrder: number;
};

const STORAGE_KEY = "chefhosts.eventDishes";

const seedEventDishes: EventDish[] = getSeedHostEvents().flatMap((event) =>
  event.dishes.map((dish, index) => ({
    id: `dish_${event.id}_${index}`,
    eventId: event.id,
    name: dish,
    description: `${dish} prepared for ${event.title}.`,
    courseType: getCourseType(index),
    ingredients: event.availableIngredients,
    photoPlaceholder: "Warm plated dish photo placeholder",
    displayOrder: index + 1,
  })),
);

export function readStoredEventDishes() {
  if (typeof window === "undefined") {
    return [];
  }

  try {
    const rawDishes = window.localStorage.getItem(STORAGE_KEY);
    return rawDishes ? (JSON.parse(rawDishes) as EventDish[]) : [];
  } catch {
    return [];
  }
}

export function getEventDishes(eventId: string) {
  const storedDishes = readStoredEventDishes().filter(
    (dish) => dish.eventId === eventId,
  );
  const seededDishes = seedEventDishes.filter((dish) => dish.eventId === eventId);

  if (seededDishes.length === 0 && storedDishes.length === 0) {
    const event = getHostEvent(eventId);

    return (
      event?.dishes.map((dish, index) => ({
        id: `dish_${event.id}_${index}`,
        eventId: event.id,
        name: dish,
        description: `${dish} from the chef's working menu.`,
        courseType: getCourseType(index),
        ingredients: event.availableIngredients,
        photoPlaceholder: "Dish photo placeholder",
        displayOrder: index + 1,
      })) ?? []
    );
  }

  return [...storedDishes, ...seededDishes].sort(
    (first, second) => first.displayOrder - second.displayOrder,
  );
}

export function addEventDish(eventId: string, values: EventDishFormValues) {
  const displayOrder = Number.parseInt(values.displayOrder, 10);
  const dish: EventDish = {
    id: `dish_${Date.now()}`,
    eventId,
    name: values.name,
    description: values.description,
    courseType: values.courseType,
    ingredients: values.ingredients,
    photoPlaceholder: values.photoPlaceholder || "Dish photo placeholder",
    displayOrder: Number.isNaN(displayOrder) ? getEventDishes(eventId).length + 1 : displayOrder,
  };

  window.localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify([dish, ...readStoredEventDishes()]),
  );
  window.dispatchEvent(new Event("chefhosts:event-dishes"));

  return dish;
}

function getCourseType(index: number) {
  if (index === 0) {
    return "Starter";
  }

  if (index === 1) {
    return "Main";
  }

  return "Dessert";
}
