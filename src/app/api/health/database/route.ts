import { NextResponse } from "next/server";
import { dbQuery } from "@/lib/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Database readiness probe.
 * Does not return connection details, database errors, or credentials.
 */
export async function GET() {
  try {
    await dbQuery("select 1");
    return NextResponse.json(
      { status: "ok", service: "ean-database", database: "reachable" },
      { status: 200 },
    );
  } catch {
    return NextResponse.json(
      { status: "unavailable", service: "ean-database", database: "unreachable" },
      { status: 503 },
    );
  }
}
