import { NextRequest, NextResponse } from "next/server";
import { readDealFile, writeDealFile } from "@/lib/filesystem";
import { parseSolutionPlan } from "@/lib/parsers/solution-plan";
import { serializeSolutionPlan } from "@/lib/serializers/solution-plan";
import { appendAuditEntries } from "@/lib/audit";
import type { RACIValue } from "@/lib/data";

export const dynamic = "force-dynamic";

const SP_FILE = "_psa-output/07-solution-plan.md";

const VALID_VALUES: RACIValue[] = ["R", "A", "C", "I", ""];

export async function PUT(req: NextRequest) {
  const body = await req.json();
  const { phase, activity, role, value } = body as {
    phase: string;
    activity: string;
    role: string;
    value: RACIValue;
  };

  if (!VALID_VALUES.includes(value)) {
    return NextResponse.json({ ok: false, error: "Invalid RACI value" }, { status: 400 });
  }

  const content = await readDealFile(SP_FILE);
  if (!content) {
    return NextResponse.json({ error: "Solution plan file not found" }, { status: 404 });
  }

  const data = parseSolutionPlan(content);
  const actIdx = data.raciMatrix.findIndex(
    (a) => a.phase === phase && a.activity === activity
  );
  if (actIdx === -1) {
    return NextResponse.json(
      { ok: false, error: `Activity "${activity}" in phase "${phase}" not found` },
      { status: 404 }
    );
  }

  const actEntry = data.raciMatrix[actIdx];

  // Single-A validation: only one Accountable per activity
  if (value === "A") {
    for (const [existingRole, existingValue] of Object.entries(actEntry.assignments)) {
      if (existingValue === "A" && existingRole !== role) {
        return NextResponse.json(
          {
            ok: false,
            error: "Only one Accountable per activity",
            existingA: existingRole,
          },
          { status: 400 }
        );
      }
    }
  }

  const oldValue = actEntry.assignments[role] ?? "";
  actEntry.assignments[role] = value;
  actEntry.modifiedBy = "SA";

  const secIdx = data.sections.findIndex((s) => s.number === 12);
  if (secIdx !== -1) data.sections[secIdx].modifiedBy = "SA";

  const newContent = serializeSolutionPlan(data);
  await writeDealFile(SP_FILE, newContent);

  if (oldValue !== value) {
    await appendAuditEntries(7, [
      {
        id: `RACI-${phase}-${activity}`,
        field: role,
        agentValue: oldValue,
        saValue: value,
        timestamp: new Date().toISOString(),
      },
    ]);
  }

  return NextResponse.json({ ok: true, updated: actEntry });
}
