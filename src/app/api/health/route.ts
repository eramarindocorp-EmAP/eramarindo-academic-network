import { NextResponse } from "next/server";
import { appConfig } from "@/lib/config";
export const dynamic = "force-dynamic";
export async function GET() {
  return NextResponse.json({ status:"ok", service:"ean-web", environment:appConfig.environment, timestamp:new Date().toISOString() });
}
