import { NextRequest, NextResponse } from "next/server";
import { readDealFile, writeDealFile } from "@/lib/filesystem";
import { parseSolutionPlan } from "@/lib/parsers/solution-plan";
import { serializeSolutionPlan } from "@/lib/serializers/solution-plan";
import type { SPAssumption } from "@/lib/data";

export const dynamic = "force-dynamic";

const SP_FILE = "_psa-output/07-solution-plan.md";

const CATEGORY_PREFIX: Record<string, string> = {
  estimation: "AE",
  delivery: "AD",
  technical: "AT",
  general: "AG",
};

function nextId(prefix: string, items: { id: string }[]): string {
  let max = 0;
  for (const item of items) {
    const m = item.id.match(new RegExp(`^${prefix}-(\\d+)$`));
    if (m) max = Math.max(max, parseInt(m[1], 10));
  }
  return `${prefix}-${String(max + 1).padStart(2, "0")}`;
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const category = body.category as string;

  if (!CATEGORY_PREFIX[category]) {
    return NextResponse.json(
      { error: "category must be one of: estimation, delivery, technical, general" },
      { status: 400 }
    );
  }

  const content = await readDealFile(SP_FILE);
  if (!content) {
    return NextResponse.json(
      { error: "Solution plan file not found" },
      { status: 404 }
    );
  }

  const data = parseSolutionPlan(content);
  const prefix = CATEGORY_PREFIX[category];
  const arr = data.assumptions[category as keyof typeof data.assumptions] as SPAssumption[];
  const id = nextId(prefix, arr);

  const assumption: SPAssumption = {
    id,
    assumption: body.assumption,
    confidence: body.confidence ?? "Medium",
    modifiedBy: "SA",
  };

  arr.push(assumption);
  data.assumptions.modifiedBy = "SA";
  const secIdx = data.sections.findIndex((s) => s.number === 9);
  if (secIdx !== -1) data.sections[secIdx].modifiedBy = "SA";

  const newContent = serializeSolutionPlan(data);
  await writeDealFile(SP_FILE, newContent);

  return NextResponse.json(assumption, { status: 201 });
}
