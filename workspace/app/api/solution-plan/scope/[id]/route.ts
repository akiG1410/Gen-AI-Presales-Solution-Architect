import { NextRequest, NextResponse } from "next/server";
import { readDealFile, writeDealFile } from "@/lib/filesystem";
import { parseSolutionPlan } from "@/lib/parsers/solution-plan";
import { serializeSolutionPlan } from "@/lib/serializers/solution-plan";
import { appendAuditEntries, diffAuditEntries } from "@/lib/audit";

export const dynamic = "force-dynamic";

const SP_FILE = "_psa-output/07-solution-plan.md";

function getScopeArray(id: string) {
  if (id.startsWith("IS-")) return "inScope" as const;
  if (id.startsWith("OS-")) return "outOfScope" as const;
  if (id.startsWith("TBC-")) return "tbc" as const;
  return null;
}

export async function PUT(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const { id } = await Promise.resolve(params);
  const body = await req.json();

  const arrayKey = getScopeArray(id);
  if (!arrayKey) {
    return NextResponse.json(
      { error: "Invalid scope ID prefix. Expected IS-, OS-, or TBC-" },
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
  const arr = data.scopeStatement[arrayKey] as { id: string; modifiedBy: string }[];
  const idx = arr.findIndex((item) => item.id === id);
  if (idx === -1) {
    return NextResponse.json(
      { error: `Scope item ${id} not found` },
      { status: 404 }
    );
  }

  const original = { ...arr[idx] };
  const updated = { ...arr[idx], ...body, id, modifiedBy: "SA" as const };
  arr[idx] = updated;

  data.scopeStatement.modifiedBy = "SA";
  const secIdx = data.sections.findIndex((s) => s.number === 2);
  if (secIdx !== -1) data.sections[secIdx].modifiedBy = "SA";

  const auditEntries = diffAuditEntries(
    id,
    original as unknown as Record<string, unknown>,
    updated as unknown as Record<string, unknown>
  );

  const newContent = serializeSolutionPlan(data);
  await writeDealFile(SP_FILE, newContent);
  if (auditEntries.length > 0) {
    await appendAuditEntries(7, auditEntries);
  }

  return NextResponse.json({ ok: true, updated });
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: { id: string } }
) {
  const { id } = await Promise.resolve(params);

  const arrayKey = getScopeArray(id);
  if (!arrayKey) {
    return NextResponse.json(
      { error: "Invalid scope ID prefix. Expected IS-, OS-, or TBC-" },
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
  const arr = data.scopeStatement[arrayKey] as { id: string }[];
  const original = arr.find((item) => item.id === id);
  if (!original) {
    return NextResponse.json(
      { error: `Scope item ${id} not found` },
      { status: 404 }
    );
  }

  // Get primary text field for audit
  const agentValue = arrayKey === "outOfScope"
    ? (original as unknown as Record<string, string>).exclusion
    : (original as unknown as Record<string, string>).item;

  if (arrayKey === "inScope") {
    data.scopeStatement.inScope = data.scopeStatement.inScope.filter((item) => item.id !== id);
  } else if (arrayKey === "outOfScope") {
    data.scopeStatement.outOfScope = data.scopeStatement.outOfScope.filter((item) => item.id !== id);
  } else {
    data.scopeStatement.tbc = data.scopeStatement.tbc.filter((item) => item.id !== id);
  }

  data.scopeStatement.modifiedBy = "SA";
  const secIdx = data.sections.findIndex((s) => s.number === 2);
  if (secIdx !== -1) data.sections[secIdx].modifiedBy = "SA";

  const newContent = serializeSolutionPlan(data);
  await writeDealFile(SP_FILE, newContent);
  await appendAuditEntries(7, [
    {
      id,
      field: "_deleted",
      agentValue: agentValue || id,
      saValue: "",
      timestamp: new Date().toISOString(),
    },
  ]);

  return NextResponse.json({ ok: true, deleted: id });
}
