import { NextRequest, NextResponse } from "next/server";
import { readDealFile, writeDealFile } from "@/lib/filesystem";
import { parseRefinedWinThemes } from "@/lib/parsers/win-strategy";
import { addRefinedWinThemeToMarkdown } from "@/lib/serializers/win-strategy";
import type { RefinedWinTheme } from "@/lib/data";

export const dynamic = "force-dynamic";

const FILE = "_psa-output/02b-win-strategy.md";

export async function GET() {
  const content = await readDealFile(FILE);
  if (!content) return NextResponse.json([] as RefinedWinTheme[]);
  return NextResponse.json(parseRefinedWinThemes(content));
}

export async function POST(req: NextRequest) {
  const body = (await req.json()) as RefinedWinTheme;

  const content = await readDealFile(FILE);
  if (!content) {
    return NextResponse.json(
      { error: "02b-win-strategy.md not found" },
      { status: 404 }
    );
  }

  const existing = parseRefinedWinThemes(content);
  const nextIndex = existing.length + 1;
  const newId = `RWT-${String(nextIndex).padStart(2, "0")}`;

  const theme: RefinedWinTheme = {
    ...body,
    id: newId,
    source: "SA-added",
    modifiedBy: "SA",
  };
  const newContent = addRefinedWinThemeToMarkdown(content, theme, nextIndex);
  await writeDealFile(FILE, newContent);

  return NextResponse.json(theme, { status: 201 });
}
