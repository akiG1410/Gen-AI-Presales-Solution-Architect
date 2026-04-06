import { NextRequest, NextResponse } from "next/server";
import { readDealFile, writeDealFile } from "@/lib/filesystem";
import { parseAssumptionsLog } from "@/lib/parsers/assumptions-log";
import { addAssumptionToMarkdown } from "@/lib/serializers/assumptions-log";
import type { Assumption } from "@/lib/data";

export const dynamic = "force-dynamic";

export async function GET() {
  const content = await readDealFile("_psa-state/assumptions-log.md");
  if (!content) {
    return NextResponse.json([] as Assumption[]);
  }

  const parsed = parseAssumptionsLog(content);

  // Map ParsedAssumption → Assumption interface
  const assumptions: Assumption[] = parsed.map((p) => ({
    id: p.id,
    text: p.text,
    confidence: p.confidence,
    source: p.source,
    impactIfWrong: p.impact,
    discoveryQuestion: "",
    phase: p.phase,
    status: p.status,
  }));

  return NextResponse.json(assumptions);
}

export async function POST(req: NextRequest) {
  const body = (await req.json()) as Assumption;

  const content = await readDealFile("_psa-state/assumptions-log.md");
  if (!content) {
    return NextResponse.json(
      { error: "assumptions-log.md not found" },
      { status: 404 }
    );
  }

  const existing = parseAssumptionsLog(content);

  // Generate next ASM-NNN ID
  let maxNum = 0;
  for (const a of existing) {
    const match = a.id.match(/^ASM-(\d+)$/i);
    if (match) {
      const n = parseInt(match[1], 10);
      if (n > maxNum) maxNum = n;
    }
  }
  const newId = `ASM-${String(maxNum + 1).padStart(3, "0")}`;

  const newContent = addAssumptionToMarkdown(content, {
    id: newId,
    phase: body.phase ?? "—",
    text: body.text,
    confidence: body.confidence,
    impact: body.impactIfWrong,
    source: body.source,
    status: body.status ?? "OPEN",
  });

  await writeDealFile("_psa-state/assumptions-log.md", newContent);

  return NextResponse.json({ ...body, id: newId }, { status: 201 });
}
