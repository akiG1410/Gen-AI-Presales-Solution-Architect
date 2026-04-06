import { NextRequest, NextResponse } from "next/server";
import { readDealFile, writeDealFile } from "@/lib/filesystem";
import { parseWinThemes } from "@/lib/parsers/win-themes";
import { addWinThemeToMarkdown } from "@/lib/serializers/win-themes";
import type { WinTheme } from "@/lib/data";

export const dynamic = "force-dynamic";

export async function GET() {
  const content = await readDealFile("_psa-output/02-requirements.md");
  if (!content) {
    return NextResponse.json([] as WinTheme[]);
  }
  return NextResponse.json(parseWinThemes(content));
}

export async function POST(req: NextRequest) {
  const body = (await req.json()) as WinTheme;

  const content = await readDealFile("_psa-output/02-requirements.md");
  if (!content) {
    return NextResponse.json(
      { error: "02-requirements.md not found" },
      { status: 404 }
    );
  }

  const existing = parseWinThemes(content);
  const nextIndex = existing.length + 1;
  const newId = `WT-${String(nextIndex).padStart(3, "0")}`;

  const theme: WinTheme = {
    ...body,
    id: newId,
    saAdded: true,
  };

  const newContent = addWinThemeToMarkdown(content, theme, nextIndex);
  await writeDealFile("_psa-output/02-requirements.md", newContent);

  return NextResponse.json(theme, { status: 201 });
}
