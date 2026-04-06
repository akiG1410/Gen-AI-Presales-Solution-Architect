import type {
  ArchitectureData,
  TechSelection,
} from "@/lib/data";

export function serializeTechSelectionsTable(selections: TechSelection[]): string {
  const lines: string[] = [];
  lines.push("| ID | Component | Selected Technology | Rationale | Alternatives Considered | Modified By |");
  lines.push("|---|---|---|---|---|---|");
  for (const s of selections) {
    lines.push(`| ${s.id} | ${s.component} | ${s.selectedTechnology} | ${s.rationale} | ${s.alternativesConsidered} | ${s.modifiedBy} |`);
  }
  return lines.join("\n");
}

export function serializeTechSummaryTable(allSelections: TechSelection[]): string {
  const lines: string[] = [];
  lines.push("| ID | Layer | Component | Selected Technology | Modified By |");
  lines.push("|---|---|---|---|---|");
  for (const s of allSelections) {
    lines.push(`| ${s.id} | ${s.layer} | ${s.component} | ${s.selectedTechnology} | ${s.modifiedBy} |`);
  }
  return lines.join("\n");
}

export function serializeArchitecture(data: ArchitectureData): string {
  const lines: string[] = [];
  const m = data.metadata;

  // Title — extract company name from engagement (before " — ")
  const dashIdx = m.engagement.indexOf(" — ");
  const companyName = dashIdx >= 0 ? m.engagement.substring(0, dashIdx) : m.engagement;
  lines.push(`# Architecture Design — ${companyName}`);
  lines.push("");

  // Metadata table
  lines.push("| Field | Value |");
  lines.push("|---|---|");
  lines.push(`| Engagement | ${m.engagement} |`);
  lines.push(`| Date | ${m.date} |`);
  lines.push(`| SA | ${m.sa} |`);
  lines.push(`| Status | ${m.status} |`);
  lines.push(`| Cloud Platform | ${m.cloudPlatform} |`);
  lines.push(`| Architecture Pattern | ${m.architecturePattern} |`);
  lines.push("");
  lines.push("---");
  lines.push("");

  // Executive Summary
  lines.push("## Executive Summary");
  lines.push("");
  lines.push(data.executiveSummary);
  lines.push("");
  lines.push("---");
  lines.push("");

  // Layer sections (sorted by layerNumber)
  const sortedLayers = [...data.layers].sort((a, b) => a.layerNumber - b.layerNumber);

  for (const layer of sortedLayers) {
    lines.push(`## Layer ${layer.layerNumber} — ${layer.layer}`);
    lines.push("");

    // Narrative
    lines.push("### Narrative");
    lines.push("");
    lines.push(layer.narrative);
    lines.push("");

    // Technology Selections
    lines.push("### Technology Selections");
    lines.push("");
    lines.push(serializeTechSelectionsTable(layer.techSelections));
    lines.push("");

    // Diagram (optional)
    if (layer.diagram) {
      lines.push("### Diagram");
      lines.push("");
      lines.push("```mermaid");
      lines.push(layer.diagram.code);
      lines.push("```");
      lines.push("");
    }

    lines.push("---");
    lines.push("");
  }

  // Technology Selection Summary — regenerated from layer selections
  const allSelections = sortedLayers.flatMap((l) => l.techSelections);
  lines.push("## Technology Selection Summary");
  lines.push("");
  lines.push(serializeTechSummaryTable(allSelections));
  lines.push("");
  lines.push("---");
  lines.push("");

  // Deployment Notes
  lines.push("## Deployment Notes");
  lines.push("");
  lines.push("### Environments");
  lines.push("");
  lines.push(data.deploymentNotes.environments);
  lines.push("");
  lines.push("### Scaling Considerations");
  lines.push("");
  lines.push(data.deploymentNotes.scalingConsiderations);
  lines.push("");
  lines.push("### Cost Optimization");
  lines.push("");
  lines.push(data.deploymentNotes.costOptimization);
  lines.push("");

  return lines.join("\n");
}
