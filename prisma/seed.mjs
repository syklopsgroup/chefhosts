import "dotenv/config";
import { PrismaClient } from "@prisma/client";
import { hash } from "bcryptjs";

const prisma = new PrismaClient();

const users = [
  {
    email: "admin@chefhosts.test",
    password: "password123",
    firstName: "Admin",
    lastName: "User",
    displayName: "Admin User",
    city: "New York",
    state: "NY",
    roles: ["ADMIN", "HOST", "CHEF"],
    cuisines: ["Modern American", "Operations"],
  },
  {
    email: "host@chefhosts.test",
    password: "password123",
    firstName: "Maya",
    lastName: "Chen",
    displayName: "Maya Chen",
    city: "Brooklyn",
    state: "NY",
    roles: ["HOST"],
    cuisines: [],
  },
  {
    email: "chef@chefhosts.test",
    password: "password123",
    firstName: "Leo",
    lastName: "Ramirez",
    displayName: "Leo Ramirez",
    city: "Brooklyn",
    state: "NY",
    roles: ["HOST", "CHEF"],
    cuisines: ["Coastal Japanese", "Mexican seafood", "Seasonal"],
  },
  {
    email: "chef2@chefhosts.test",
    password: "password123",
    firstName: "Noor",
    lastName: "Haddad",
    displayName: "Noor Haddad",
    city: "Los Angeles",
    state: "CA",
    roles: ["HOST", "CHEF"],
    cuisines: ["Levantine", "Wood-fired", "Vegetable-forward"],
  },
  {
    email: "guest@chefhosts.test",
    password: "password123",
    firstName: "Guest",
    lastName: "Diner",
    displayName: "Guest Diner",
    city: "Los Angeles",
    state: "CA",
    roles: ["HOST"],
    cuisines: [],
  },
];

await clearMarketplace();

const saved = new Map();

for (const user of users) {
  const passwordHash = await hash(user.password, 12);
  const dbUser = await prisma.user.upsert({
    where: { email: user.email },
    update: {
      city: user.city,
      cuisineSpecialties: user.cuisines,
      displayName: user.displayName,
      firstName: user.firstName,
      lastName: user.lastName,
      name: user.displayName,
      passwordHash,
      state: user.state,
    },
    create: {
      city: user.city,
      cuisineSpecialties: user.cuisines,
      displayName: user.displayName,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      name: user.displayName,
      passwordHash,
      state: user.state,
    },
  });

  await prisma.userRole.deleteMany({ where: { userId: dbUser.id } });
  await prisma.userRole.createMany({
    data: user.roles.map((role) => ({ role, userId: dbUser.id })),
    skipDuplicates: true,
  });

  const hostProfile = await prisma.hostProfile.upsert({
    where: { userId: dbUser.id },
    update: {
      city: user.city,
      displayName: user.displayName,
      kitchenDetails: "Warm home kitchen with room for chef prep.",
    },
    create: {
      city: user.city,
      displayName: user.displayName,
      kitchenDetails: "Warm home kitchen with room for chef prep.",
      userId: dbUser.id,
    },
  });

  let chefProfile = null;

  if (user.roles.includes("CHEF")) {
    chefProfile = await prisma.chefProfile.upsert({
      where: { userId: dbUser.id },
      update: {
        bio: `${user.displayName} cooks warm, premium private dining menus for ChefHosts events.`,
        city: user.city,
        cuisines: user.cuisines,
        displayName: user.displayName,
        hourlyRateCents: user.email === "chef2@chefhosts.test" ? 12500 : 11000,
      },
      create: {
        bio: `${user.displayName} cooks warm, premium private dining menus for ChefHosts events.`,
        city: user.city,
        cuisines: user.cuisines,
        displayName: user.displayName,
        hourlyRateCents: user.email === "chef2@chefhosts.test" ? 12500 : 11000,
        userId: dbUser.id,
      },
    });
  }

  saved.set(user.email, { user: dbUser, hostProfile, chefProfile });
}

const maya = saved.get("host@chefhosts.test");
const leo = saved.get("chef@chefhosts.test");
const noor = saved.get("chef2@chefhosts.test");
const guest = saved.get("guest@chefhosts.test");

