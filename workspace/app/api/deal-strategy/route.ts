import { NextResponse } from "next/server";
import { readDealFile } from "@/lib/filesystem";
import { parseStrategySections } from "@/lib/parsers/win-strategy";
import type { StrategySection } from "@/lib/data";

export const dynamic = "force-dynamic";

const FILE = "_psa-output/02b-win-strategy.md";

export async function GET() {
  const content = await readDealFile(FILE);
  if (!content) return NextResponse.json([] as StrategySection[]);
  return NextResponse.json(parseStrategySections(content));
}
