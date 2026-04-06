import { NextRequest, NextResponse } from "next/server";
import { readDealFile, writeDealFile } from "@/lib/filesystem";
import { parseRequirements } from "@/lib/parsers/requirements";
import { updateRequirementInMarkdown, removeRequirementFromMarkdown } from "@/lib/serializers/requirements";
import { appendAuditEntries, diffAuditEntries } from "@/lib/audit";
import type { Requirement } from "@/lib/data";

export const dynamic = "force-dynamic";

export async function PUT(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const { id } = await Promise.resolve(params);
  const updated = (await req.json()) as Requirement;

  const content = await readDealFile("_psa-output/02-requirements.md");
  if (!content) {
    return NextResponse.json({ error: "02-requirements.md not found" }, { status: 404 });
  }

  // Find the original requirement to diff against
  const all = parseRequirements(content);
  const original = all.find((r) => r.id === id);
  if (!original) {
    return NextResponse.json({ error: `Requirement ${id} not found` }, { status: 404 });
  }

  // Update markdown in-place
  const newContent = updateRequirementInMarkdown(content, { ...updated, id });
  await writeDealFile("_psa-output/02-requirements.md", newContent);

  // Write audit trail
  const entries = diffAuditEntries(id, original as Record<string, unknown>, updated as Record<string, unknown>);
  if (entries.length > 0) {
    await appendAuditEntries(2, entries);
  }

  return NextResponse.json({ ok: true, updated: { ...updated, id, modifiedBy: "SA" } });
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: { id: string } }
) {
  const { id } = await Promise.resolve(params);

  const content = await readDealFile("_psa-output/02-requirements.md");
  if (!content) {
    return NextResponse.json({ error: "02-requirements.md not found" }, { status: 404 });
  }

  const all = parseRequirements(content);
  const original = all.find((r) => r.id === id);
  if (!original) {
    return NextResponse.json({ error: `Requirement ${id} not found` }, { status: 404 });
  }

  const newContent = removeRequirementFromMarkdown(content, id);
  await writeDealFile("_psa-output/02-requirements.md", newContent);

  // Audit the deletion
  await appendAuditEntries(2, [
    {
      id,
      field: "deleted",
      agentValue: original.title,
      saValue: "",
      timestamp: new Date().toISOString(),
    },
  ]);

  return NextResponse.json({ ok: true, deleted: id });
}
