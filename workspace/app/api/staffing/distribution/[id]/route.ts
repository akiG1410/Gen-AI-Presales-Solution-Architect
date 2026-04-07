import { NextRequest, NextResponse } from "next/server";
import { readDealFile, writeDealFile } from "@/lib/filesystem";
import { parseStaffing } from "@/lib/parsers/staffing";
import { serializeStaffing } from "@/lib/serializers/staffing";
import { appendAuditEntries, diffAuditEntries } from "@/lib/audit";

export const dynamic = "force-dynamic";

const STAFFING_FILE = "_psa-output/06-staffing.md";

export async function PUT(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const { id } = await Promise.resolve(params);
  const body = await req.json();

  if (body.onshorePercent !== undefined) {
    const v = Number(body.onshorePercent);
    if (!Number.isFinite(v) || v < 0 || v > 100) {
      return NextResponse.json({ error: "onshorePercent must be 0-100" }, { status: 400 });
    }
    body.onshorePercent = v;
  }

  const content = await readDealFile(STAFFING_FILE);
  if (!content) {
    return NextResponse.json({ error: "Staffing file not found" }, { status: 404 });
  }

  const data = parseStaffing(content);
  const idx = data.offshoreDistribution.findIndex((d) => d.id === id);
  if (idx === -1) {
    return NextResponse.json({ error: "Distribution entry not found" }, { status: 404 });
  }

  const original = data.offshoreDistribution[idx];

  // If onshorePercent is provided, auto-calculate offshore
  const onshore = body.onshorePercent ?? original.onshorePercent;
  const offshore = 100 - onshore;

  const updated = {
    ...original,
    onshorePercent: onshore,
    offshorePercent: offshore,
    rationale: body.rationale ?? original.rationale,
    modifiedBy: "SA" as const,
  };

  const auditEntries = diffAuditEntries(
    id,
    original as unknown as Record<string, unknown>,
    updated as unknown as Record<string, unknown>
  );

  data.offshoreDistribution[idx] = updated;

  const newContent = serializeStaffing(data);
  await writeDealFile(STAFFING_FILE, newContent);
  if (auditEntries.length > 0) {
    await appendAuditEntries(6, auditEntries);
  }

  return NextResponse.json({ ok: true, updated: data.offshoreDistribution[idx] });
}
