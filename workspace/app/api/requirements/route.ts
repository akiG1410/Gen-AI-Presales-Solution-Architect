import { NextResponse } from "next/server";
import { readDealFile } from "@/lib/filesystem";
import { parseRequirements } from "@/lib/parsers/requirements";
import { readAuditLog } from "@/lib/audit";
import type { Requirement } from "@/lib/data";

export const dynamic = "force-dynamic";

export async function GET() {
  const content = await readDealFile("_psa-output/02-requirements.md");
  if (!content) {
    return NextResponse.json([] as Requirement[]);
  }

  const requirements = parseRequirements(content);

  // Overlay SA edits from audit log: restore modifiedBy and override fields
  const auditLog = await readAuditLog(2);
  if (auditLog.length > 0) {
    // Build a map of id → {field: saValue} for latest SA override per field
    const overrides: Record<string, Record<string, string>> = {};
    for (const entry of auditLog) {
      if (!overrides[entry.id]) overrides[entry.id] = {};
      overrides[entry.id][entry.field] = entry.saValue;
    }
    // Apply overrides
    for (const req of requirements) {
      const o = overrides[req.id];
      if (!o) continue;
      if (o.priority !== undefined) {
        req.originalPriority = req.priority;
        (req as Requirement).priority = o.priority as Requirement["priority"];
        // Clear false positive when original matches current
        if (req.originalPriority === req.priority) {
          delete req.originalPriority;
        }
      }
      if (o.compliance !== undefined) {
        req.originalCompliance = req.compliance;
        (req as Requirement).compliance = o.compliance as Requirement["compliance"];
        if (req.originalCompliance === req.compliance) {
          delete req.originalCompliance;
        }
      }
      if (o.title !== undefined) req.title = o.title;
      if (o.mapping !== undefined) req.mapping = o.mapping;
      req.modifiedBy = "SA";
    }
  }

  return NextResponse.json(requirements);
}
