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
  },
];

for (const user of users) {
  const passwordHash = await hash(user.password, 12);
  const dbUser = await prisma.user.upsert({
    where: { email: user.email },
    update: {
      city: user.city,
      displayName: user.displayName,
      firstName: user.firstName,
      lastName: user.lastName,
      name: user.displayName,
      passwordHash,
      state: user.state,
    },
    create: {
      city: user.city,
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
  });

  if (user.roles.includes("CHEF")) {
    await prisma.chefProfile.upsert({
      where: { userId: dbUser.id },
      update: {
        city: user.city,
        cuisines: ["Coastal Japanese", "Seasonal", "Private dining"],
        displayName: user.displayName,
      },
      create: {
        city: user.city,
        cuisines: ["Coastal Japanese", "Seasonal", "Private dining"],
        displayName: user.displayName,
        userId: dbUser.id,
      },
    });
  }

  if (user.roles.includes("HOST")) {
    await prisma.hostProfile.upsert({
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
  }
}

await prisma.$disconnect();
