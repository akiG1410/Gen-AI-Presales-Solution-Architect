import { NextResponse } from "next/server";
import { readAuditLog } from "@/lib/audit";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const reqId = searchParams.get("reqId");

  const entries = await readAuditLog(2);
  const filtered = reqId ? entries.filter((e) => e.id === reqId) : entries;

  return NextResponse.json(filtered);
}
