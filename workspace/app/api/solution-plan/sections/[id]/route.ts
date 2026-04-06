import { NextRequest, NextResponse } from "next/server";
import { readDealFile, writeDealFile } from "@/lib/filesystem";
import { parseSolutionPlan } from "@/lib/parsers/solution-plan";
import { serializeSolutionPlan } from "@/lib/serializers/solution-plan";
import { appendAuditEntries, diffAuditEntries } from "@/lib/audit";

export const dynamic = "force-dynamic";

const SP_FILE = "_psa-output/07-solution-plan.md";
const NARRATIVE_SECTIONS = [1, 4, 13];

export async function PUT(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const { id } = await Promise.resolve(params);
  const sectionNum = parseInt(id, 10);

  if (!NARRATIVE_SECTIONS.includes(sectionNum)) {
    return NextResponse.json(
      { error: `Section ${id} is not a narrative section. Valid: 1, 4, 13` },
      { status: 400 }
    );
  }

  const body = await req.json();

  const content = await readDealFile(SP_FILE);
  if (!content) {
    return NextResponse.json(
      { error: "Solution plan file not found" },
      { status: 404 }
    );
  }

  const data = parseSolutionPlan(content);
  const auditId = `S${sectionNum}`;

  let original: Record<string, unknown> = {};
  let updated: Record<string, unknown> = {};

  if (sectionNum === 1) {
    const es = data.executiveSummary;
    original = {
      narrative: es.narrative,
      "keyMetrics.duration": es.keyMetrics.duration,
      "keyMetrics.totalEffort": es.keyMetrics.totalEffort,
      "keyMetrics.costRange": es.keyMetrics.costRange,
      "keyMetrics.teamSize": es.keyMetrics.teamSize,
    };
    if (body.narrative !== undefined) es.narrative = body.narrative;
    if (body.keyMetrics) {
      if (body.keyMetrics.duration !== undefined) es.keyMetrics.duration = body.keyMetrics.duration;
      if (body.keyMetrics.totalEffort !== undefined) es.keyMetrics.totalEffort = body.keyMetrics.totalEffort;
      if (body.keyMetrics.costRange !== undefined) es.keyMetrics.costRange = body.keyMetrics.costRange;
      if (body.keyMetrics.teamSize !== undefined) es.keyMetrics.teamSize = body.keyMetrics.teamSize;
    }
    es.modifiedBy = "SA";
    updated = {
      narrative: es.narrative,
      "keyMetrics.duration": es.keyMetrics.duration,
      "keyMetrics.totalEffort": es.keyMetrics.totalEffort,
      "keyMetrics.costRange": es.keyMetrics.costRange,
      "keyMetrics.teamSize": es.keyMetrics.teamSize,
    };
  } else if (sectionNum === 4) {
    original = { narrative: data.deliveryApproach.narrative };
    if (body.narrative !== undefined) data.deliveryApproach.narrative = body.narrative;
    data.deliveryApproach.modifiedBy = "SA";
    updated = { narrative: data.deliveryApproach.narrative };
  } else if (sectionNum === 13) {
    original = { narrative: data.governanceModel.narrative };
    if (body.narrative !== undefined) data.governanceModel.narrative = body.narrative;
    data.governanceModel.modifiedBy = "SA";
    updated = { narrative: data.governanceModel.narrative };
  }

  // Update section catalog entry
  const secIdx = data.sections.findIndex((s) => s.number === sectionNum);
  if (secIdx !== -1) data.sections[secIdx].modifiedBy = "SA";

  const auditEntries = diffAuditEntries(auditId, original, updated);
  const newContent = serializeSolutionPlan(data);
  await writeDealFile(SP_FILE, newContent);
  if (auditEntries.length > 0) {
    await appendAuditEntries(7, auditEntries);
  }

  return NextResponse.json({ ok: true, section: sectionNum });
}
