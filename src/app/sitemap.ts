import type { MetadataRoute } from "next";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = getAppUrl();
  const now = new Date();
  const routes: MetadataRoute.Sitemap = [
    route(baseUrl, "", now, "daily", 1),
    route(baseUrl, "/chefs", now, "daily", 0.8),
    route(baseUrl, "/events", now, "daily", 0.8),
    route(baseUrl, "/login", now, "monthly", 0.3),
    route(baseUrl, "/signup", now, "monthly", 0.5),
  ];

  try {
    const [publicEvents, chefs] = await Promise.all([
      prisma.event.findMany({
        orderBy: { updatedAt: "desc" },
        select: { id: true, updatedAt: true },
        where: { visibility: "PUBLIC" },
      }),
      prisma.chefProfile.findMany({
        orderBy: { updatedAt: "desc" },
        select: { updatedAt: true, userId: true },
      }),
    ]);

    routes.push(
      ...publicEvents.map((event) =>
        route(baseUrl, `/events/${event.id}`, event.updatedAt, "weekly", 0.7),
      ),
      ...chefs.map((chef) =>
        route(baseUrl, `/chefs/${chef.userId}`, chef.updatedAt, "weekly", 0.6),
      ),
    );
  } catch {
    return routes;
  }

  return routes;
}

function route(
  baseUrl: string,
  path: string,
  lastModified: Date,
  changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"],
  priority: number,
) {
  return {
    url: `${baseUrl}${path}`,
    lastModified,
    changeFrequency,
    priority,
  };
}

function getAppUrl() {
  return (
    process.env.NEXT_PUBLIC_APP_URL?.replace(/\/$/, "") ||
    process.env.AUTH_URL?.replace(/\/$/, "") ||
    process.env.NEXTAUTH_URL?.replace(/\/$/, "") ||
    "http://localhost:3000"
  );
}
