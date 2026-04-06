import { NextRequest, NextResponse } from "next/server";
import { readDealFile, writeDealFile } from "@/lib/filesystem";
import { parseComplianceMatrix } from "@/lib/parsers/compliance-matrix";
import { updateComplianceRowInMarkdown } from "@/lib/serializers/compliance-matrix";
import { appendAuditEntries, diffAuditEntries } from "@/lib/audit";
import type { ComplianceRow } from "@/lib/data";

export const dynamic = "force-dynamic";

export async function PUT(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const { id } = await Promise.resolve(params);
  const updated = (await req.json()) as ComplianceRow;

  const content = await readDealFile("_psa-output/02a-compliance-matrix.md");
  if (!content) {
    return NextResponse.json(
      { error: "02a-compliance-matrix.md not found" },
      { status: 404 }
    );
  }

  const all = parseComplianceMatrix(content);
  const original = all.find((r) => r.reqRef === id);
  if (!original) {
    return NextResponse.json(
      { error: `Compliance row ${id} not found` },
      { status: 404 }
    );
  }

  const newContent = updateComplianceRowInMarkdown(content, {
    ...updated,
    reqRef: id,
  });
  await writeDealFile("_psa-output/02a-compliance-matrix.md", newContent);

  const entries = diffAuditEntries(
    id,
    original as unknown as Record<string, unknown>,
    updated as unknown as Record<string, unknown>
  );
  if (entries.length > 0) {
    await appendAuditEntries("2a", entries);
  }

  return NextResponse.json({ ok: true, updated: { ...updated, reqRef: id } });
}
