import { NextResponse } from "next/server";
import { readDealFile } from "@/lib/filesystem";
import { parseEstimation } from "@/lib/parsers/estimation";

export const dynamic = "force-dynamic";

const EST_FILE = "_psa-output/05-estimation.md";

export async function GET() {
  const content = await readDealFile(EST_FILE);
  if (!content) {
    return NextResponse.json({ error: "Estimation file not found" }, { status: 404 });
  }

  const data = parseEstimation(content);
  return NextResponse.json({
    ok: true,
    models: data.pricingModels,
    selected: data.selectedPricingModel,
  });
}
