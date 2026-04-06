import { NextRequest, NextResponse } from "next/server";
import { readDealFile, writeDealFile } from "@/lib/filesystem";
import { parseDealRisks } from "@/lib/parsers/win-strategy";
import { addDealRiskToMarkdown } from "@/lib/serializers/win-strategy";
import type { DealRisk } from "@/lib/data";

export const dynamic = "force-dynamic";

const FILE = "_psa-output/02b-win-strategy.md";

export async function GET() {
  const content = await readDealFile(FILE);
  if (!content) return NextResponse.json([] as DealRisk[]);
  return NextResponse.json(parseDealRisks(content));
}

export async function POST(req: NextRequest) {
  const body = (await req.json()) as DealRisk;

  const content = await readDealFile(FILE);
  if (!content) {
    return NextResponse.json(
      { error: "02b-win-strategy.md not found" },
      { status: 404 }
    );
  }

  const existing = parseDealRisks(content);
  const nextNum = existing.length + 1;
  const newId = `DR-${String(nextNum).padStart(2, "0")}`;

  const risk: DealRisk = { ...body, id: newId, modifiedBy: "SA" };
  const newContent = addDealRiskToMarkdown(content, risk);
  await writeDealFile(FILE, newContent);

  return NextResponse.json(risk, { status: 201 });
}
