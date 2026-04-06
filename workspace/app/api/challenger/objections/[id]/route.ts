import { NextRequest, NextResponse } from "next/server";
import { readDealFile, writeDealFile } from "@/lib/filesystem";
import { parseObjectionCounters } from "@/lib/parsers/win-strategy";
import { updateObjectionInMarkdown } from "@/lib/serializers/win-strategy";
import { appendAuditEntries, diffAuditEntries } from "@/lib/audit";
import type { ObjectionCounter } from "@/lib/data";

export const dynamic = "force-dynamic";

const FILE = "_psa-output/02b-win-strategy.md";

export async function PUT(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const { id } = await Promise.resolve(params);
  const updated = (await req.json()) as ObjectionCounter;

  const content = await readDealFile(FILE);
  if (!content) {
    return NextResponse.json(
      { error: "02b-win-strategy.md not found" },
      { status: 404 }
    );
  }

  const all = parseObjectionCounters(content);
  const original = all.find((o) => o.id === id);
  if (!original) {
    return NextResponse.json(
      { error: `Objection ${id} not found` },
      { status: 404 }
    );
  }

  const newContent = updateObjectionInMarkdown(content, id, updated);
  await writeDealFile(FILE, newContent);

  const entries = diffAuditEntries(
    id,
    original as unknown as Record<string, unknown>,
    updated as unknown as Record<string, unknown>
  );
  if (entries.length > 0) await appendAuditEntries("2b", entries);

  return NextResponse.json({ ok: true, updated: { ...updated, id } });
}
