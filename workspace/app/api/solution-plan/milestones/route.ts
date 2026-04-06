import { NextRequest, NextResponse } from "next/server";
import { readDealFile, writeDealFile } from "@/lib/filesystem";
import { parseSolutionPlan } from "@/lib/parsers/solution-plan";
import { serializeSolutionPlan } from "@/lib/serializers/solution-plan";
import type { Milestone } from "@/lib/data";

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
  const id = nextId("MS", data.timelineMilestones.milestones);

  const milestone: Milestone = {
    id,
    milestone: body.milestone,
    targetDate: body.targetDate,
    dependencies: body.dependencies ?? "",
    status: body.status ?? "Planned",
    modifiedBy: "SA",
  };

  data.timelineMilestones.milestones.push(milestone);
  data.timelineMilestones.modifiedBy = "SA";
  const secIdx = data.sections.findIndex((s) => s.number === 8);
  if (secIdx !== -1) data.sections[secIdx].modifiedBy = "SA";

  const newContent = serializeSolutionPlan(data);
  await writeDealFile(SP_FILE, newContent);

  return NextResponse.json(milestone, { status: 201 });
}
