import { NextRequest, NextResponse } from "next/server";
import { readDealFile, writeDealFile } from "@/lib/filesystem";
import { parseSolutionPlan } from "@/lib/parsers/solution-plan";
import { serializeSolutionPlan } from "@/lib/serializers/solution-plan";
import type { RiskEntry } from "@/lib/data";

export const dynamic = "force-dynamic";

const SP_FILE = "_psa-output/07-solution-plan.md";

function nextRiskId(risks: RiskEntry[]): string {
  let max = 0;
  for (const r of risks) {
    const m = r.id.match(/^R(\d+)$/);
    if (m) max = Math.max(max, parseInt(m[1], 10));
  }
  return `R${String(max + 1).padStart(2, "0")}`;
}

export async function POST(req: NextRequest) {
  const body = await req.json();

  const content = await readDealFile(SP_FILE);
  if (!content) {
    return NextResponse.json({ error: "Solution plan file not found" }, { status: 404 });
  }

  const data = parseSolutionPlan(content);
  const id = nextRiskId(data.riskRegister);

  const risk: RiskEntry = {
    id,
    description: body.description,
    category: body.category,
    probability: Number(body.probability),
    impact: Number(body.impact),
    score: Number(body.probability) * Number(body.impact),
    mitigation: body.mitigation ?? "",
    owner: body.owner ?? "",
    status: body.status ?? "Active",
    modifiedBy: "SA",
  };

  data.riskRegister.push(risk);
  const secIdx = data.sections.findIndex((s) => s.number === 11);
  if (secIdx !== -1) data.sections[secIdx].modifiedBy = "SA";

  const newContent = serializeSolutionPlan(data);
  await writeDealFile(SP_FILE, newContent);

  return NextResponse.json(risk, { status: 201 });
}
