import { NextRequest, NextResponse } from "next/server";
import { readDealFile, writeDealFile } from "@/lib/filesystem";
import {
  parseCompetitors,
  parseEvaluationCriteria,
  parseCompetitorScores,
} from "@/lib/parsers/win-strategy";
import { appendAuditEntries } from "@/lib/audit";
import { updateCompetitorScoreInMarkdown } from "@/lib/serializers/win-strategy";

export const dynamic = "force-dynamic";

const FILE = "_psa-output/02b-win-strategy.md";

export async function PUT(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const { id } = await Promise.resolve(params);
  const { score } = (await req.json()) as { score: number };

  const [competitorId, criterionId] = id.split("_");

  const content = await readDealFile(FILE);
  if (!content) {
    return NextResponse.json(
      { error: "02b-win-strategy.md not found" },
      { status: 404 }
    );
  }

  const competitors = parseCompetitors(content);
  const criteria = parseEvaluationCriteria(content);

  const competitor = competitors.find((c) => c.id === competitorId);
  const criterion = criteria.find((c) => c.id === criterionId);

  if (!competitor || !criterion) {
    return NextResponse.json(
      { error: `Competitor or criterion not found for ${id}` },
      { status: 404 }
    );
  }

  const scores = parseCompetitorScores(content, competitors, criteria);
  const original = scores.find(
    (s) => s.competitorId === competitorId && s.criterionId === criterionId
  );

  const newContent = updateCompetitorScoreInMarkdown(
    content,
    criterion.name,
    competitor.name,
    score
  );
  await writeDealFile(FILE, newContent);

  if (original && original.score !== score) {
    await appendAuditEntries("2b", [
      {
        id,
        field: "score",
        agentValue: String(original.score),
        saValue: String(score),
        timestamp: new Date().toISOString(),
      },
    ]);
  }

  return NextResponse.json({
    ok: true,
    updated: { competitorId, criterionId, score },
  });
}
