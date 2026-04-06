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
  const idx = data.namedPositions.findIndex((p) => p.id === id);
  if (idx === -1) {
    return NextResponse.json({ error: "Named position not found" }, { status: 404 });
  }

  const original = data.namedPositions[idx];
  const updated = {
    ...original,
    status: body.status ?? original.status,
    name: body.name ?? original.name,
    notes: body.notes ?? original.notes,
    modifiedBy: "SA" as const,
  };

  const auditEntries = diffAuditEntries(
    id,
    original as unknown as Record<string, unknown>,
    updated as unknown as Record<string, unknown>
  );

  data.namedPositions[idx] = updated;

  const newContent = serializeStaffing(data);
  await writeDealFile(STAFFING_FILE, newContent);
  if (auditEntries.length > 0) {
    await appendAuditEntries(6, auditEntries);
  }

  return NextResponse.json({ ok: true, updated: data.namedPositions[idx] });
}
