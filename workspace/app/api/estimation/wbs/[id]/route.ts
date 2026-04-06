import { NextRequest, NextResponse } from "next/server";
import { readDealFile, writeDealFile } from "@/lib/filesystem";
import { parseEstimation } from "@/lib/parsers/estimation";
import { serializeEstimation } from "@/lib/serializers/estimation";
import { appendAuditEntries } from "@/lib/audit";
import type { AuditEntry } from "@/lib/audit";

export const dynamic = "force-dynamic";

const EST_FILE = "_psa-output/05-estimation.md";

export async function PUT(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const { id } = await Promise.resolve(params);
  const body = await req.json();

  const content = await readDealFile(EST_FILE);
  if (!content) {
    return NextResponse.json({ error: "Estimation file not found" }, { status: 404 });
  }

  const data = parseEstimation(content);
  const idx = data.wbsPhases.findIndex((p) => p.id === id);
  if (idx === -1) {
    return NextResponse.json({ error: "WBS phase not found" }, { status: 404 });
  }

  const original = data.wbsPhases[idx];
  const auditEntries: AuditEntry[] = [];

  // Update tasks if provided
  if (body.tasks !== undefined) {
    if (JSON.stringify(body.tasks) !== JSON.stringify(original.tasks)) {
      auditEntries.push({
        id,
        field: "tasks",
        agentValue: JSON.stringify(original.tasks),
        saValue: JSON.stringify(body.tasks),
        timestamp: new Date().toISOString(),
      });
    }
    data.wbsPhases[idx] = { ...original, tasks: body.tasks };
  }

  // Update allocation percent with proportional normalization
  if (body.allocationPercent !== undefined && body.allocationPercent !== original.allocationPercent) {
    const newPercent = body.allocationPercent;
    const oldPercent = original.allocationPercent;

    auditEntries.push({
      id,
      field: "allocationPercent",
      agentValue: String(oldPercent),
      saValue: String(newPercent),
      timestamp: new Date().toISOString(),
    });

    // Set the edited phase's new percentage
    data.wbsPhases[idx] = { ...data.wbsPhases[idx], allocationPercent: newPercent };

    // Proportional normalization: remaining phases scale to fill 100%
    const remaining = 100 - newPercent;
    const otherPhases = data.wbsPhases.filter((_, i) => i !== idx);
    const otherTotal = otherPhases.reduce((sum, p) => sum + p.allocationPercent, 0);

    if (otherTotal > 0) {
      // Scale each other phase proportionally
      let allocated = newPercent;
      let largestIdx = -1;
      let largestVal = -1;

      for (let i = 0; i < data.wbsPhases.length; i++) {
        if (i === idx) continue;
        const scaled = Math.round((data.wbsPhases[i].allocationPercent / otherTotal) * remaining);
        data.wbsPhases[i] = { ...data.wbsPhases[i], allocationPercent: scaled };
        allocated += scaled;
        if (scaled > largestVal) {
          largestVal = scaled;
          largestIdx = i;
        }
      }

      // Rounding correction: apply remainder to largest phase
      const diff = 100 - allocated;
      if (diff !== 0 && largestIdx !== -1) {
        data.wbsPhases[largestIdx] = {
          ...data.wbsPhases[largestIdx],
          allocationPercent: data.wbsPhases[largestIdx].allocationPercent + diff,
        };
      }
    }
  }

  const newContent = serializeEstimation(data);
  await writeDealFile(EST_FILE, newContent);
  if (auditEntries.length > 0) {
    await appendAuditEntries(5, auditEntries);
  }

  return NextResponse.json({ ok: true, data });
}
