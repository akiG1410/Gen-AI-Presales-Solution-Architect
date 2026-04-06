import { NextRequest, NextResponse } from "next/server";
import { readDealFile, writeDealFile } from "@/lib/filesystem";
import { parseStrategySections } from "@/lib/parsers/win-strategy";
import { updateStrategySectionInMarkdown } from "@/lib/serializers/win-strategy";
import { appendAuditEntries, diffAuditEntries } from "@/lib/audit";
import type { StrategySection } from "@/lib/data";

export const dynamic = "force-dynamic";

const FILE = "_psa-output/02b-win-strategy.md";

export async function PUT(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const { id } = await Promise.resolve(params);
  const updated = (await req.json()) as StrategySection;

  const content = await readDealFile(FILE);
  if (!content) {
    return NextResponse.json(
      { error: "02b-win-strategy.md not found" },
      { status: 404 }
    );
  }

  const sections = parseStrategySections(content);
  const original = sections.find((s) => s.id === id);
  if (!original) {
    return NextResponse.json(
      { error: `Strategy section ${id} not found` },
      { status: 404 }
    );
  }

  const newContent = updateStrategySectionInMarkdown(
    content,
    original.sectionNumber,
    updated
  );
  await writeDealFile(FILE, newContent);

  const entries = diffAuditEntries(
    id,
    original as unknown as Record<string, unknown>,
    updated as unknown as Record<string, unknown>
  );
  if (entries.length > 0) await appendAuditEntries("2b", entries);

  return NextResponse.json({
    ok: true,
    updated: { ...updated, id, modifiedBy: "SA" },
  });
}
