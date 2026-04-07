import { NextRequest, NextResponse } from "next/server";
import { readDealFile, writeDealFile } from "@/lib/filesystem";
import { parseEstimation } from "@/lib/parsers/estimation";
import { serializeEstimation } from "@/lib/serializers/estimation";
import { appendAuditEntries, diffAuditEntries } from "@/lib/audit";

export const dynamic = "force-dynamic";

const EST_FILE = "_psa-output/05-estimation.md";

/** Map average score → tier label */
function deriveTier(avg: number): string {
  if (avg < 1.5) return "Simple";
  if (avg < 2.5) return "Medium";
  if (avg < 3.5) return "Complex";
  return "Very Complex";
}

/** Map average score → base complexity multiplier */
function deriveBaseMultiplier(avg: number): number {
  if (avg < 1.5) return 1.0;
  if (avg < 2.5) return 2.0;
  if (avg < 3.5) return 3.0;
  return 4.0;
}

export async function PUT(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const { id } = await Promise.resolve(params);
  const body = await req.json();

  if (body.score !== undefined) {
    const s = Number(body.score);
    if (!Number.isFinite(s) || s < 1 || s > 4) {
      return NextResponse.json({ error: "score must be 1-4" }, { status: 400 });
    }
    body.score = s;
  }

  const content = await readDealFile(EST_FILE);
  if (!content) {
    return NextResponse.json({ error: "Estimation file not found" }, { status: 404 });
  }

  const data = parseEstimation(content);
  const idx = data.complexityScores.findIndex((s) => s.id === id);
  if (idx === -1) {
    return NextResponse.json({ error: "Complexity score not found" }, { status: 404 });
  }

  const original = data.complexityScores[idx];
  const updated = {
    ...original,
    score: body.score ?? original.score,
    tier: body.tier ?? original.tier,
    rationale: body.rationale ?? original.rationale,
    modifiedBy: "SA" as const,
  };

  // Audit
  const auditEntries = diffAuditEntries(
    id,
    original as unknown as Record<string, unknown>,
    updated as unknown as Record<string, unknown>
  );

  data.complexityScores[idx] = updated;

  // Cascade: recompute average → tier → multiplier → composite
  const avg =
    data.complexityScores.reduce((sum, s) => sum + s.score, 0) /
    data.complexityScores.length;
  const roundedAvg = Math.round(avg * 10) / 10;

  data.averageScore = roundedAvg;
  data.overallTier = deriveTier(roundedAvg);
  data.baseComplexityMultiplier = deriveBaseMultiplier(roundedAvg);

  // Update metadata complexity tier
  data.metadata.complexityTier = data.overallTier;

  // Recompute composite
  data.compositeMultiplier = {
    complexityMultiplier: data.baseComplexityMultiplier,
    adjustmentProduct: data.compositeMultiplier.adjustmentProduct,
    compositeMultiplier:
      Math.round(data.baseComplexityMultiplier * data.compositeMultiplier.adjustmentProduct * 100) / 100,
  };

  const newContent = serializeEstimation(data);
  await writeDealFile(EST_FILE, newContent);
  if (auditEntries.length > 0) {
    await appendAuditEntries(5, auditEntries);
  }

  return NextResponse.json({ ok: true, data });
}
