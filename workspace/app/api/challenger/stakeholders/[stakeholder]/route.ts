import { NextRequest, NextResponse } from "next/server";
import { readDealFile, writeDealFile } from "@/lib/filesystem";
import { parseStakeholderTailoring } from "@/lib/parsers/win-strategy";
import { updateStakeholderTailoringInMarkdown } from "@/lib/serializers/win-strategy";
import { appendAuditEntries, diffAuditEntries } from "@/lib/audit";
import type { StakeholderTailoring } from "@/lib/data";

export const dynamic = "force-dynamic";

const FILE = "_psa-output/02b-win-strategy.md";

export async function PUT(
  req: NextRequest,
  { params }: { params: { stakeholder: string } }
) {
  const { stakeholder } = await Promise.resolve(params);
  const updated = (await req.json()) as StakeholderTailoring;

  const content = await readDealFile(FILE);
  if (!content) {
    return NextResponse.json(
      { error: "02b-win-strategy.md not found" },
      { status: 404 }
    );
  }

  const stakeholderName = decodeURIComponent(stakeholder);

  const all = parseStakeholderTailoring(content);
  const original = all.find((s) => s.stakeholder === stakeholderName);
  if (!original) {
    return NextResponse.json(
      { error: `Stakeholder "${stakeholderName}" not found` },
      { status: 404 }
    );
  }

  const newContent = updateStakeholderTailoringInMarkdown(
    content,
    stakeholderName,
    updated
  );
  await writeDealFile(FILE, newContent);

  const entries = diffAuditEntries(
    stakeholderName,
    original as unknown as Record<string, unknown>,
    updated as unknown as Record<string, unknown>
  );
  if (entries.length > 0) await appendAuditEntries("2b", entries);

  return NextResponse.json({ ok: true, updated });
}
