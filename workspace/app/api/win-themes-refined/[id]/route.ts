import { NextRequest, NextResponse } from "next/server";
import { readDealFile, writeDealFile } from "@/lib/filesystem";
import { parseRefinedWinThemes } from "@/lib/parsers/win-strategy";
import {
  updateRefinedWinThemeInMarkdown,
  removeRefinedWinThemeFromMarkdown,
} from "@/lib/serializers/win-strategy";
import {
  appendAuditEntries,
  diffAuditEntries,
  flattenForAudit,
} from "@/lib/audit";
import type { RefinedWinTheme } from "@/lib/data";

export const dynamic = "force-dynamic";

const FILE = "_psa-output/02b-win-strategy.md";

export async function PUT(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const { id } = await Promise.resolve(params);
  const updated = (await req.json()) as RefinedWinTheme;

  const content = await readDealFile(FILE);
  if (!content) {
    return NextResponse.json(
      { error: "02b-win-strategy.md not found" },
      { status: 404 }
    );
  }

  const all = parseRefinedWinThemes(content);
  const original = all.find((t) => t.id === id);
  if (!original) {
    return NextResponse.json(
      { error: `Refined win theme ${id} not found` },
      { status: 404 }
    );
  }

  const newContent = updateRefinedWinThemeInMarkdown(content, original.title, {
    ...updated,
    id,
  });
  await writeDealFile(FILE, newContent);

  const entries = diffAuditEntries(
    id,
    flattenForAudit(original as unknown as Record<string, unknown>),
    flattenForAudit({ ...updated, id } as unknown as Record<string, unknown>)
  );
  if (entries.length > 0) await appendAuditEntries("2b", entries);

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

  const all = parseRefinedWinThemes(content);
  const theme = all.find((t) => t.id === id);
  if (!theme) {
    return NextResponse.json(
      { error: `Refined win theme ${id} not found` },
      { status: 404 }
    );
  }

  const newContent = removeRefinedWinThemeFromMarkdown(content, theme.title);
  await writeDealFile(FILE, newContent);

  await appendAuditEntries("2b", [
    {
      id,
      field: "_deleted",
      agentValue: theme.title,
      saValue: "",
      timestamp: new Date().toISOString(),
    },
  ]);

  return NextResponse.json({ ok: true, deleted: id });
}
