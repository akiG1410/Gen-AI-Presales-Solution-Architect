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

  const content = await readDealFile(STAFFING_FILE);
  if (!content) {
    return NextResponse.json({ error: "Staffing file not found" }, { status: 404 });
  }

  const data = parseStaffing(content);
  const idx = data.rampUp.findIndex((r) => r.id === id);
  if (idx === -1) {
    return NextResponse.json({ error: "Ramp-up entry not found" }, { status: 404 });
  }

  const original = data.rampUp[idx];
  const updated = {
    ...original,
    capacityPercent: body.capacityPercent ?? original.capacityPercent,
    teamSize: body.teamSize ?? original.teamSize,
    durationWeeks: body.durationWeeks ?? original.durationWeeks,
    keyRoles: body.keyRoles ?? original.keyRoles,
    modifiedBy: "SA" as const,
  };

  const auditEntries = diffAuditEntries(
    id,
    original as unknown as Record<string, unknown>,
    updated as unknown as Record<string, unknown>
  );

  data.rampUp[idx] = updated;

  // Recompute peakTeamSize as max of all teamSize values
  data.metadata.peakTeamSize = Math.max(...data.rampUp.map((r) => r.teamSize));

  const newContent = serializeStaffing(data);
  await writeDealFile(STAFFING_FILE, newContent);
  if (auditEntries.length > 0) {
    await appendAuditEntries(6, auditEntries);
  }

  return NextResponse.json({ ok: true, updated: data.rampUp[idx] });
}
