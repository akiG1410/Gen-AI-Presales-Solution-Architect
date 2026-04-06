import { NextResponse } from "next/server";
import { readDealFile, getDealFileStat } from "@/lib/filesystem";

export const dynamic = "force-dynamic";

const PHASES: readonly { number: number; name: string; file: string | null; mvp: boolean }[] = [
  { number: 0, name: "Qualification", file: "_psa-output/01-qualification.md", mvp: false },
  { number: 1, name: "Discovery & Requirements", file: "_psa-output/02-requirements.md", mvp: true },
  { number: 2, name: "Win Strategy", file: "_psa-output/02b-win-strategy.md", mvp: false },
  { number: 3, name: "Solution Mapping", file: "_psa-output/03-component-mapping.md", mvp: false },
  { number: 4, name: "Architecture", file: "_psa-output/04-architecture.md", mvp: false },
  { number: 5, name: "Estimation", file: "_psa-output/05-estimation.md", mvp: false },
  { number: 6, name: "Staffing", file: "_psa-output/06-staffing.md", mvp: false },
  { number: 7, name: "Solution Plan", file: "_psa-output/07-solution-plan.md", mvp: false },
];

function deriveStatus(
  content: string | null
): "complete" | "in-progress" | "not-started" {
  if (!content || content.trim().length < 50) return "not-started";
  if (content.trim().length < 500) return "in-progress";
  return "complete";
}

export async function GET() {
  const results = await Promise.all(
    PHASES.map(async (phase) => {
      if (!phase.file) {
        return {
          number: phase.number,
          name: phase.name,
          status: "not-started" as const,
          mvp: phase.mvp,
          lastModified: null,
        };
      }
      const [content, stat] = await Promise.all([
        readDealFile(phase.file),
        getDealFileStat(phase.file),
      ]);
      return {
        number: phase.number,
        name: phase.name,
        status: deriveStatus(content),
        mvp: phase.mvp,
        lastModified: stat?.mtime?.toISOString() ?? null,
      };
    })
  );

  // Most recent modification across all output files
  const timestamps = results
    .map((p) => p.lastModified)
    .filter(Boolean) as string[];
  const lastRun =
    timestamps.length > 0
      ? timestamps.reduce((a, b) => (a > b ? a : b))
      : null;

  return NextResponse.json({ phases: results, lastRun });
}
