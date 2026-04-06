import { NextResponse } from "next/server";
import { readDealFile } from "@/lib/filesystem";
import { parseEngagementContext } from "@/lib/parsers/engagement-context";

export const dynamic = "force-dynamic";

export async function GET() {
  const content = await readDealFile("_psa-state/engagement-context.md");
  if (!content) {
    return NextResponse.json(
      { error: "engagement-context.md not found. Is DEAL_ROOT set correctly?" },
      { status: 404 }
    );
  }
  const context = parseEngagementContext(content);
  return NextResponse.json(context);
}
