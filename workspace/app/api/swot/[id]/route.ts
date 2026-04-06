import { NextRequest, NextResponse } from "next/server";
import { readDealFile, writeDealFile } from "@/lib/filesystem";
import { parseSWOTItems } from "@/lib/parsers/win-strategy";
import {
  updateSWOTItemInMarkdown,
  removeSWOTItemFromMarkdown,
} from "@/lib/serializers/win-strategy";
import { appendAuditEntries, diffAuditEntries } from "@/lib/audit";
import type { SWOTItem, SWOTQuadrant } from "@/lib/data";

export const dynamic = "force-dynamic";

const FILE = "_psa-output/02b-win-strategy.md";
const QUADRANTS: SWOTQuadrant[] = [
  "strengths",
  "weaknesses",
  "opportunities",
  "threats",
];

function findById(content: string, id: string): SWOTItem | undefined {
  for (const q of QUADRANTS) {
    const item = parseSWOTItems(content, q).find((i) => i.id === id);
    if (item) return item;
  }
  return undefined;
}

export async function PUT(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const { id } = await Promise.resolve(params);
  const updated = (await req.json()) as SWOTItem;

  const content = await readDealFile(FILE);
  if (!content) {
    return NextResponse.json(
      { error: "02b-win-strategy.md not found" },
      { status: 404 }
    );
  }

  const original = findById(content, id);
  if (!original) {
    return NextResponse.json(
      { error: `SWOT item ${id} not found` },
      { status: 404 }
    );
  }

  const newContent = updateSWOTItemInMarkdown(content, { ...updated, id });
  await writeDealFile(FILE, newContent);

  const entries = diffAuditEntries(
    id,
    original as unknown as Record<string, unknown>,
    { ...updated, id } as unknown as Record<string, unknown>
  );
  if (entries.length > 0) await appendAuditEntries("2b-swot", entries);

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

  const original = findById(content, id);
  if (!original) {
    return NextResponse.json(
      { error: `SWOT item ${id} not found` },
      { status: 404 }
    );
  }

  const newContent = removeSWOTItemFromMarkdown(content, id);
  await writeDealFile(FILE, newContent);

  await appendAuditEntries("2b-swot", [
    {
      id,
      field: "_deleted",
      agentValue: original.description,
      saValue: "",
      timestamp: new Date().toISOString(),
    },
  ]);

  return NextResponse.json({ ok: true, deleted: id });
}
