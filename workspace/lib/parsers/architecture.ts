import type {
  ArchitectureData,
  ArchitectureMetadata,
  ArchitectureLayerSection,
  ArchitectureLayerName,
  TechSelection,
  MermaidDiagram,
  DeploymentNotes,
  ModifiedBy,
} from "@/lib/data";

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

const LAYER_NAMES: Record<number, ArchitectureLayerName> = {
  1: "Infrastructure",
  2: "Data",
  3: "Model",
  4: "Orchestration",
  5: "Application",
  6: "Security & Governance",
};

const LAYER_NAME_LOOKUP: Record<string, ArchitectureLayerName> = {
  Infrastructure: "Infrastructure",
  Data: "Data",
  Model: "Model",
  Orchestration: "Orchestration",
  Application: "Application",
  "Security & Governance": "Security & Governance",
  "Security/Governance": "Security & Governance",
};

function normalizeModifiedBy(raw: string): ModifiedBy {
  const trimmed = raw.trim();
  if (trimmed === "SA") return "SA";
  return "Agent";
}

function parseMetadata(lines: string[]): { metadata: ArchitectureMetadata; endIdx: number } {
  const metadata: ArchitectureMetadata = {
    engagement: "",
    date: "",
    sa: "",
    status: "",
    cloudPlatform: "",
    architecturePattern: "",
  };

  const fieldMap: Record<string, keyof ArchitectureMetadata> = {
    engagement: "engagement",
    date: "date",
    sa: "sa",
    status: "status",
    "cloud platform": "cloudPlatform",
    "architecture pattern": "architecturePattern",
  };

  let inTable = false;
  let headerSkipped = false;
  let endIdx = 0;

  for (let i = 0; i < lines.length; i++) {
    const trimmed = lines[i].trim();
    if (!trimmed.startsWith("|")) {
      if (inTable) { endIdx = i; break; }
      continue;
    }

    const cells = splitRow(trimmed);

    if (!inTable) {
      if (cells.length >= 2 && cells[0].toLowerCase() === "field" && cells[1].toLowerCase() === "value") {
        inTable = true;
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

    if (cells.length >= 2) {
      const key = cells[0].toLowerCase();
      const prop = fieldMap[key];
      if (prop) {
        metadata[prop] = cells[1];
      }
    }

    endIdx = i + 1;
  }

  return { metadata, endIdx };
}

function parseExecutiveSummary(lines: string[], startIdx: number): { text: string; endIdx: number } {
  let i = startIdx;

  // Find ## Executive Summary
  for (; i < lines.length; i++) {
    if (lines[i].trim() === "## Executive Summary") {
      i++;
      break;
    }
  }

  const collected: string[] = [];
  for (; i < lines.length; i++) {
    const trimmed = lines[i].trim();
    if (trimmed.startsWith("## ")) break;
    if (trimmed === "---") continue;
    collected.push(lines[i]);
  }

  return { text: collected.join("\n").trim(), endIdx: i };
}

// Module-level counter for auto-generated TECH IDs (reset per parseArchitecture call)
let techIdCounter = 0;

function parseTechSelectionsTable(
  lines: string[],
  startIdx: number,
  layerName: ArchitectureLayerName
): { selections: TechSelection[]; endIdx: number } {
  const selections: TechSelection[] = [];
  let i = startIdx;
  let inTable = false;
  let headerSkipped = false;
  let hasIdCol = false;

  for (; i < lines.length; i++) {
    const trimmed = lines[i].trim();

    // Stop at next subsection or section
    if (trimmed.startsWith("### ") || trimmed.startsWith("## ")) break;

    if (trimmed.startsWith("<!--")) continue;

    if (!trimmed.startsWith("|")) {
      if (inTable) break;
      continue;
    }

    const cells = splitRow(trimmed);

    if (!inTable) {
      if (cells.length >= 6 && cells[0].toLowerCase() === "id") {
        inTable = true;
        hasIdCol = true;
        continue;
      }
      if (cells.length >= 4 && cells[0].toLowerCase() === "component") {
        inTable = true;
        hasIdCol = false;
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

    if (hasIdCol) {
      if (cells.length >= 6 && /^TECH-\d+$/.test(cells[0])) {
        selections.push({
          id: cells[0],
          component: cells[1],
          selectedTechnology: cells[2],
          rationale: cells[3],
          alternativesConsidered: cells[4],
          modifiedBy: normalizeModifiedBy(cells[5]),
          layer: layerName,
        });
      }
    } else {
      if (cells.length >= 4 && cells[0].length > 0) {
        techIdCounter++;
        selections.push({
          id: `TECH-${String(techIdCounter).padStart(3, "0")}`,
          component: cells[0],
          selectedTechnology: cells[1],
          rationale: cells[2],
          alternativesConsidered: cells[3] || "",
          modifiedBy: "Agent",
          layer: layerName,
        });
      }
    }
  }

  return { selections, endIdx: i };
}

function parseMermaidBlock(
  lines: string[],
  startIdx: number,
  layerName: ArchitectureLayerName,
  diagramId: string
): { diagram: MermaidDiagram | undefined; endIdx: number } {
  let i = startIdx;

  // Look for ```mermaid opening fence
  for (; i < lines.length; i++) {
    const trimmed = lines[i].trim();
    if (trimmed.startsWith("## ")) return { diagram: undefined, endIdx: i };
    if (trimmed === "```mermaid") {
      i++;
      break;
    }
  }

  if (i >= lines.length) return { diagram: undefined, endIdx: i };

  const codeLines: string[] = [];
  for (; i < lines.length; i++) {
    const trimmed = lines[i].trim();
    if (trimmed === "```") {
      i++;
      break;
    }
    codeLines.push(lines[i]);
  }

  const diagram: MermaidDiagram = {
    id: diagramId,
    title: `${layerName} Architecture`,
    code: codeLines.join("\n"),
    layer: layerName,
  };

  return { diagram, endIdx: i };
}

function parseLayerSection(
  lines: string[],
  startIdx: number,
  layerNum: number
): { section: ArchitectureLayerSection; endIdx: number } {
  const layerName = LAYER_NAMES[layerNum] ?? ("Infrastructure" as ArchitectureLayerName);
  let i = startIdx;

  // Skip the layer heading line itself
  i++;

  // Collect narrative
  let narrativeLines: string[] = [];
  let techSelections: TechSelection[] = [];
  let diagram: MermaidDiagram | undefined;
  let inFencedBlock = false;
  let diagramCount = 0;

  // Scan through the layer section
  for (; i < lines.length; i++) {
    const trimmed = lines[i].trim();

    // Detect next layer or major section
    if (trimmed.startsWith("## ")) break;

    if (trimmed === "### Narrative") {
      i++;
      const collected: string[] = [];
      for (; i < lines.length; i++) {
        const t = lines[i].trim();
        if (t.startsWith("### ") || t.startsWith("## ")) break;
        collected.push(lines[i]);
      }
      narrativeLines = collected;
      // Don't increment i — we need to process the ### line we stopped at
    }

    if (i >= lines.length) break;
    const currentTrimmed = lines[i].trim();

    if (currentTrimmed === "### Technology Selections") {
      const result = parseTechSelectionsTable(lines, i + 1, layerName);
      techSelections = result.selections;
      i = result.endIdx - 1; // -1 because for loop will increment
      continue;
    }

    if (currentTrimmed === "### Diagram") {
      diagramCount++;
      const diagramId = `DIAG-${String(diagramCount).padStart(3, "0")}`;
      const result = parseMermaidBlock(lines, i + 1, layerName, diagramId);
      diagram = result.diagram;
      i = result.endIdx - 1;
      continue;
    }
  }

  const section: ArchitectureLayerSection = {
    layer: layerName,
    layerNumber: layerNum,
    narrative: narrativeLines.join("\n").trim(),
    techSelections,
    diagram,
  };

  return { section, endIdx: i };
}

function parseTechSummaryTable(
  lines: string[],
  startIdx: number
): { summary: TechSelection[]; endIdx: number } {
  const summary: TechSelection[] = [];
  let i = startIdx;
  let inTable = false;
  let headerSkipped = false;
  let hasIdCol = false;
  let summaryIdCounter = 0;

  for (; i < lines.length; i++) {
    const trimmed = lines[i].trim();

    if (trimmed.startsWith("## ")) {
      if (inTable) break;
      continue;
    }

    if (trimmed.startsWith("<!--")) continue;

    if (!trimmed.startsWith("|")) {
      if (inTable) break;
      continue;
    }

    const cells = splitRow(trimmed);

    if (!inTable) {
      if (cells.length >= 5 && cells[0].toLowerCase() === "id" && cells[1].toLowerCase() === "layer") {
        inTable = true;
        hasIdCol = true;
        continue;
      }
      if (cells.length >= 4 && cells[0].toLowerCase() === "layer") {
        inTable = true;
        hasIdCol = false;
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

    if (hasIdCol) {
      if (cells.length >= 5 && /^TECH-\d+$/.test(cells[0])) {
        const layerName = LAYER_NAME_LOOKUP[cells[1]] ?? (cells[1] as ArchitectureLayerName);
        summary.push({
          id: cells[0],
          component: cells[2],
          selectedTechnology: cells[3],
          rationale: "",
          alternativesConsidered: "",
          modifiedBy: normalizeModifiedBy(cells[4]),
          layer: layerName,
        });
      }
    } else {
      if (cells.length >= 3 && cells[0].length > 0) {
        summaryIdCounter++;
        const layerName = LAYER_NAME_LOOKUP[cells[0]] ?? (cells[0] as ArchitectureLayerName);
        summary.push({
          id: `TECH-${String(summaryIdCounter).padStart(3, "0")}`,
          component: cells[1],
          selectedTechnology: cells[2],
          rationale: "",
          alternativesConsidered: "",
          modifiedBy: normalizeModifiedBy(cells[3] ?? "Agent"),
          layer: layerName,
        });
      }
    }
  }

  return { summary, endIdx: i };
}

function parseDeploymentNotes(lines: string[], startIdx: number): DeploymentNotes {
  const notes: DeploymentNotes = {
    environments: "",
    scalingConsiderations: "",
    costOptimization: "",
  };

  const sectionMap: Record<string, keyof DeploymentNotes> = {
    "### Environments": "environments",
    "### Scaling Considerations": "scalingConsiderations",
    "### Cost Optimization": "costOptimization",
  };

  let currentKey: keyof DeploymentNotes | null = null;
  let collected: string[] = [];

  for (let i = startIdx; i < lines.length; i++) {
    const trimmed = lines[i].trim();

    if (trimmed.startsWith("## ") && trimmed !== "## Deployment Notes") break;

    const mapped = sectionMap[trimmed];
    if (mapped) {
      if (currentKey) {
        notes[currentKey] = collected.join("\n").trim();
      }
      currentKey = mapped;
      collected = [];
      continue;
    }

    if (currentKey) {
      collected.push(lines[i]);
    }
  }

  if (currentKey) {
    notes[currentKey] = collected.join("\n").trim();
  }

  return notes;
}

export function parseArchitecture(content: string): ArchitectureData {
  techIdCounter = 0; // reset auto-ID counter per parse
  const lines = content.split("\n");

  // 1. Parse metadata table
  const { metadata, endIdx: afterMetadata } = parseMetadata(lines);

  // 2. Parse executive summary
  const { text: executiveSummary, endIdx: afterSummary } = parseExecutiveSummary(lines, afterMetadata);

  // 3. Parse layer sections
  const layers: ArchitectureLayerSection[] = [];
  let diagramCounter = 0;
  let scanIdx = afterSummary;

  // Find all layer headings
  const layerRegex = /^## Layer (\d)\s*[—–\-]\s*(.+)$/;

  for (let i = scanIdx; i < lines.length; i++) {
    const match = lines[i].trim().match(layerRegex);
    if (match) {
      const layerNum = parseInt(match[1], 10);
      const { section, endIdx } = parseLayerSection(lines, i, layerNum);

      // Fix diagram IDs to be globally sequential
      if (section.diagram) {
        diagramCounter++;
        section.diagram.id = `DIAG-${String(diagramCounter).padStart(3, "0")}`;
      }

      layers.push(section);
      i = endIdx - 1; // -1 because for loop increments
      scanIdx = endIdx;
    }
  }

  // 4. Parse tech summary table
  let summaryStartIdx = scanIdx;
  for (let i = summaryStartIdx; i < lines.length; i++) {
    if (lines[i].trim() === "## Technology Selection Summary") {
      summaryStartIdx = i + 1;
      break;
    }
  }
  const { summary: techSummary, endIdx: afterSummaryTable } = parseTechSummaryTable(lines, summaryStartIdx);

  // 5. Parse deployment notes
  let deployStartIdx = afterSummaryTable;
  for (let i = deployStartIdx; i < lines.length; i++) {
    if (lines[i].trim() === "## Deployment Notes") {
      deployStartIdx = i;
      break;
    }
  }
  const deploymentNotes = parseDeploymentNotes(lines, deployStartIdx);

  return {
    metadata,
    executiveSummary,
    layers,
    techSummary,
    deploymentNotes,
  };
}