const echo = await prisma.event.create({
  data: {
    acceptingChefInterests: false,
    agreedIngredients: undefined,
    availableIngredients: "Dayboat scallops, market greens, citrus, rice",
    budgetRange: "$95-$130 per guest",
    chefProfileId: leo.chefProfile.id,
    chefShouldBring: "Knives, sauces, plating tools, printed menu cards",
    city: "Brooklyn",
    createdByRole: "HOST",
    cuisine: "Coastal Japanese",
    description:
      "A premium seafood counter dinner built around local market ingredients.",
    diningStyle: "Tasting menu",
    eventDate: daysFromNow(14),
    eventType: "HOST_EVENT",
    hostProfileId: maya.hostProfile.id,
    kitchenNotes: "Gas range, generous counter, no outdoor grill.",
    ownerId: maya.user.id,
    paymentStatus: "PENDING",
    payoutStatus: "PENDING_MOCK",
    pricePerSeatCents: 12500,
    seats: 8,
    status: "BOOKED",
    title: "Greenpoint Seafood Counter",
  },
});

const openEvent = await prisma.event.create({
  data: {
    acceptingChefInterests: true,
    availableIngredients: "Heirloom tomatoes, herbs, dry pasta, citrus",
    budgetRange: "$90-$120 per guest",
    chefShouldBring: "Knives, finishing ingredients, specialty tools",
    city: "Brooklyn",
    createdByRole: "HOST",
    cuisine: "Modern Mediterranean",
    description:
      "Rooftop harvest dinner seeking a chef for a relaxed seasonal menu.",
    diningStyle: "Private dinner",
    eventDate: daysFromNow(28),
    eventType: "HOST_EVENT",
    hostProfileId: maya.hostProfile.id,
    kitchenNotes: "Small prep island, elevator building, serving dishes available.",
    ownerId: maya.user.id,
    pricePerSeatCents: 10500,
    seats: 10,
    status: "OPEN",
    title: "Rooftop Harvest Dinner",
  },
});

const chefHosted = await prisma.event.create({
  data: {
    acceptingChefInterests: false,
    availableIngredients: "Chef-sourced mezze, vegetables, lamb, flatbread",
    budgetRange: "$85 per guest",
    chefProfileId: noor.chefProfile.id,
    chefShouldBring: "Full menu, specialty equipment, serviceware",
    city: "Los Angeles",
    createdByRole: "CHEF",
    cuisine: "Levantine",
    description:
      "Chef-hosted supper club showcasing wood-fired Levantine dishes.",
    diningStyle: "Supper club",
    eventDate: daysFromNow(21),
    eventType: "CHEF_CREATED_EVENT",
    hostProfileId: noor.hostProfile.id,
    kitchenNotes: "Chef-hosted venue with production kitchen.",
    ownerId: noor.user.id,
    pricePerSeatCents: 8500,
    seats: 12,
    status: "OPEN",
    title: "Noor's Levantine Table",
  },
});

const interest = await prisma.eventInterest.create({
  data: {
    chefProfileId: noor.chefProfile.id,
    eventId: openEvent.id,
    note: [
      "Proposed menu: Tomato fattoush, saffron chicken, pistachio labneh tart",
      "Estimated price: $108 per guest",
      "Chef brings: Spice blends, plating tools, dessert components",
      "Host provides: Clear counter, plates, glassware, trash bags",
      "I can keep service family-style and adapt around the rooftop setup.",
    ].join("\n\n"),
    status: "PENDING",
    userId: noor.user.id,
  },
});

const acceptedInterest = await prisma.eventInterest.create({
  data: {
    chefProfileId: leo.chefProfile.id,
    eventId: echo.id,
    note: [
      "Proposed menu: Scallop toast, hand rolls, citrus custard",
      "Estimated price: $125 per guest",
      "Chef brings: Knives, sauces, plating tools",
      "Host provides: Counter space, serving plates, access two hours before",
    ].join("\n\n"),
    status: "ACCEPTED",
    userId: leo.user.id,
  },
});

const deal = await prisma.deal.create({
  data: {
    agreedFeeCents: 100000,
    agreedIngredients: "Dayboat scallops, market greens, citrus, rice",
    agreedMenu: "Scallop toast, hand rolls, citrus custard",
    chefProfileId: leo.chefProfile.id,
    chefResponsibilities: "Chef brings knives, sauces, plating tools, and printed menus.",
    eventId: echo.id,
    eventInterestId: acceptedInterest.id,
    hostProfileId: maya.hostProfile.id,
    hostResponsibilities: "Host provides counter space, plates, and event access.",
    paymentStatus: "PENDING",
    payoutStatus: "PENDING_MOCK",
    proposedFeeCents: 100000,
    proposedMenu: "Scallop toast, hand rolls, citrus custard",
    status: "AGREED",
  },
});

