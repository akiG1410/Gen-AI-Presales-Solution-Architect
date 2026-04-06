// Sidecar audit log for tracking agent-original vs SA-modified field values.
// Written alongside each phase output file as `<filename>.audit.json`.

import { readDealFile, writeDealFile } from "@/lib/filesystem";

export interface AuditEntry {
  id: string; // requirement/assumption/etc. ID
  field: string; // field name that was changed
  agentValue: string; // value before SA edit
  saValue: string; // value after SA edit
  timestamp: string; // ISO timestamp
}

const AUDIT_FILES: Record<string | number, string> = {
  2: "_psa-output/02-requirements.audit.json",
  "2a": "_psa-output/02a-compliance-matrix.audit.json",
  "2w": "_psa-output/02-requirements.win-themes.audit.json",
  3: "_psa-output/03-component-mapping.audit.json",
  4: "_psa-output/04-architecture.audit.json",
  asm: "_psa-state/assumptions-log.audit.json",
  "2b": "_psa-output/02b-win-strategy.audit.json",
  "2b-swot": "_psa-output/02b-win-strategy.swot.audit.json",
  "2b-risk": "_psa-output/02b-win-strategy.risk.audit.json",
  5: "_psa-output/05-estimation.audit.json",
  6: "_psa-output/06-staffing.audit.json",
  7: "_psa-output/07-solution-plan.audit.json",
};

export async function readAuditLog(phase: number | string): Promise<AuditEntry[]> {
  const path = AUDIT_FILES[phase];
  if (!path) return [];
  const content = await readDealFile(path);
  if (!content) return [];
  try {
    return JSON.parse(content) as AuditEntry[];
  } catch {
    return [];
  }
}

export async function appendAuditEntries(
  phase: number | string,
  entries: AuditEntry[]
): Promise<void> {
  const path = AUDIT_FILES[phase];
  if (!path || entries.length === 0) return;

  const existing = await readAuditLog(phase);
  await writeDealFile(path, JSON.stringify([...existing, ...entries], null, 2));
}

/** Flatten nested objects to dot-notation keys for auditing */
export function flattenForAudit(
  obj: Record<string, unknown>,
  prefix = ""
): Record<string, unknown> {
  const result: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(obj)) {
    const path = prefix ? `${prefix}.${key}` : key;
    if (value !== null && typeof value === "object" && !Array.isArray(value)) {
      Object.assign(
        result,
        flattenForAudit(value as Record<string, unknown>, path)
      );
    } else {
      result[path] = value;
    }
  }
  return result;
}

/** Build audit entries by diffing original vs updated object */
export function diffAuditEntries(
  id: string,
  original: Record<string, unknown>,
  updated: Record<string, unknown>
): AuditEntry[] {
  const timestamp = new Date().toISOString();
  return Object.keys(updated)
    .filter(
      (key) =>
        updated[key] !== original[key] &&
        key !== "modifiedBy" &&
        key !== "originalPriority" &&
        key !== "originalCompliance"
    )
    .map((field) => ({
      id,
      field,
      agentValue: String(original[field] ?? ""),
      saValue: String(updated[field] ?? ""),
      timestamp,
    }));
}
