import { NextRequest, NextResponse } from "next/server";
import { readDealFile, writeDealFile } from "@/lib/filesystem";
import { parseSWOTItems } from "@/lib/parsers/win-strategy";
import { addSWOTItemToMarkdown } from "@/lib/serializers/win-strategy";
import type { SWOTItem, SWOTQuadrant } from "@/lib/data";

export const dynamic = "force-dynamic";

const FILE = "_psa-output/02b-win-strategy.md";
const QUADRANTS: SWOTQuadrant[] = ["strengths", "weaknesses", "opportunities", "threats"];

export async function GET() {
  const content = await readDealFile(FILE);
  if (!content) return NextResponse.json([] as SWOTItem[]);

  const all = QUADRANTS.flatMap((q) => parseSWOTItems(content, q));
  return NextResponse.json(all);
}

export async function POST(req: NextRequest) {
  const body = (await req.json()) as SWOTItem;

  const content = await readDealFile(FILE);
  if (!content) {
    return NextResponse.json(
      { error: "02b-win-strategy.md not found" },
      { status: 404 }
    );
  }

  const existing = parseSWOTItems(content, body.quadrant);
  const prefix = body.quadrant[0].toUpperCase();
  const nextNum = existing.length + 1;
  const newId = `SWOT-${prefix}${String(nextNum).padStart(2, "0")}`;

  const item: SWOTItem = { ...body, id: newId, modifiedBy: "SA" };
  const newContent = addSWOTItemToMarkdown(content, item);
  await writeDealFile(FILE, newContent);

  return NextResponse.json(item, { status: 201 });
}
