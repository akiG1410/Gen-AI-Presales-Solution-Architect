import { NextResponse } from "next/server";
import { readDealFile, writeDealFile } from "@/lib/filesystem";
import { parseStaffing } from "@/lib/parsers/staffing";
import { serializeStaffing } from "@/lib/serializers/staffing";

export const dynamic = "force-dynamic";

const STAFFING_FILE = "_psa-output/06-staffing.md";

export async function POST() {
  const content = await readDealFile(STAFFING_FILE);
  if (!content) {
    return NextResponse.json({ error: "Staffing file not found" }, { status: 404 });
  }

  const data = parseStaffing(content);

  if (!data.costSummary || data.rateCard.length === 0) {
    return NextResponse.json(
      { error: "Rate card or cost summary not found — run Block 6B first" },
      { status: 400 }
    );
  }

  // Build a role → blended rate lookup from rate card
  const rateMap = new Map(data.rateCard.map((rc) => [rc.role, rc.blendedRate]));

  // Recalculate each cost line item
  for (const li of data.costSummary.lineItems) {
    const blended = rateMap.get(li.role);
    if (blended !== undefined) {
      li.blendedRate = blended;
    }
    // Match FTE from staffing roles
    const staffRole = data.roles.find((r) => r.role === li.role);
    if (staffRole) {
      li.fte = staffRole.thisDeal;
    }
    li.roleCost = Math.round(li.fte * li.durationDays * li.blendedRate);
  }

  // Recompute summary totals
  const totalLabor = data.costSummary.lineItems.reduce((s, li) => s + li.roleCost, 0);
  const totalPD = data.costSummary.lineItems.reduce((s, li) => s + Math.round(li.fte * li.durationDays), 0);
  const avgBlended = totalPD > 0 ? Math.round(totalLabor / totalPD) : 0;
  data.costSummary.totalLaborCost = totalLabor;
  data.costSummary.totalPersonDays = totalPD;
  data.costSummary.blendedRateAvg = avgBlended;
  data.costSummary.totalDealValue = Math.round(totalLabor * (1 + data.costSummary.marginPercent / 100));

  const newContent = serializeStaffing(data);
  await writeDealFile(STAFFING_FILE, newContent);

  return NextResponse.json({ ok: true, costSummary: data.costSummary });
}
