import type {
  AIPattern,
  ArchitectureLayer,
  Framework,
  ComponentMapping,
  SharedComponent,
  TechConstraint,
  ComponentMappingData,
  ModifiedBy,
} from "@/lib/data";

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

const VALID_PATTERNS: AIPattern[] = [
  "Prompt Engineering",
  "RAG",
  "Fine-Tuning",
  "Single Agent + Tools",
  "Multi-Agent System",
  "Hybrid (RAG + Agents)",
];

const VALID_FRAMEWORKS: Framework[] = [
  "LangGraph",
  "CrewAI",
  "OpenAI Agents SDK",
  "AutoGen/AG2",
  "Semantic Kernel",
  "Google ADK",
  "Strands Agents",
  "N/A",
];

const VALID_LAYERS: ArchitectureLayer[] = [
  "Data",
  "Model",
  "Orchestration",
  "Application",
  "Infrastructure",
  "Security",
];

function normalizePattern(raw: string): AIPattern {
  const match = VALID_PATTERNS.find(
    (p) => p.toLowerCase() === raw.trim().toLowerCase()
  );
  return match ?? "Prompt Engineering";
}

function normalizeFramework(raw: string): Framework {
  const match = VALID_FRAMEWORKS.find(
    (f) => f.toLowerCase() === raw.trim().toLowerCase()
  );
  return match ?? "N/A";
}

function normalizeModifiedBy(raw: string): ModifiedBy {
  return raw.trim() === "SA" ? "SA" : "Agent";
}

function parseLayers(raw: string): ArchitectureLayer[] {
  return raw
    .split(",")
    .map((s) => s.trim())
    .filter((s) => VALID_LAYERS.some((l) => l.toLowerCase() === s.toLowerCase()))
    .map(
      (s) =>
        VALID_LAYERS.find((l) => l.toLowerCase() === s.toLowerCase())!
    );
}

/**
 * Parse rows from a markdown table, starting after a header row that matches `headerTest`.
 * Returns raw cell arrays for each data row.
 */
function parseTable(
  lines: string[],
  startIndex: number,
  headerTest: (cells: string[]) => boolean
): { rows: string[][]; endIndex: number; headerCells: string[] } {
  const rows: string[][] = [];
  let headerCells: string[] = [];
  let i = startIndex;
  let inTable = false;
  let headerSkipped = false;

  for (; i < lines.length; i++) {
    const trimmed = lines[i].trim();

    // Skip SA-modified comment markers
    if (trimmed.startsWith("<!--")) continue;

    if (!trimmed.startsWith("|")) {
      if (inTable) break;
      continue;
    }

    const cells = splitRow(trimmed);

    if (!inTable) {
      if (headerTest(cells)) {
        inTable = true;
        headerCells = cells;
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

    if (cells.length < 2) continue;
    rows.push(cells);
  }

  return { rows, endIndex: i, headerCells };
}

export function parseComponentMapping(content: string): ComponentMappingData {
  const lines = content.split("\n");

  // --- Parse Requirements-to-Components Mapping ---
  const { rows: mappingRows, endIndex: afterMappings, headerCells: mapHeader } = parseTable(
    lines,
    0,
    (cells) => {
      const lower = cells.map((c) => c.toLowerCase());
      return lower.some((c) => c.includes("req cluster"));
    }
  );

  const mapHasId = mapHeader[0]?.toLowerCase() === "id";
  const mapHasModBy = mapHeader[mapHeader.length - 1]?.toLowerCase().includes("modified");
  const mo = mapHasId ? 1 : 0; // column offset for mapping table

  const mappings: ComponentMapping[] = mappingRows
    .filter((cells) => cells.length >= 8 + mo && /REQ-\d+/.test(cells[0 + mo]))
    .map((cells, idx) => ({
      id: mapHasId ? cells[0] : `CM-${String(idx + 1).padStart(2, "0")}`,
      reqCluster: cells[0 + mo],
      useCase: cells[1 + mo],
      aiPattern: normalizePattern(cells[2 + mo]),
      framework: normalizeFramework(cells[3 + mo]),
      keyComponents: cells[4 + mo],
      architectureLayers: parseLayers(cells[5 + mo]),
      shared: (cells[6 + mo] || "").toUpperCase() === "Y",
      rationale: cells[7 + mo] || "",
      modifiedBy: mapHasModBy
        ? normalizeModifiedBy(cells[cells.length - 1] || "Agent")
        : ("Agent" as ModifiedBy),
    }));

  // --- Parse Shared Component Identification ---
  const { rows: sharedRows, endIndex: afterShared, headerCells: sharedHeader } = parseTable(
    lines,
    afterMappings,
    (cells) => {
      const lower = cells.map((c) => c.toLowerCase());
      return lower.some((c) => c.includes("component")) && lower.some((c) => c.includes("used by"));
    }
  );

  const shHasId = sharedHeader[0]?.toLowerCase() === "id";
  const so = shHasId ? 1 : 0;

  const sharedComponents: SharedComponent[] = sharedRows
    .filter((cells) => cells.length >= 4 + so && cells[0].length > 0)
    .map((cells, idx) => ({
      id: shHasId ? cells[0] : `SC-${String(idx + 1).padStart(2, "0")}`,
      component: cells[0 + so],
      usedBy: cells[1 + so],
      discountEligible: (cells[2 + so] || "").toUpperCase() === "Y",
      estSavings: cells[3 + so] || "",
    }));

  // --- Parse Technology Constraints ---
  const { rows: constraintRows, headerCells: constraintHeader } = parseTable(
    lines,
    afterShared,
    (cells) => {
      const lower = cells.map((c) => c.toLowerCase());
      return lower.some((c) => c.includes("constraint"));
    }
  );

  const tcHasId = constraintHeader[0]?.toLowerCase() === "id";
  const co = tcHasId ? 1 : 0;

  const techConstraints: TechConstraint[] = constraintRows
    .filter((cells) => cells.length >= 3 + co && cells[0].length > 0)
    .map((cells, idx) => ({
      id: tcHasId ? cells[0] : `TC-${String(idx + 1).padStart(2, "0")}`,
      constraint: cells[0 + co],
      source: cells[1 + co] || "",
      impact: cells[2 + co] || "",
    }));

  return { mappings, sharedComponents, techConstraints };
}
