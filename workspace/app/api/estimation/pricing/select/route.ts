import { NextRequest, NextResponse } from "next/server";
import { readDealFile, writeDealFile } from "@/lib/filesystem";
import { parseEstimation } from "@/lib/parsers/estimation";
import { serializeEstimation } from "@/lib/serializers/estimation";

export const dynamic = "force-dynamic";

const EST_FILE = "_psa-output/05-estimation.md";

export async function PUT(req: NextRequest) {
  const body = await req.json();
  const { selectedModel } = body;

  const content = await readDealFile(EST_FILE);
  if (!content) {
    return NextResponse.json({ error: "Estimation file not found" }, { status: 404 });
  }

  const data = parseEstimation(content);
  data.selectedPricingModel = selectedModel;

  const newContent = serializeEstimation(data);
  await writeDealFile(EST_FILE, newContent);

  return NextResponse.json({ ok: true, selected: data.selectedPricingModel });
}
