import { NextRequest, NextResponse } from "next/server";
import { readDealFile, writeDealFile } from "@/lib/filesystem";
import { parseAssumptionsLog } from "@/lib/parsers/assumptions-log";
import {
  updateAssumptionInMarkdown,
  removeAssumptionFromMarkdown,
} from "@/lib/serializers/assumptions-log";
import { appendAuditEntries, diffAuditEntries } from "@/lib/audit";
import type { ParsedAssumption } from "@/lib/parsers/assumptions-log";

export const dynamic = "force-dynamic";

export async function PUT(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const { id } = await Promise.resolve(params);
  const updated = (await req.json()) as ParsedAssumption;

  const content = await readDealFile("_psa-state/assumptions-log.md");
  if (!content) {
    return NextResponse.json(
      { error: "assumptions-log.md not found" },
      { status: 404 }
    );
  }

  const all = parseAssumptionsLog(content);
  const original = all.find((a) => a.id === id);
  if (!original) {
    return NextResponse.json(
      { error: `Assumption ${id} not found` },
      { status: 404 }
    );
  }

  const newContent = updateAssumptionInMarkdown(content, {
    ...updated,
    id,
  });
  await writeDealFile("_psa-state/assumptions-log.md", newContent);

  const entries = diffAuditEntries(
    id,
    original as unknown as Record<string, unknown>,
    updated as unknown as Record<string, unknown>
  );
  if (entries.length > 0) {
    await appendAuditEntries("asm", entries);
  }

  return NextResponse.json({ ok: true, updated: { ...updated, id } });
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: { id: string } }
) {
  const { id } = await Promise.resolve(params);

  const content = await readDealFile("_psa-state/assumptions-log.md");
  if (!content) {
    return NextResponse.json(
      { error: "assumptions-log.md not found" },
      { status: 404 }
    );
  }

  const all = parseAssumptionsLog(content);
  const assumption = all.find((a) => a.id === id);
  if (!assumption) {
    return NextResponse.json(
      { error: `Assumption ${id} not found` },
      { status: 404 }
    );
  }

  const newContent = removeAssumptionFromMarkdown(content, id);
  await writeDealFile("_psa-state/assumptions-log.md", newContent);

  await appendAuditEntries("asm", [
    {
      id,
      field: "_deleted",
      agentValue: assumption.text,
      saValue: "",
      timestamp: new Date().toISOString(),
    },
  ]);

  return NextResponse.json({ ok: true, deleted: id });
}
