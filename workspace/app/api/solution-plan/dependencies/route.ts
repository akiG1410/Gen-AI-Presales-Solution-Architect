import { NextRequest, NextResponse } from "next/server";
import { readDealFile, writeDealFile } from "@/lib/filesystem";
import { parseSolutionPlan } from "@/lib/parsers/solution-plan";
import { serializeSolutionPlan } from "@/lib/serializers/solution-plan";
import type { SPDependency } from "@/lib/data";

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

  const content = await readDealFile(SP_FILE);
  if (!content) {
    return NextResponse.json(
      { error: "Solution plan file not found" },
      { status: 404 }
    );
  }

  const data = parseSolutionPlan(content);
  const id = nextId("D", data.dependencies);

  const dependency: SPDependency = {
    id,
    dependency: body.dependency,
    type: body.type ?? "Internal",
    owner: body.owner ?? "",
    dueDate: body.dueDate ?? "",
    status: body.status ?? "Open",
    modifiedBy: "SA",
  };

  data.dependencies.push(dependency);
  const secIdx = data.sections.findIndex((s) => s.number === 10);
  if (secIdx !== -1) data.sections[secIdx].modifiedBy = "SA";

  const newContent = serializeSolutionPlan(data);
  await writeDealFile(SP_FILE, newContent);

  return NextResponse.json(dependency, { status: 201 });
}
