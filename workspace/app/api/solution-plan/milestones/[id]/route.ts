import { NextRequest, NextResponse } from "next/server";
import { readDealFile, writeDealFile } from "@/lib/filesystem";
import { parseSolutionPlan } from "@/lib/parsers/solution-plan";
import { serializeSolutionPlan } from "@/lib/serializers/solution-plan";
import { appendAuditEntries, diffAuditEntries } from "@/lib/audit";

export const dynamic = "force-dynamic";

const SP_FILE = "_psa-output/07-solution-plan.md";

export async function PUT(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const { id } = await Promise.resolve(params);
  const body = await req.json();

  const content = await readDealFile(SP_FILE);
  if (!content) {
    return NextResponse.json(
      { error: "Solution plan file not found" },
      { status: 404 }
    );
  }

  const data = parseSolutionPlan(content);

  // Special case: update critical path
  if (id === "critical-path") {
    const original = { criticalPath: data.timelineMilestones.criticalPath };
    data.timelineMilestones.criticalPath = body.criticalPath;
    data.timelineMilestones.modifiedBy = "SA";
    const updated = { criticalPath: data.timelineMilestones.criticalPath };

    const auditEntries = diffAuditEntries("S8-criticalPath", original, updated);
    const newContent = serializeSolutionPlan(data);
    await writeDealFile(SP_FILE, newContent);
    if (auditEntries.length > 0) await appendAuditEntries(7, auditEntries);

    return NextResponse.json({ ok: true, criticalPath: data.timelineMilestones.criticalPath });
  }

  const idx = data.timelineMilestones.milestones.findIndex((m) => m.id === id);
  if (idx === -1) {
    return NextResponse.json(
      { error: `Milestone ${id} not found` },
      { status: 404 }
    );
  }

  const original = data.timelineMilestones.milestones[idx];
  const updated = {
    ...original,
    milestone: body.milestone ?? original.milestone,
    targetDate: body.targetDate ?? original.targetDate,
    dependencies: body.dependencies ?? original.dependencies,
    status: body.status ?? original.status,
    modifiedBy: "SA" as const,
  };

  const auditEntries = diffAuditEntries(
    id,
    original as unknown as Record<string, unknown>,
    updated as unknown as Record<string, unknown>
  );

  data.timelineMilestones.milestones[idx] = updated;
  data.timelineMilestones.modifiedBy = "SA";
  const secIdx = data.sections.findIndex((s) => s.number === 8);
  if (secIdx !== -1) data.sections[secIdx].modifiedBy = "SA";

  const newContent = serializeSolutionPlan(data);
  await writeDealFile(SP_FILE, newContent);
  if (auditEntries.length > 0) await appendAuditEntries(7, auditEntries);

  return NextResponse.json({ ok: true, updated });
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: { id: string } }
) {
  const { id } = await Promise.resolve(params);

  const content = await readDealFile(SP_FILE);
  if (!content) {
    return NextResponse.json(
      { error: "Solution plan file not found" },
      { status: 404 }
    );
  }

  const data = parseSolutionPlan(content);
  const original = data.timelineMilestones.milestones.find((m) => m.id === id);
  if (!original) {
    return NextResponse.json(
      { error: `Milestone ${id} not found` },
      { status: 404 }
    );
  }

  data.timelineMilestones.milestones = data.timelineMilestones.milestones.filter(
    (m) => m.id !== id
  );
  data.timelineMilestones.modifiedBy = "SA";

  const newContent = serializeSolutionPlan(data);
  await writeDealFile(SP_FILE, newContent);
  await appendAuditEntries(7, [
    {
      id,
      field: "_deleted",
      agentValue: original.milestone,
      saValue: "",
      timestamp: new Date().toISOString(),
    },
  ]);

  return NextResponse.json({ ok: true, deleted: id });
}
