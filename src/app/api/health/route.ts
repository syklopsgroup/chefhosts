import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET() {
  const startedAt = Date.now();
  let database = "ok";

  try {
    await prisma.$queryRaw`SELECT 1`;
  } catch {
    database = "error";
  }

  const status = database === "ok" ? 200 : 503;

  return NextResponse.json(
    {
      app: "ok",
      database,
      status: database === "ok" ? "ok" : "degraded",
      timestamp: new Date().toISOString(),
      uptimeMs: Date.now() - startedAt,
    },
    { status },
  );
}
