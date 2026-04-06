import type { ComplianceRow, Compliance, Risk } from "@/lib/data";

/**
 * Updates a single compliance row in the markdown table.
 * Returns the modified content string (caller writes to disk).
 */
export function updateComplianceRowInMarkdown(
  content: string,
  updated: ComplianceRow
): string {
  const lines = content.split("\n");
  const result: string[] = [];

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (!line.startsWith("|")) {
      result.push(line);
      continue;
    }

    const cells = line
      .split("|")
      .map((c) => c.trim())
      .filter((c) => c.length > 0);

    if (cells[0] !== updated.reqRef) {
      result.push(line);
      continue;
    }

    // Rebuild 11-column row with denormalized values
    result.push(
      `| ${updated.reqRef} | ${updated.requirementText} | ${updated.category} | ${updated.priority} | ${denormalizeCompliance(updated.complianceStatus)} | ${updated.proposalSection} | ${updated.owner} | ${updated.evalWeight} | ${denormalizeRisk(updated.riskLevel)} | ${updated.evidenceProof} | ${updated.notes} |`
    );

    // Add SA-modified comment marker
    const today = new Date().toISOString().slice(0, 10);
    if (i + 1 < lines.length && lines[i + 1].match(/^<!-- SA-modified:/)) {
      i++; // skip old marker
    }
    result.push(`<!-- SA-modified: ${today} -->`);
  }

  return result.join("\n");
}

/** Denormalize compliance status back to agent format for markdown */
function denormalizeCompliance(status: Compliance): string {
  if (status === "Full") return "Compliant";
  if (status === "Gap") return "Non-Compliant";
  if (status === "Partial") return "Partial";
  if (status === "At Risk") return "At Risk";
  return "N/A";
}

/** Denormalize risk level back to agent format for markdown */
function denormalizeRisk(risk: Risk): string {
  if (risk === "High") return "Red";
  if (risk === "Medium") return "Yellow";
  return "Green";
}
