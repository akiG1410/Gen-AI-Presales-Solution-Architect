import { NextRequest, NextResponse } from "next/server";
import { readDealFile, writeDealFile } from "@/lib/filesystem";
import { parseEstimation } from "@/lib/parsers/estimation";
import { serializeEstimation } from "@/lib/serializers/estimation";
import { appendAuditEntries, diffAuditEntries } from "@/lib/audit";
import type { AdjustmentLevel } from "@/lib/data";

export const dynamic = "force-dynamic";

const EST_FILE = "_psa-output/05-estimation.md";

const VALID_LEVELS: AdjustmentLevel[] = ["Low", "Nominal", "High", "Very High"];

export async function PUT(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const { id } = await Promise.resolve(params);
  const body = await req.json();

  const content = await readDealFile(EST_FILE);
  if (!content) {
    return NextResponse.json({ error: "Estimation file not found" }, { status: 404 });
  }

  const data = parseEstimation(content);
  const idx = data.adjustmentMultipliers.findIndex((m) => m.id === id);
  if (idx === -1) {
    return NextResponse.json({ error: "Adjustment multiplier not found" }, { status: 404 });
  }

  const original = data.adjustmentMultipliers[idx];
  const updated = {
    ...original,
    level: VALID_LEVELS.includes(body.level) ? (body.level as AdjustmentLevel) : original.level,
    multiplier: body.multiplier ?? original.multiplier,
    rationale: body.rationale ?? original.rationale,
    modifiedBy: "SA" as const,
  };

  // Audit
  const auditEntries = diffAuditEntries(
    id,
    original as unknown as Record<string, unknown>,
    updated as unknown as Record<string, unknown>
  );

  data.adjustmentMultipliers[idx] = updated;

  // Recompute adjustment product (product of all multiplier values)
  const adjustmentProduct =
    Math.round(
      data.adjustmentMultipliers.reduce((prod, m) => prod * m.multiplier, 1) * 100
    ) / 100;

  // Recompute composite
  const compositeMultiplier =
    Math.round(data.baseComplexityMultiplier * adjustmentProduct * 100) / 100;

  data.compositeMultiplier = {
    complexityMultiplier: data.baseComplexityMultiplier,
    adjustmentProduct,
    compositeMultiplier,
  };

  const newContent = serializeEstimation(data);
  await writeDealFile(EST_FILE, newContent);
  if (auditEntries.length > 0) {
    await appendAuditEntries(5, auditEntries);
  }

  return NextResponse.json({ ok: true, data });
}
