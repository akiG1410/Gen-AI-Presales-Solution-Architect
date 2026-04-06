import { NextResponse } from "next/server";
import { readDealFile } from "@/lib/filesystem";
import { parseComponentMapping } from "@/lib/parsers/component-mapping";
import type { SharedComponent } from "@/lib/data";

export const dynamic = "force-dynamic";

export async function GET() {
  const content = await readDealFile("_psa-output/03-component-mapping.md");
  if (!content) {
    return NextResponse.json([] as SharedComponent[]);
  }

  const data = parseComponentMapping(content);
  return NextResponse.json(data.sharedComponents);
}
