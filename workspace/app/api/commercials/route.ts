import { NextResponse } from "next/server";
import { readDealFile } from "@/lib/filesystem";
import { parseStaffing } from "@/lib/parsers/staffing";
import { parseEstimation } from "@/lib/parsers/estimation";
import type { CommercialsData } from "@/lib/data";

export const dynamic = "force-dynamic";

const STAFFING_FILE = "_psa-output/06-staffing.md";
const ESTIMATION_FILE = "_psa-output/05-estimation.md";

export async function GET() {
  const staffingContent = await readDealFile(STAFFING_FILE);
  if (!staffingContent) {
    return NextResponse.json({ error: "Staffing file not found" }, { status: 404 });
  }

  const staffing = parseStaffing(staffingContent);

  // Phase 5 is optional — graceful if not yet run
  let estimationTotalPD: number | null = null;
  let budgetConstraint = null;
  let pricingModels = null;
  let selectedPricingModel: string | null = null;
  let estimationDuration = null;

  const estContent = await readDealFile(ESTIMATION_FILE);
  if (estContent) {
    const estimation = parseEstimation(estContent);
    estimationTotalPD = estimation.effortTotals?.saAdjustedTotal ?? null;
    budgetConstraint = estimation.budgetConstraint ?? null;
    pricingModels = estimation.pricingModels ?? null;
    selectedPricingModel = estimation.selectedPricingModel ?? null;
    estimationDuration = estimation.durationConversion ?? null;
  }

  const result: CommercialsData = {
    staffingMetadata: staffing.metadata,
    rateCard: staffing.rateCard,
    costSummary: staffing.costSummary,
    roles: staffing.roles,
    offshoreDistribution: staffing.offshoreDistribution,
    estimationTotalPD,
    budgetConstraint,
    pricingModels,
    selectedPricingModel,
    estimationDuration,
  };

  return NextResponse.json(result);
}
