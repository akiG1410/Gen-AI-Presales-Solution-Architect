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

  for (const field of ["probability", "impact"] as const) {
    if (body[field] !== undefined) {
      const v = Number(body[field]);
      if (!Number.isFinite(v) || v < 1 || v > 5) {
        return NextResponse.json({ error: `${field} must be 1-5` }, { status: 400 });
      }
    }
  }

  const content = await readDealFile(SP_FILE);
  if (!content) {
    return NextResponse.json({ error: "Solution plan file not found" }, { status: 404 });
  }

  const data = parseSolutionPlan(content);
  const idx = data.riskRegister.findIndex((r) => r.id === id);
  if (idx === -1) {
    return NextResponse.json({ error: `Risk ${id} not found` }, { status: 404 });
  }

  const original = data.riskRegister[idx];
  const newP = body.probability !== undefined ? Number(body.probability) : original.probability;
  const newI = body.impact !== undefined ? Number(body.impact) : original.impact;

  const updated = {
    ...original,
    description: body.description ?? original.description,
    category: body.category ?? original.category,
    probability: newP,
    impact: newI,
    score: newP * newI,
    mitigation: body.mitigation ?? original.mitigation,
    owner: body.owner ?? original.owner,
    status: body.status ?? original.status,
    modifiedBy: "SA" as const,
  };

  const auditEntries = diffAuditEntries(
    id,
    original as unknown as Record<string, unknown>,
    updated as unknown as Record<string, unknown>
  );

  data.riskRegister[idx] = updated;
  const secIdx = data.sections.findIndex((s) => s.number === 11);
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
    return NextResponse.json({ error: "Solution plan file not found" }, { status: 404 });
  }

  const data = parseSolutionPlan(content);
  const original = data.riskRegister.find((r) => r.id === id);
  if (!original) {
    return NextResponse.json({ error: `Risk ${id} not found` }, { status: 404 });
  }

  data.riskRegister = data.riskRegister.filter((r) => r.id !== id);
  const secIdx = data.sections.findIndex((s) => s.number === 11);
  if (secIdx !== -1) data.sections[secIdx].modifiedBy = "SA";

  const newContent = serializeSolutionPlan(data);
  await writeDealFile(SP_FILE, newContent);
  await appendAuditEntries(7, [
    {
      id,
      field: "_deleted",
      agentValue: original.description,
      saValue: "",
      timestamp: new Date().toISOString(),
    },
  ]);

  return NextResponse.json({ ok: true, deleted: id });
}
