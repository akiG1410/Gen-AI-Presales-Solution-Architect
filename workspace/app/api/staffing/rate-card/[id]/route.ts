import { NextRequest, NextResponse } from "next/server";
import { readDealFile, writeDealFile } from "@/lib/filesystem";
import { parseStaffing } from "@/lib/parsers/staffing";
import { serializeStaffing } from "@/lib/serializers/staffing";
import { appendAuditEntries, diffAuditEntries } from "@/lib/audit";

export const dynamic = "force-dynamic";

const STAFFING_FILE = "_psa-output/06-staffing.md";

export async function PUT(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const { id } = await Promise.resolve(params);
  const body = await req.json();

  const content = await readDealFile(STAFFING_FILE);
  if (!content) {
    return NextResponse.json({ error: "Staffing file not found" }, { status: 404 });
  }

  const data = parseStaffing(content);
  const idx = data.rateCard.findIndex((rc) => rc.id === id);
  if (idx === -1) {
    return NextResponse.json({ error: "Rate card entry not found" }, { status: 404 });
  }

  const original = data.rateCard[idx];
  const updatedOnshore = body.onshoreRate ?? original.onshoreRate;
  const updatedOffshore = body.offshoreRate ?? original.offshoreRate;

  // Recalculate blended rate based on must-onshore / typically-offshore logic
  const isMustOnshore = data.mustOnshoreRoles.includes(original.role);
  let blendedRate: number;
  if (isMustOnshore) {
    blendedRate = updatedOnshore;
  } else {
    // Average onshore/offshore % across all phases
    const totalOnshore = data.offshoreDistribution.reduce((s, d) => s + d.onshorePercent, 0);
    const totalOffshore = data.offshoreDistribution.reduce((s, d) => s + d.offshorePercent, 0);
    const avgOnshore = totalOnshore / (data.offshoreDistribution.length || 1);
    const avgOffshore = totalOffshore / (data.offshoreDistribution.length || 1);
    blendedRate = Math.round(
      (updatedOnshore * avgOnshore + updatedOffshore * avgOffshore) / (avgOnshore + avgOffshore)
    );
  }

  const updated = {
    ...original,
    onshoreRate: updatedOnshore,
    offshoreRate: updatedOffshore,
    blendedRate,
    modifiedBy: "SA" as const,
  };

  const auditEntries = diffAuditEntries(
    id,
    original as unknown as Record<string, unknown>,
    updated as unknown as Record<string, unknown>
  );

  data.rateCard[idx] = updated;

  // Cascade to cost summary if present
  if (data.costSummary) {
    const costIdx = data.costSummary.lineItems.findIndex(
      (li) => li.role === updated.role
    );
    if (costIdx !== -1) {
      const li = data.costSummary.lineItems[costIdx];
      li.blendedRate = blendedRate;
      li.roleCost = Math.round(li.fte * li.durationDays * blendedRate);
      li.modifiedBy = "SA";
    }

    // Recompute summary totals
    const totalLabor = data.costSummary.lineItems.reduce((s, li) => s + li.roleCost, 0);
    const totalPD = data.costSummary.lineItems.reduce((s, li) => s + Math.round(li.fte * li.durationDays), 0);
    const avgBlended = Math.round(totalLabor / totalPD);
    data.costSummary.totalLaborCost = totalLabor;
    data.costSummary.totalPersonDays = totalPD;
    data.costSummary.blendedRateAvg = avgBlended;
    data.costSummary.totalDealValue = Math.round(totalLabor * (1 + data.costSummary.marginPercent / 100));
  }

  const newContent = serializeStaffing(data);
  await writeDealFile(STAFFING_FILE, newContent);
  if (auditEntries.length > 0) {
    await appendAuditEntries(6, auditEntries);
  }

  return NextResponse.json({ ok: true, updated: data.rateCard[idx], costSummary: data.costSummary });
}