const dishes = await prisma.$transaction([
  prisma.dish.create({
    data: {
      chefProfileId: leo.chefProfile.id,
      courseType: "Starter",
      description: "Crisp toast with scallop, yuzu, and chive.",
      displayOrder: 1,
      eventId: echo.id,
      imageUrl: "Bright plated seafood bite",
      ingredients: "Scallops, sourdough, yuzu, chives",
      name: "Charred scallop toast",
    },
  }),
  prisma.dish.create({
    data: {
      chefProfileId: leo.chefProfile.id,
      courseType: "Main",
      description: "Hand rolls with seasoned rice and market fish.",
      displayOrder: 2,
      eventId: echo.id,
      imageUrl: "Hand roll platter",
      ingredients: "Rice, nori, market fish, cucumber",
      name: "Market fish hand rolls",
    },
  }),
  prisma.dish.create({
    data: {
      chefProfileId: noor.chefProfile.id,
      courseType: "Main",
      description: "Wood-fired vegetables with tahini and herbs.",
      displayOrder: 1,
      eventId: chefHosted.id,
      imageUrl: "Colorful vegetable platter",
      ingredients: "Carrots, squash, tahini, mint",
      name: "Ember vegetables",
    },
  }),
]);

const invite = await prisma.eventInvite.create({
  data: {
    email: guest.user.email,
    eventId: echo.id,
    invitedByUserId: maya.user.id,
    inviteToken: "invite_echo_guest",
    status: "ACCEPTED",
    acceptedAt: new Date(),
  },
});

await prisma.eventGuest.create({
  data: {
    attendanceStatus: "ACCEPTED",
    eventId: echo.id,
    guestEmail: guest.user.email,
    guestName: guest.user.displayName,
    hasRated: true,
    inviteId: invite.id,
    userId: guest.user.id,
  },
});

for (const dish of dishes.slice(0, 2)) {
  await prisma.guestDishRating.create({
    data: {
      comment:
        dish.displayOrder === 1
          ? "Beautiful first bite with real finesse."
          : "Generous, fun, and perfectly paced.",
      creativity: 5,
      dishId: dish.id,
      eventId: echo.id,
      guestId: guest.user.id,
      overall: 5,
      presentation: 5,
      rating: 5,
      taste: 5,
    },
  });
}

await prisma.guestChefRating.create({
  data: {
    chefProfileId: leo.chefProfile.id,
    comment: "Leo was calm, generous, and made the dinner feel special.",
    eventId: echo.id,
    guestId: guest.user.id,
    interaction: 5,
    overallExperience: 5,
    professionalism: 5,
    rating: 5,
    timing: 5,
  },
});

await prisma.chefHostRating.create({
  data: {
    chefProfileId: leo.chefProfile.id,
    chefUserId: leo.user.id,
    comment: "Maya had ingredients organized and the kitchen was spotless.",
    communication: 5,
    eventId: echo.id,
    guestBehavior: 5,
    hostProfileId: maya.hostProfile.id,
    hostUserId: maya.user.id,
    ingredientReadiness: 5,
    kitchenCleanliness: 5,
    overallHostingExperience: 5,
    rating: 5,
  },
});

console.log("Seeded ChefHosts marketplace data", {
  deal: deal.id,
  events: [echo.id, openEvent.id, chefHosted.id],
  interest: interest.id,
});

await prisma.$disconnect();

async function clearMarketplace() {
  await prisma.message.deleteMany();
  await prisma.chefHostRating.deleteMany();
  await prisma.guestChefRating.deleteMany();
  await prisma.guestDishRating.deleteMany();
  await prisma.dish.deleteMany();
  await prisma.deal.deleteMany();
  await prisma.eventInterest.deleteMany();
  await prisma.eventGuest.deleteMany();
  await prisma.eventInvite.deleteMany();
  await prisma.event.deleteMany();
}

function daysFromNow(days) {
  const date = new Date();
  date.setDate(date.getDate() + days);
  date.setHours(19, 0, 0, 0);
  return date;
}
