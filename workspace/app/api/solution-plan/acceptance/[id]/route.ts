import { NextRequest, NextResponse } from "next/server";
import { readDealFile, writeDealFile } from "@/lib/filesystem";
import { parseSolutionPlan } from "@/lib/parsers/solution-plan";
import { serializeSolutionPlan } from "@/lib/serializers/solution-plan";
import { appendAuditEntries, diffAuditEntries } from "@/lib/audit";

export const dynamic = "force-dynamic";

const SP_FILE = "_psa-output/07-solution-plan.md";

type AcceptanceArrayKey = "functional" | "performanceThresholds" | "nfrValidation" | "goNoGo" | "hypercareExit";

function getArrayKey(id: string): { key: AcceptanceArrayKey; indexBased: boolean } | null {
  if (id.startsWith("AC-")) return { key: "functional", indexBased: false };
  if (id.startsWith("GNG-")) return { key: "goNoGo", indexBased: false };
  if (id.startsWith("HE-")) return { key: "hypercareExit", indexBased: false };
  if (id.startsWith("PT-")) return { key: "performanceThresholds", indexBased: true };
  if (id.startsWith("NFR-")) return { key: "nfrValidation", indexBased: true };
  return null;
}

function parseIndex(id: string): number {
  const parts = id.split("-");
  return parseInt(parts[parts.length - 1], 10);
}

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

  // Special case: UAT process narrative
  if (id === "uat-process") {
    const original = { uatProcess: data.acceptanceCriteria.uatProcess };
    data.acceptanceCriteria.uatProcess = body.uatProcess;
    data.acceptanceCriteria.modifiedBy = "SA";
    const updated = { uatProcess: data.acceptanceCriteria.uatProcess };

    const auditEntries = diffAuditEntries("S14-uatProcess", original, updated);
    const newContent = serializeSolutionPlan(data);
    await writeDealFile(SP_FILE, newContent);
    if (auditEntries.length > 0) await appendAuditEntries(7, auditEntries);

    return NextResponse.json({ ok: true, uatProcess: data.acceptanceCriteria.uatProcess });
  }

  const info = getArrayKey(id);
  if (!info) {
    return NextResponse.json(
      { error: "Invalid acceptance ID prefix. Expected AC-, GNG-, HE-, PT-, or NFR-" },
      { status: 400 }
    );
  }

  const arr = data.acceptanceCriteria[info.key] as unknown as Record<string, unknown>[];

  let idx: number;
  if (info.indexBased) {
    idx = parseIndex(id);
    if (idx < 0 || idx >= arr.length) {
      return NextResponse.json(
        { error: `Acceptance item ${id} not found (index out of range)` },
        { status: 404 }
      );
    }
  } else {
    idx = arr.findIndex((item) => item.id === id);
    if (idx === -1) {
      return NextResponse.json(
        { error: `Acceptance item ${id} not found` },
        { status: 404 }
      );
    }
  }

  const original = arr[idx];
  const updated = { ...original, ...body, modifiedBy: "SA" };
  // Preserve original id for ID-bearing types
  if (!info.indexBased) updated.id = id;

  const auditEntries = diffAuditEntries(
    id,
    original as Record<string, unknown>,
    updated as Record<string, unknown>
  );

  arr[idx] = updated;
  data.acceptanceCriteria.modifiedBy = "SA";
  const secIdx = data.sections.findIndex((s) => s.number === 14);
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

  const info = getArrayKey(id);
  if (!info) {
    return NextResponse.json(
      { error: "Invalid acceptance ID prefix. Expected AC-, GNG-, HE-, PT-, or NFR-" },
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
  const arr = data.acceptanceCriteria[info.key] as unknown as Record<string, unknown>[];

  let idx: number;
  if (info.indexBased) {
    idx = parseIndex(id);
    if (idx < 0 || idx >= arr.length) {
      return NextResponse.json(
        { error: `Acceptance item ${id} not found (index out of range)` },
        { status: 404 }
      );
    }
  } else {
    idx = arr.findIndex((item) => item.id === id);
    if (idx === -1) {
      return NextResponse.json(
        { error: `Acceptance item ${id} not found` },
        { status: 404 }
      );
    }
  }

  const original = arr[idx];
  const agentValue = (original.criterion || original.useCase || original.metric || id) as string;

  arr.splice(idx, 1);
  data.acceptanceCriteria.modifiedBy = "SA";

  const newContent = serializeSolutionPlan(data);
  await writeDealFile(SP_FILE, newContent);
  await appendAuditEntries(7, [
    {
      id,
      field: "_deleted",
      agentValue,
      saValue: "",
      timestamp: new Date().toISOString(),
    },
  ]);

  return NextResponse.json({ ok: true, deleted: id });
}
