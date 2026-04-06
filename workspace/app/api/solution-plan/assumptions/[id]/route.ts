import { NextRequest, NextResponse } from "next/server";
import { readDealFile, writeDealFile } from "@/lib/filesystem";
import { parseSolutionPlan } from "@/lib/parsers/solution-plan";
import { serializeSolutionPlan } from "@/lib/serializers/solution-plan";
import { appendAuditEntries, diffAuditEntries } from "@/lib/audit";
import type { SPAssumption } from "@/lib/data";

export const dynamic = "force-dynamic";

const SP_FILE = "_psa-output/07-solution-plan.md";

const PREFIX_MAP: Record<string, "estimation" | "delivery" | "technical" | "general"> = {
  AE: "estimation",
  AD: "delivery",
  AT: "technical",
  AG: "general",
};

function getCategory(id: string) {
  const prefix = id.split("-")[0];
  return PREFIX_MAP[prefix] ?? null;
}

export async function PUT(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const { id } = await Promise.resolve(params);
  const body = await req.json();

  const category = getCategory(id);
  if (!category) {
    return NextResponse.json(
      { error: "Invalid assumption ID prefix. Expected AE-, AD-, AT-, or AG-" },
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
  const arr = data.assumptions[category] as SPAssumption[];
  const idx = arr.findIndex((a) => a.id === id);
  if (idx === -1) {
    return NextResponse.json(
      { error: `Assumption ${id} not found` },
      { status: 404 }
    );
  }

  const original = arr[idx];
  const updated: SPAssumption = {
    ...original,
    assumption: body.assumption ?? original.assumption,
    confidence: body.confidence ?? original.confidence,
    modifiedBy: "SA",
  };

  const auditEntries = diffAuditEntries(
    id,
    original as unknown as Record<string, unknown>,
    updated as unknown as Record<string, unknown>
  );

  arr[idx] = updated;
  data.assumptions.modifiedBy = "SA";
  const secIdx = data.sections.findIndex((s) => s.number === 9);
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

  const category = getCategory(id);
  if (!category) {
    return NextResponse.json(
      { error: "Invalid assumption ID prefix. Expected AE-, AD-, AT-, or AG-" },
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
  const arr = data.assumptions[category] as SPAssumption[];
  const original = arr.find((a) => a.id === id);
  if (!original) {
    return NextResponse.json(
      { error: `Assumption ${id} not found` },
      { status: 404 }
    );
  }

  data.assumptions[category] = arr.filter((a) => a.id !== id) as typeof arr;
  data.assumptions.modifiedBy = "SA";

  const newContent = serializeSolutionPlan(data);
  await writeDealFile(SP_FILE, newContent);
  await appendAuditEntries(7, [
    {
      id,
      field: "_deleted",
      agentValue: original.assumption,
      saValue: "",
      timestamp: new Date().toISOString(),
    },
  ]);

  return NextResponse.json({ ok: true, deleted: id });
}
