import { NextRequest, NextResponse } from "next/server";
import { readDealFile, writeDealFile } from "@/lib/filesystem";
import { parseSWOTStrategyImplications } from "@/lib/parsers/win-strategy";
import { updateSWOTImplicationInMarkdown } from "@/lib/serializers/win-strategy";
import { appendAuditEntries, diffAuditEntries } from "@/lib/audit";
import type { SWOTStrategyImplication } from "@/lib/data";

export const dynamic = "force-dynamic";

const FILE = "_psa-output/02b-win-strategy.md";

export async function GET() {
  const content = await readDealFile(FILE);
  if (!content) return NextResponse.json([] as SWOTStrategyImplication[]);
  return NextResponse.json(parseSWOTStrategyImplications(content));
}

export async function PUT(req: NextRequest) {
  const updated = (await req.json()) as SWOTStrategyImplication;

  const content = await readDealFile(FILE);
  if (!content) {
    return NextResponse.json(
      { error: "02b-win-strategy.md not found" },
      { status: 404 }
    );
  }

  const all = parseSWOTStrategyImplications(content);
  const original = all.find((s) => s.strategy === updated.strategy);

  const newContent = updateSWOTImplicationInMarkdown(
    content,
    updated.strategy,
    updated
  );
  await writeDealFile(FILE, newContent);

  if (original) {
    const entries = diffAuditEntries(
      updated.strategy,
      original as unknown as Record<string, unknown>,
      updated as unknown as Record<string, unknown>
    );
    if (entries.length > 0) await appendAuditEntries("2b", entries);
  }

  return NextResponse.json({ ok: true, updated });
}
