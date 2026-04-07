import { NextRequest, NextResponse } from "next/server";
import { readDealFile, writeDealFile } from "@/lib/filesystem";
import { parseWinThemes } from "@/lib/parsers/win-themes";
import {
  updateWinThemeInMarkdown,
  removeWinThemeFromMarkdown,
} from "@/lib/serializers/win-themes";
import { appendAuditEntries, diffAuditEntries } from "@/lib/audit";
import type { WinTheme } from "@/lib/data";

export const dynamic = "force-dynamic";

export async function PUT(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const { id } = await Promise.resolve(params);
  const updated = (await req.json()) as WinTheme;

  const content = await readDealFile("_psa-output/02-requirements.md");
  if (!content) {
    return NextResponse.json(
      { error: "02-requirements.md not found" },
      { status: 404 }
    );
  }

  const all = parseWinThemes(content);
  const original = all.find((t) => t.id === id);
  if (!original) {
    return NextResponse.json(
      { error: `Win theme ${id} not found` },
      { status: 404 }
    );
  }

  const newContent = updateWinThemeInMarkdown(
    content,
    original.title,
    updated,
    original.id
  );
  await writeDealFile("_psa-output/02-requirements.md", newContent);

  const entries = diffAuditEntries(
    id,
    original as unknown as Record<string, unknown>,
    updated as unknown as Record<string, unknown>
  );
  if (entries.length > 0) {
    await appendAuditEntries("2w", entries);
  }

  return NextResponse.json({ ok: true, updated: { ...updated, id } });
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: { id: string } }
) {
  const { id } = await Promise.resolve(params);

  const content = await readDealFile("_psa-output/02-requirements.md");
  if (!content) {
    return NextResponse.json(
      { error: "02-requirements.md not found" },
      { status: 404 }
    );
  }

  const all = parseWinThemes(content);
  const theme = all.find((t) => t.id === id);
  if (!theme) {
    return NextResponse.json(
      { error: `Win theme ${id} not found` },
      { status: 404 }
    );
  }

  const newContent = removeWinThemeFromMarkdown(content, theme.title);
  await writeDealFile("_psa-output/02-requirements.md", newContent);

  await appendAuditEntries("2w", [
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
