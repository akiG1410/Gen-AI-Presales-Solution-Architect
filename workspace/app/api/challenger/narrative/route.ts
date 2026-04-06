import { NextRequest, NextResponse } from "next/server";
import { readDealFile, writeDealFile } from "@/lib/filesystem";
import { parseChallengerNarrative } from "@/lib/parsers/win-strategy";
import { updateChallengerNarrativeInMarkdown } from "@/lib/serializers/win-strategy";
import {
  appendAuditEntries,
  diffAuditEntries,
  flattenForAudit,
} from "@/lib/audit";
import type { ChallengerNarrative } from "@/lib/data";

export const dynamic = "force-dynamic";

const FILE = "_psa-output/02b-win-strategy.md";

export async function PUT(req: NextRequest) {
  const updated = (await req.json()) as ChallengerNarrative;

  const content = await readDealFile(FILE);
  if (!content) {
    return NextResponse.json(
      { error: "02b-win-strategy.md not found" },
      { status: 404 }
    );
  }

  const original = parseChallengerNarrative(content);

  const newContent = updateChallengerNarrativeInMarkdown(content, updated);
  await writeDealFile(FILE, newContent);

  if (original) {
    const entries = diffAuditEntries(
      "challenger-narrative",
      flattenForAudit(original as unknown as Record<string, unknown>),
      flattenForAudit(updated as unknown as Record<string, unknown>)
    );
    if (entries.length > 0) await appendAuditEntries("2b", entries);
  }

  return NextResponse.json({ ok: true, updated });
}
