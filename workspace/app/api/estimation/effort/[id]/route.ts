import { NextRequest, NextResponse } from "next/server";
import { readDealFile, writeDealFile } from "@/lib/filesystem";
import { parseEstimation } from "@/lib/parsers/estimation";
import { serializeEstimation } from "@/lib/serializers/estimation";
import { appendAuditEntries, diffAuditEntries } from "@/lib/audit";

export const dynamic = "force-dynamic";

const EST_FILE = "_psa-output/05-estimation.md";

export async function PUT(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const { id } = await Promise.resolve(params);
  const body = await req.json();

  if (body.saOverridePD !== undefined && body.saOverridePD !== null) {
    const v = Number(body.saOverridePD);
    if (!Number.isFinite(v) || v < 0) {
      return NextResponse.json({ error: "saOverridePD must be a non-negative number" }, { status: 400 });
    }
    body.saOverridePD = v;
  }

  const content = await readDealFile(EST_FILE);
  if (!content) {
    return NextResponse.json({ error: "Estimation file not found" }, { status: 404 });
  }

  const data = parseEstimation(content);
  const idx = data.effortEntries.findIndex((e) => e.id === id);
  if (idx === -1) {
    return NextResponse.json({ error: "Effort entry not found" }, { status: 404 });
  }

  const original = data.effortEntries[idx];
  const updated = {
    ...original,
    saOverridePD: body.saOverridePD !== undefined ? body.saOverridePD : original.saOverridePD,
    notes: body.notes ?? original.notes,
    modifiedBy: "SA" as const,
  };

  // Audit
  const auditEntries = diffAuditEntries(
    id,
    original as unknown as Record<string, unknown>,
    updated as unknown as Record<string, unknown>
  );

  data.effortEntries[idx] = updated;

  // Recompute effort totals
  const baseMin = data.effortEntries.reduce((sum, e) => sum + e.minPD, 0);
  const baseMax = data.effortEntries.reduce((sum, e) => sum + e.maxPD, 0);

  // SA adjusted total: use override if set, otherwise midpoint
  const saAdjustedTotal = data.effortEntries.reduce((sum, e) => {
    if (e.saOverridePD !== null) return sum + e.saOverridePD;
    return sum + Math.round((e.minPD + e.maxPD) / 2);
  }, 0);

  const contingencyPercent = data.effortTotals.contingencyPercent;
  const contingencyPD = Math.round(saAdjustedTotal * contingencyPercent / 100);
  const grandTotal = saAdjustedTotal + contingencyPD;

  data.effortTotals = {
    baseMin,
    baseMax,
    saAdjustedTotal,
    contingencyPercent,
    contingencyPD,
    grandTotal,
  };

  // Update metadata total effort
  data.metadata.totalEffort = `${saAdjustedTotal} Person-Days`;

  // Update duration conversion total effort
  data.durationConversion.totalEffort = grandTotal;

  const newContent = serializeEstimation(data);
  await writeDealFile(EST_FILE, newContent);
  if (auditEntries.length > 0) {
    await appendAuditEntries(5, auditEntries);
  }

  return NextResponse.json({ ok: true, data });
}
