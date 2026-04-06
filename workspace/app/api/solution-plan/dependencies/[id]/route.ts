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
  const idx = data.dependencies.findIndex((d) => d.id === id);
  if (idx === -1) {
    return NextResponse.json(
      { error: `Dependency ${id} not found` },
      { status: 404 }
    );
  }

  const original = data.dependencies[idx];
  const updated = {
    ...original,
    dependency: body.dependency ?? original.dependency,
    type: body.type ?? original.type,
    owner: body.owner ?? original.owner,
    dueDate: body.dueDate ?? original.dueDate,
    status: body.status ?? original.status,
    modifiedBy: "SA" as const,
  };

  const auditEntries = diffAuditEntries(
    id,
    original as unknown as Record<string, unknown>,
    updated as unknown as Record<string, unknown>
  );

  data.dependencies[idx] = updated;
  const secIdx = data.sections.findIndex((s) => s.number === 10);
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
  const original = data.dependencies.find((d) => d.id === id);
  if (!original) {
    return NextResponse.json(
      { error: `Dependency ${id} not found` },
      { status: 404 }
    );
  }

  data.dependencies = data.dependencies.filter((d) => d.id !== id);

  const newContent = serializeSolutionPlan(data);
  await writeDealFile(SP_FILE, newContent);
  await appendAuditEntries(7, [
    {
      id,
      field: "_deleted",
      agentValue: original.dependency,
      saValue: "",
      timestamp: new Date().toISOString(),
    },
  ]);

  return NextResponse.json({ ok: true, deleted: id });
}
