import { NextResponse } from "next/server";
import { readDealFile } from "@/lib/filesystem";
import {
  parseCompetitors,
  parseEvaluationCriteria,
  parseCompetitorScores,
  parseCompetitorSummaries,
} from "@/lib/parsers/win-strategy";

export const dynamic = "force-dynamic";

const FILE = "_psa-output/02b-win-strategy.md";

export async function GET() {
  const content = await readDealFile(FILE);
  if (!content) {
    return NextResponse.json({
      competitors: [],
      criteria: [],
      scores: [],
      summaries: [],
    });
  }

  const competitors = parseCompetitors(content);
  const criteria = parseEvaluationCriteria(content);
  const scores = parseCompetitorScores(content, competitors, criteria);
  const summaries = parseCompetitorSummaries(content, competitors);

  return NextResponse.json({ competitors, criteria, scores, summaries });
}
