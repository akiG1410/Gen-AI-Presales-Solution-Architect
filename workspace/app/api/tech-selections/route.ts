import { NextResponse } from "next/server";
import { readDealFile } from "@/lib/filesystem";
import { parseArchitecture } from "@/lib/parsers/architecture";

export const dynamic = "force-dynamic";

const ARCH_FILE = "_psa-output/04-architecture.md";

export async function GET() {
  const content = await readDealFile(ARCH_FILE);
  if (!content) {
    return NextResponse.json(
      { error: "Architecture file not found" },
      { status: 404 }
    );
  }
  const data = parseArchitecture(content);
  const allSelections = data.layers
    .sort((a, b) => a.layerNumber - b.layerNumber)
    .flatMap((layer) => layer.techSelections);
  return NextResponse.json(allSelections);
}
