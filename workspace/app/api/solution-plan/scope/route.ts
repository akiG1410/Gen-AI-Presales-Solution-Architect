import { NextRequest, NextResponse } from "next/server";
import { readDealFile, writeDealFile } from "@/lib/filesystem";
import { parseSolutionPlan } from "@/lib/parsers/solution-plan";
import { serializeSolutionPlan } from "@/lib/serializers/solution-plan";
import type { ScopeItem, ScopeExclusion, ScopeTBC } from "@/lib/data";

export const dynamic = "force-dynamic";

const SP_FILE = "_psa-output/07-solution-plan.md";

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
  const scopeType = body.type as string;

  if (!["inScope", "outOfScope", "tbc"].includes(scopeType)) {
    return NextResponse.json(
      { error: "type must be one of: inScope, outOfScope, tbc" },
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
  let newItem: ScopeItem | ScopeExclusion | ScopeTBC;

  if (scopeType === "inScope") {
    const id = nextId("IS", data.scopeStatement.inScope);
    newItem = {
      id,
      item: body.item,
      category: body.category,
      details: body.details,
      modifiedBy: "SA",
    } as ScopeItem;
    data.scopeStatement.inScope.push(newItem as ScopeItem);
  } else if (scopeType === "outOfScope") {
    const id = nextId("OS", data.scopeStatement.outOfScope);
    newItem = {
      id,
      exclusion: body.exclusion,
      rationale: body.rationale,
      modifiedBy: "SA",
    } as ScopeExclusion;
    data.scopeStatement.outOfScope.push(newItem as ScopeExclusion);
  } else {
    const id = nextId("TBC", data.scopeStatement.tbc);
    newItem = {
      id,
      item: body.item,
      dependency: body.dependency,
      targetResolution: body.targetResolution,
      modifiedBy: "SA",
    } as ScopeTBC;
    data.scopeStatement.tbc.push(newItem as ScopeTBC);
  }

  data.scopeStatement.modifiedBy = "SA";
  const secIdx = data.sections.findIndex((s) => s.number === 2);
  if (secIdx !== -1) data.sections[secIdx].modifiedBy = "SA";

  const newContent = serializeSolutionPlan(data);
  await writeDealFile(SP_FILE, newContent);

  return NextResponse.json(newItem, { status: 201 });
}
