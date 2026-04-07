import type { Confidence } from "@/lib/data";

export interface ParsedAssumption {
  id: string;
  phase: string;
  text: string;
  confidence: Confidence;
  impact: string;
  source: string;
  status: string;
}

function normalizeConfidence(raw: string): Confidence {
  const s = raw.trim().toLowerCase();
  if (s === "high") return "High";
  if (s === "low") return "Low";
  return "Medium";
}

/** Split a markdown table row into cell strings */
function splitRow(line: string): string[] {
  return line
    .replace(/^\|/, "")
    .replace(/\|$/, "")
    .replace(/\\\|/g, "%%PIPE%%")
    .split("|")
    .map((c) => c.trim().replace(/%%PIPE%%/g, "|"));
}

function isSeparatorRow(cells: string[]): boolean {
  return cells.every((c) => /^[-:]+$/.test(c));
}

export function parseAssumptionsLog(content: string): ParsedAssumption[] {
  const results: ParsedAssumption[] = [];
  const lines = content.split("\n");

  let inTable = false;
  let headerSkipped = false;

  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed.startsWith("|")) {
      if (inTable) break;
      continue;
    }

    const cells = splitRow(trimmed);

    if (!inTable) {
      const lower = cells.map((c) => c.toLowerCase());
      // Header row has: ID, Phase, Assumption, Confidence, Impact, Source, Status
      if (lower[0] === "id" && lower.some((c) => c === "phase")) {
        inTable = true;
        headerSkipped = false;
        continue;
      }
      continue;
    }

    if (!headerSkipped) {
      if (isSeparatorRow(cells)) {
        headerSkipped = true;
        continue;
      }
    }

    if (cells.length < 7) continue;
    if (!cells[0].match(/^ASM-\d+/i)) continue;

    results.push({
      id: cells[0],
      phase: cells[1],
      text: cells[2],
      confidence: normalizeConfidence(cells[3]),
      impact: cells[4],
      source: cells[5],
      status: cells[6] || "OPEN",
    });
  }

  return results;
}
