import { NextRequest, NextResponse } from "next/server";
import { readDealFile, writeDealFile } from "@/lib/filesystem";
import { parseDealRisks } from "@/lib/parsers/win-strategy";
import {
  updateDealRiskInMarkdown,
  removeDealRiskFromMarkdown,
} from "@/lib/serializers/win-strategy";
import { appendAuditEntries, diffAuditEntries } from "@/lib/audit";
import type { DealRisk } from "@/lib/data";

export const dynamic = "force-dynamic";

const FILE = "_psa-output/02b-win-strategy.md";

export async function PUT(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const { id } = await Promise.resolve(params);
  const updated = (await req.json()) as DealRisk;

  const content = await readDealFile(FILE);
  if (!content) {
    return NextResponse.json(
      { error: "02b-win-strategy.md not found" },
      { status: 404 }
    );
  }

  const all = parseDealRisks(content);
  const original = all.find((r) => r.id === id);
  if (!original) {
    return NextResponse.json(
      { error: `Deal risk ${id} not found` },
      { status: 404 }
    );
  }

  const newContent = updateDealRiskInMarkdown(content, id, { ...updated, id });
  await writeDealFile(FILE, newContent);

  const entries = diffAuditEntries(
    id,
    original as unknown as Record<string, unknown>,
    { ...updated, id } as unknown as Record<string, unknown>
  );
  if (entries.length > 0) await appendAuditEntries("2b-risk", entries);

  return NextResponse.json({
    ok: true,
    updated: { ...updated, id, modifiedBy: "SA" },
  });
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: { id: string } }
) {
  const { id } = await Promise.resolve(params);

  const content = await readDealFile(FILE);
  if (!content) {
    return NextResponse.json(
      { error: "02b-win-strategy.md not found" },
      { status: 404 }
    );
  }

  const all = parseDealRisks(content);
  const original = all.find((r) => r.id === id);
  if (!original) {
    return NextResponse.json(
      { error: `Deal risk ${id} not found` },
      { status: 404 }
    );
  }

  const newContent = removeDealRiskFromMarkdown(content, id);
  await writeDealFile(FILE, newContent);

  await appendAuditEntries("2b-risk", [
    {
      id,
      field: "_deleted",
      agentValue: original.risk,
      saValue: "",
      timestamp: new Date().toISOString(),
    },
  ]);

  return NextResponse.json({ ok: true, deleted: id });
}
