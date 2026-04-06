import { NextResponse } from "next/server";
import { readDealFile } from "@/lib/filesystem";
import { parseComponentMapping } from "@/lib/parsers/component-mapping";
import type { ComponentMappingData } from "@/lib/data";

export const dynamic = "force-dynamic";

const EMPTY: ComponentMappingData = {
  mappings: [],
  sharedComponents: [],
  techConstraints: [],
};

export async function GET() {
  const content = await readDealFile("_psa-output/03-component-mapping.md");
  if (!content) {
    return NextResponse.json(EMPTY);
  }

  const data = parseComponentMapping(content);
  return NextResponse.json(data);
}
