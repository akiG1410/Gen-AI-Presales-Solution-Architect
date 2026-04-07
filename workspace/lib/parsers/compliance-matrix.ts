import type { Compliance, Risk } from "@/lib/data";

export interface ComplianceRow {
  reqRef: string;
  requirementText: string;
  category: string;
  priority: string;
  complianceStatus: Compliance;
  proposalSection: string;
  owner: string;
  evalWeight: string;
  riskLevel: Risk;
  evidenceProof: string;
  notes: string;
}

function normalizeComplianceStatus(raw: string): Compliance {
  const s = raw.trim().toLowerCase();
  if (s === "compliant") return "Full";
  if (s === "non-compliant" || s === "non compliant") return "Gap";
  if (s === "partial") return "Partial";
  if (s === "at risk") return "At Risk";
  return "N/A";
}

function normalizeRiskLevel(raw: string): Risk {
  const s = raw.trim().toLowerCase();
  if (s === "green" || s === "low") return "Low";
  if (s === "yellow" || s === "medium") return "Medium";
  if (s === "red" || s === "high") return "High";
  return "Medium";
}

/** Split a markdown table row into cell strings, trimming whitespace */
function splitRow(line: string): string[] {
  return line
    .replace(/^\|/, "")
    .replace(/\|$/, "")
    .replace(/\\\|/g, "%%PIPE%%")
    .split("|")
    .map((c) => c.trim().replace(/%%PIPE%%/g, "|"));
}

/** Returns true if all cells look like separator dashes */
function isSeparatorRow(cells: string[]): boolean {
  return cells.every((c) => /^[-:]+$/.test(c));
}

export function parseComplianceMatrix(content: string): ComplianceRow[] {
  const rows: ComplianceRow[] = [];
  const lines = content.split("\n");

  // Find the header row that contains "Req Ref"
  let inTable = false;
  let headerSkipped = false;

  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed.startsWith("|")) {
      // If we were in a table and now hit a non-table line, stop
      if (inTable) break;
      continue;
    }

    const cells = splitRow(trimmed);

    // Detect header row
    if (!inTable) {
      const lower = cells.map((c) => c.toLowerCase());
      if (lower.some((c) => c.includes("req ref") || c === "req ref")) {
        inTable = true;
        headerSkipped = false;
        continue;
      }
      continue;
    }

    // Skip separator row
    if (!headerSkipped) {
      if (isSeparatorRow(cells)) {
        headerSkipped = true;
        continue;
      }
    }

    // Skip rows that don't look like data (empty or only dashes)
    if (cells.length < 11) continue;
    if (!cells[0].match(/^REQ-\d+/i)) continue;

    rows.push({
      reqRef: cells[0],
      requirementText: cells[1],
      category: cells[2],
      priority: cells[3],
      complianceStatus: normalizeComplianceStatus(cells[4]),
      proposalSection: cells[5],
      owner: cells[6],
      evalWeight: cells[7],
      riskLevel: normalizeRiskLevel(cells[8]),
      evidenceProof: cells[9],
      notes: cells[10],
    });
  }

  return rows;
}
