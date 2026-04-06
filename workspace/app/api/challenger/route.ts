import { NextResponse } from "next/server";
import { readDealFile } from "@/lib/filesystem";
import {
  parseChallengerNarrative,
  parseStakeholderTailoring,
  parseObjectionCounters,
} from "@/lib/parsers/win-strategy";

export const dynamic = "force-dynamic";

const FILE = "_psa-output/02b-win-strategy.md";

export async function GET() {
  const content = await readDealFile(FILE);
  if (!content) {
    return NextResponse.json({
      narrative: null,
      stakeholders: [],
      objections: [],
    });
  }

  return NextResponse.json({
    narrative: parseChallengerNarrative(content),
    stakeholders: parseStakeholderTailoring(content),
    objections: parseObjectionCounters(content),
  });
}
