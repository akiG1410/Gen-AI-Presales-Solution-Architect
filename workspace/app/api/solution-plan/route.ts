import { NextResponse } from "next/server";
import { readDealFile } from "@/lib/filesystem";
import { parseSolutionPlan } from "@/lib/parsers/solution-plan";

export const dynamic = "force-dynamic";

const SP_FILE = "_psa-output/07-solution-plan.md";

export async function GET() {
  const content = await readDealFile(SP_FILE);
  if (!content) {
    return NextResponse.json(
      { error: "Solution plan file not found" },
      { status: 404 }
    );
  }
  const data = parseSolutionPlan(content);
  return NextResponse.json(data);
}
