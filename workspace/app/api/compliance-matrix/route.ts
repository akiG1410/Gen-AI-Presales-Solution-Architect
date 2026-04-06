import { NextResponse } from "next/server";
import { readDealFile } from "@/lib/filesystem";
import { parseComplianceMatrix } from "@/lib/parsers/compliance-matrix";
import { parseRequirements } from "@/lib/parsers/requirements";
import type { ComplianceRow } from "@/lib/data";

export const dynamic = "force-dynamic";

export async function GET() {
  const content = await readDealFile("_psa-output/02a-compliance-matrix.md");
  if (!content) {
    return NextResponse.json([] as ComplianceRow[]);
  }

  const rows = parseComplianceMatrix(content);

  // FIX #15 — Cross-file priority staleness: check requirements for SA-edited priorities
  const reqContent = await readDealFile("_psa-output/02-requirements.md");
  if (reqContent) {
    const requirements = parseRequirements(reqContent);
    const reqMap = new Map(requirements.map((r) => [r.id, r]));
    for (const row of rows) {
      const req = reqMap.get(row.reqRef);
      if (req && req.priority !== row.priority) {
        (row as Record<string, unknown>).saOverridePriority = req.priority;
      }
    }
  }

  return NextResponse.json(rows);
}
