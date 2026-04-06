import { NextResponse } from "next/server";
import { getDealFileStat } from "@/lib/filesystem";

export const dynamic = "force-dynamic";

const PHASES: readonly { number: number; file: string | null }[] = [
  { number: 0, file: "_psa-output/01-qualification.md" },
  { number: 1, file: "_psa-output/02-requirements.md" },
  { number: 2, file: null },
  { number: 3, file: "_psa-output/03-component-mapping.md" },
  { number: 4, file: "_psa-output/04-architecture.md" },
  { number: 5, file: "_psa-output/05-estimation.md" },
  { number: 6, file: "_psa-output/06-staffing.md" },
  { number: 7, file: "_psa-output/07-solution-plan.md" },
];

export async function GET() {
  const phases = await Promise.all(
    PHASES.map(async (p) => {
      if (!p.file) {
        return { number: p.number, lastModified: null };
      }
      const stat = await getDealFileStat(p.file);
      return {
        number: p.number,
        lastModified: stat?.mtime?.toISOString() ?? null,
      };
    })
  );

  // Phase N+1 is stale if phase N was modified more recently than phase N+1
  const stalePhases: number[] = [];
  for (let i = 0; i < phases.length - 1; i++) {
    const upstream = phases[i];
    const downstream = phases[i + 1];
    if (
      upstream.lastModified &&
      downstream.lastModified &&
      upstream.lastModified > downstream.lastModified
    ) {
      stalePhases.push(downstream.number);
    }
  }

  return NextResponse.json({ phases, stalePhases });
}
