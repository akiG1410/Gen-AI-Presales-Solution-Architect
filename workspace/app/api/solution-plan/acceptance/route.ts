import { NextRequest, NextResponse } from "next/server";
import { readDealFile, writeDealFile } from "@/lib/filesystem";
import { parseSolutionPlan } from "@/lib/parsers/solution-plan";
import { serializeSolutionPlan } from "@/lib/serializers/solution-plan";
import type {
  FunctionalAcceptance,
  PerformanceThreshold,
  NFRValidation,
  GoNoGoCriterion,
  HypercareCriterion,
} from "@/lib/data";

export const dynamic = "force-dynamic";

const SP_FILE = "_psa-output/07-solution-plan.md";

function nextId(prefix: string, items: { id: string }[]): string {
  let max = 0;
  for (const item of items) {
    const m = item.id.match(new RegExp(`^${prefix}-(\\d+)$`));
    if (m) max = Math.max(max, parseInt(m[1], 10));
  }
  return `${prefix}-${String(max + 1).padStart(2, "0")}`;
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const acType = body.type as string;

  const validTypes = ["functional", "performanceThreshold", "nfrValidation", "goNoGo", "hypercareExit"];
  if (!validTypes.includes(acType)) {
    return NextResponse.json(
      { error: `type must be one of: ${validTypes.join(", ")}` },
      { status: 400 }
    );
  }

  const content = await readDealFile(SP_FILE);
  if (!content) {
    return NextResponse.json(
      { error: "Solution plan file not found" },
      { status: 404 }
    );
  }

  const data = parseSolutionPlan(content);
  let newItem: FunctionalAcceptance | PerformanceThreshold | NFRValidation | GoNoGoCriterion | HypercareCriterion;

  if (acType === "functional") {
    const id = nextId("AC", data.acceptanceCriteria.functional);
    newItem = {
      id,
      useCase: body.useCase,
      testScenario: body.testScenario,
      threshold: body.threshold,
      modifiedBy: "SA",
    } as FunctionalAcceptance;
    data.acceptanceCriteria.functional.push(newItem as FunctionalAcceptance);
  } else if (acType === "performanceThreshold") {
    newItem = {
      metric: body.metric,
      target: body.target,
      modifiedBy: "SA",
    } as PerformanceThreshold;
    data.acceptanceCriteria.performanceThresholds.push(newItem as PerformanceThreshold);
  } else if (acType === "nfrValidation") {
    newItem = {
      metric: body.metric,
      target: body.target,
      modifiedBy: "SA",
    } as NFRValidation;
    data.acceptanceCriteria.nfrValidation.push(newItem as NFRValidation);
  } else if (acType === "goNoGo") {
    const id = nextId("GNG", data.acceptanceCriteria.goNoGo);
    newItem = {
      id,
      criterion: body.criterion,
      category: body.category,
      modifiedBy: "SA",
    } as GoNoGoCriterion;
    data.acceptanceCriteria.goNoGo.push(newItem as GoNoGoCriterion);
  } else {
    const id = nextId("HE", data.acceptanceCriteria.hypercareExit);
    newItem = {
      id,
      criterion: body.criterion,
      modifiedBy: "SA",
    } as HypercareCriterion;
    data.acceptanceCriteria.hypercareExit.push(newItem as HypercareCriterion);
  }

  data.acceptanceCriteria.modifiedBy = "SA";
  const secIdx = data.sections.findIndex((s) => s.number === 14);
  if (secIdx !== -1) data.sections[secIdx].modifiedBy = "SA";

  const newContent = serializeSolutionPlan(data);
  await writeDealFile(SP_FILE, newContent);

  return NextResponse.json(newItem, { status: 201 });
}
