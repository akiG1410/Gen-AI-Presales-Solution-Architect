import type {
  EstimationData,
  EstimationMetadata,
  QuickRefRow,
  ComplexityScore,
  AdjustmentMultiplier,
  AdjustmentLevel,
  CompositeMultiplier,
  EffortEntry,
  EffortTotals,
  WBSPhase,
  EstimationAssumption,
  DurationConversion,
  ModifiedBy,
  BudgetConstraint,
  BudgetFitStatus,
  PricingModelEntry,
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

function normalizeModifiedBy(raw: string): ModifiedBy {
  const trimmed = raw.trim();
  if (trimmed === "SA") return "SA";
  return "Agent";
}

function parseNum(s: string): number {
  const n = parseFloat(s);
  return isNaN(n) ? 0 : n;
}

function parseBoldField(line: string): { key: string; value: string } | null {
  const match = line.match(/^\*\*(.+?)\*\*:\s*(.*)$/);
  if (!match) return null;
  return { key: match[1], value: match[2].trim() };
}

function splitSections(lines: string[]): Map<string, string[]> {
  const sections = new Map<string, string[]>();
  let currentHeader = "";
  let currentLines: string[] = [];

  for (const line of lines) {
    const trimmed = line.trim();
    if (trimmed.startsWith("## ")) {
      if (currentHeader) {
        sections.set(currentHeader, currentLines);
      }
      currentHeader = trimmed.replace(/^## /, "");
      currentLines = [];
    } else {
      currentLines.push(line);
    }
  }
  if (currentHeader) {
    sections.set(currentHeader, currentLines);
  }

  return sections;
}

function parseMetadata(lines: string[]): EstimationMetadata {
  const metadata: EstimationMetadata = {
    engagement: "",
    date: "",
    sa: "",
    status: "",
    complexityTier: "",
    totalEffort: "",
  };

  const fieldMap: Record<string, keyof EstimationMetadata> = {
    "Engagement": "engagement",
    "Date": "date",
    "SA": "sa",
    "Status": "status",
    "Complexity Tier": "complexityTier",
    "Total Effort": "totalEffort",
  };

  for (const line of lines) {
    const field = parseBoldField(line.trim());
    if (field) {
      const prop = fieldMap[field.key];
      if (prop) {
        metadata[prop] = field.value;
      }
    }
  }

  return metadata;
}

function parseQuickRef(lines: string[]): QuickRefRow[] {
  const rows: QuickRefRow[] = [];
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
      if (cells.length >= 5 && cells[0].toLowerCase() === "scope") {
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

    if (cells.length >= 5) {
      rows.push({
        scope: cells[0],
        duration: cells[1],
        effortRange: cells[2],
        budgetRange: cells[3],
        thisDeal: cells[4] === "\u2713",
      });
    }
  }

  return rows;
}

function parseComplexityScoring(lines: string[]): {
  scores: ComplexityScore[];
  averageScore: number;
  overallTier: string;
  baseComplexityMultiplier: number;
} {
  const scores: ComplexityScore[] = [];
  let inTable = false;
  let headerSkipped = false;
  let averageScore = 0;
  let overallTier = "";
  let baseComplexityMultiplier = 0;
  let idCounter = 0;

  for (const line of lines) {
    const trimmed = line.trim();

    // Parse summary bold fields
    const field = parseBoldField(trimmed);
    if (field) {
      if (field.key === "Average Score") {
        averageScore = parseNum(field.value);
      } else if (field.key === "Overall Tier") {
        overallTier = field.value;
      } else if (field.key === "Base Complexity Multiplier") {
        baseComplexityMultiplier = parseNum(field.value.replace("\u00d7", ""));
      }
      continue;
    }

    if (!trimmed.startsWith("|")) {
      if (inTable) { inTable = false; headerSkipped = false; }
      continue;
    }

    const cells = splitRow(trimmed);

    if (!inTable) {
      if (cells.length >= 4 && cells[0].toLowerCase() === "dimension") {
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

    if (cells.length >= 4) {
      idCounter++;
      scores.push({
        id: `CS-${String(idCounter).padStart(3, "0")}`,
        dimension: cells[0],
        score: parseNum(cells[1]),
        tier: cells[2],
        rationale: cells[3],
        modifiedBy: normalizeModifiedBy(cells[4] ?? "Agent"),
      });
    }
  }

  return { scores, averageScore, overallTier, baseComplexityMultiplier };
}

function parseAdjustmentMultipliers(lines: string[]): {
  multipliers: AdjustmentMultiplier[];
  adjustmentProduct: number;
  compositeMultiplier: number;
} {
  const multipliers: AdjustmentMultiplier[] = [];
  let inTable = false;
  let headerSkipped = false;
  let adjustmentProduct = 0;
  let compositeMultiplier = 0;
  let idCounter = 0;

  const validLevels: Record<string, AdjustmentLevel> = {
    "Low": "Low",
    "Nominal": "Nominal",
    "High": "High",
    "Very High": "Very High",
  };

  for (const line of lines) {
    const trimmed = line.trim();

    const field = parseBoldField(trimmed);
    if (field) {
      if (field.key === "Adjustment Product") {
        adjustmentProduct = parseNum(field.value);
      } else if (field.key === "Composite Multiplier") {
        compositeMultiplier = parseNum(field.value);
      }
      continue;
    }

    if (!trimmed.startsWith("|")) {
      if (inTable) { inTable = false; headerSkipped = false; }
      continue;
    }

    const cells = splitRow(trimmed);

    if (!inTable) {
      if (cells.length >= 4 && cells[0].toLowerCase() === "factor") {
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

    if (cells.length >= 4) {
      idCounter++;
      multipliers.push({
        id: `ADJ-${String(idCounter).padStart(3, "0")}`,
        factor: cells[0],
        level: validLevels[cells[1]] ?? "Nominal",
        multiplier: parseNum(cells[2]),
        rationale: cells[3],
        modifiedBy: normalizeModifiedBy(cells[4] ?? "Agent"),
      });
    }
  }

  return { multipliers, adjustmentProduct, compositeMultiplier };
}

function parseEffortBreakdown(lines: string[]): {
  entries: EffortEntry[];
  totals: EffortTotals;
} {
  const entries: EffortEntry[] = [];
  let inTable = false;
  let headerSkipped = false;
  let hasIdCol = false;
  let effIdCounter = 0;
  const totals: EffortTotals = {
    baseMin: 0,
    baseMax: 0,
    saAdjustedTotal: 0,
    contingencyPercent: 0,
    contingencyPD: 0,
    grandTotal: 0,
  };

  for (const line of lines) {
    const trimmed = line.trim();

    const field = parseBoldField(trimmed);
    if (field) {
      if (field.key === "Base Effort Total") {
        // "475–950 PD"
        const match = field.value.match(/([\d,]+)\u2013([\d,]+)/);
        if (match) {
          totals.baseMin = parseNum(match[1].replace(/,/g, ""));
          totals.baseMax = parseNum(match[2].replace(/,/g, ""));
        }
      } else if (field.key === "SA Adjusted Total") {
        totals.saAdjustedTotal = parseNum(field.value.replace(/[, PD]/g, ""));
      } else if (field.key === "Contingency") {
        totals.contingencyPercent = parseNum(field.value.replace("%", ""));
      } else if (field.key === "Contingency PD") {
        totals.contingencyPD = parseNum(field.value.replace(/[, PD]/g, ""));
      } else if (field.key === "Grand Total") {
        totals.grandTotal = parseNum(field.value.replace(/[, PD]/g, ""));
      }
      continue;
    }

    if (!trimmed.startsWith("|")) {
      if (inTable) { inTable = false; headerSkipped = false; }
      continue;
    }

    const cells = splitRow(trimmed);

    if (!inTable) {
      if (cells.length >= 7 && cells[0].toLowerCase() === "id") {
        inTable = true;
        hasIdCol = true;
        continue;
      }
      if (cells.length >= 5 && (cells[0].toLowerCase().includes("task") || cells[0].toLowerCase().includes("category"))) {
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
      if (cells.length >= 7 && /^EFF-\d+$/.test(cells[0])) {
        entries.push({
          id: cells[0],
          taskCategory: cells[1],
          minPD: parseNum(cells[2]),
          maxPD: parseNum(cells[3]),
          saOverridePD: cells[4] === "" ? null : parseNum(cells[4]),
          phasePercent: cells[5],
          notes: cells[6],
          modifiedBy: normalizeModifiedBy(cells[7] ?? "Agent"),
        });
      }
    } else {
      if (cells.length >= 5 && cells[0].length > 0) {
        effIdCounter++;
        entries.push({
          id: `EFF-${String(effIdCounter).padStart(2, "0")}`,
          taskCategory: cells[0],
          minPD: parseNum(cells[1]),
          maxPD: parseNum(cells[2]),
          saOverridePD: cells[3] === "" ? null : parseNum(cells[3]),
          phasePercent: cells[4] || "",
          notes: cells[5] || "",
          modifiedBy: normalizeModifiedBy(cells[6] ?? "Agent"),
        });
      }
    }
  }

  return { entries, totals };
}

function parseWBS(lines: string[]): WBSPhase[] {
  const phases: WBSPhase[] = [];
  let idCounter = 0;

  let currentPhase: WBSPhase | null = null;

  for (const line of lines) {
    const trimmed = line.trim();

    // Match "### Phase N: Name (XX%)"
    const phaseMatch = trimmed.match(/^### Phase (\d+): (.+?) \((\d+)%\)$/);
    if (phaseMatch) {
      if (currentPhase) {
        phases.push(currentPhase);
      }
      idCounter++;
      currentPhase = {
        id: `WBS-${String(idCounter).padStart(3, "0")}`,
        phaseNumber: parseInt(phaseMatch[1], 10),
        name: phaseMatch[2],
        allocationPercent: parseInt(phaseMatch[3], 10),
        tasks: [],
      };
      continue;
    }

    // Match bullet tasks
    if (currentPhase && trimmed.startsWith("- ")) {
      currentPhase.tasks.push(trimmed.slice(2));
    }
  }

  if (currentPhase) {
    phases.push(currentPhase);
  }

  return phases;
}

function parseAssumptions(lines: string[]): EstimationAssumption[] {
  const assumptions: EstimationAssumption[] = [];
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
      if (cells.length >= 3 && cells[0].toLowerCase() === "assumption") {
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

    if (cells.length >= 3) {
      assumptions.push({
        assumption: cells[0],
        value: cells[1],
        impactIfWrong: cells[2],
      });
    }
  }

  return assumptions;
}

function parseDurationConversion(lines: string[]): DurationConversion {
  const duration: DurationConversion = {
    totalEffort: 0,
    teamSize: 0,
    focusFactor: 0,
    durationDays: 0,
    durationWeeks: 0,
    durationMonths: 0,
  };

  const fieldMap: Record<string, keyof DurationConversion> = {
    "Total Effort": "totalEffort",
    "Team Size": "teamSize",
    "Focus Factor": "focusFactor",
    "Duration Days": "durationDays",
    "Duration Weeks": "durationWeeks",
    "Duration Months": "durationMonths",
  };

  for (const line of lines) {
    const field = parseBoldField(line.trim());
    if (field) {
      const prop = fieldMap[field.key];
      if (prop) {
        // Strip " PD" suffix if present
        duration[prop] = parseNum(field.value.replace(/\s*PD$/, ""));
      }
    }
  }

  return duration;
}

function parseCurrency(s: string): number {
  const n = parseFloat(s.replace(/[$,]/g, ""));
  return isNaN(n) ? 0 : n;
}

function parseBudgetConstraint(lines: string[]): BudgetConstraint {
  const budget: BudgetConstraint = {
    clientBudget: null,
    budgetFit: null,
    estimatedCost: null,
    fitRatio: null,
    notes: "",
  };

  if (lines.length === 0) return budget;

  for (const line of lines) {
    const field = parseBoldField(line.trim());
    if (!field) continue;

    switch (field.key) {
      case "Client Budget":
        budget.clientBudget = parseCurrency(field.value);
        break;
      case "Budget Fit": {
        const normalized = field.value.trim();
        if (normalized === "Green" || normalized === "Amber" || normalized === "Red") {
          budget.budgetFit = normalized as BudgetFitStatus;
        }
        break;
      }
      case "Estimated Cost":
        budget.estimatedCost = parseCurrency(field.value);
        break;
      case "Fit Ratio":
        budget.fitRatio = parseNum(field.value.replace("%", ""));
        break;
      case "Notes":
        budget.notes = field.value;
        break;
    }
  }

  return budget;
}

function parsePricingModels(lines: string[]): {
  models: PricingModelEntry[];
  selected: string | null;
} {
  if (lines.length === 0) return { models: [], selected: null };

  const models: PricingModelEntry[] = [];
  let selected: string | null = null;

  // Split into sub-sections by ### headers
  const subSections: { header: string; lines: string[] }[] = [];
  let currentHeader = "";
  let currentLines: string[] = [];

  for (const line of lines) {
    const trimmed = line.trim();

    // Check for selected model (bold field outside sub-sections)
    const field = parseBoldField(trimmed);
    if (field && field.key === "Selected Model") {
      selected = field.value;
      continue;
    }

    if (trimmed.startsWith("### ")) {
      if (currentHeader) {
        subSections.push({ header: currentHeader, lines: currentLines });
      }
      currentHeader = trimmed.replace(/^### /, "");
      currentLines = [];
    } else {
      currentLines.push(line);
    }
  }
  if (currentHeader) {
    subSections.push({ header: currentHeader, lines: currentLines });
  }

  // ID mapping based on header content
  const idMap: Record<string, { id: string; shortName: string }> = {
    "T&M": { id: "PM-TM", shortName: "T&M" },
    "Fixed": { id: "PM-FP", shortName: "Fixed" },
    "Outcome": { id: "PM-OB", shortName: "Outcome" },
    "Hybrid": { id: "PM-HY", shortName: "Hybrid" },
  };

  for (const section of subSections) {
    const fields: Record<string, string> = {};
    let whenToUse = "";
    let inTable = false;
    let headerSkipped = false;

    for (const line of section.lines) {
      const trimmed = line.trim();
      if (!trimmed.startsWith("|")) {
        if (inTable) { inTable = false; headerSkipped = false; }
        continue;
      }

      const cells = splitRow(trimmed);

      if (!inTable) {
        if (cells.length >= 2 && cells[0].toLowerCase() === "item") {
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
        if (cells[0] === "When to Use") {
          whenToUse = cells[1];
        } else {
          fields[cells[0]] = cells[1];
        }
      }
    }

    // Determine ID and shortName from header — match on header start
    // to avoid "T&M"/"Outcome" in "Hybrid: Fixed Discovery + T&M Delivery + Outcome Bonus"
    let matchedId = "PM-??";
    let matchedShort = section.header;
    for (const [key, val] of Object.entries(idMap)) {
      if (section.header.startsWith(key)) {
        matchedId = val.id;
        matchedShort = val.shortName;
        break;
      }
    }

    // Derive model name from the header (e.g., "T&M (Time & Materials)" → use fields["Model"] if available)
    const modelName = fields["Model"] || section.header;

    models.push({
      id: matchedId,
      model: modelName,
      shortName: matchedShort,
      fields,
      whenToUse,
    });
  }

  return { models, selected };
}

export function parseEstimation(content: string): EstimationData {
  const lines = content.split("\n");

  // Extract metadata from lines before first ##
  const preLines: string[] = [];
  for (const line of lines) {
    if (line.trim().startsWith("## ")) break;
    preLines.push(line);
  }
  const metadata = parseMetadata(preLines);

  // Split into sections by ## headers
  const sections = splitSections(lines);

  // Quick Reference
  const quickRef = parseQuickRef(sections.get("Quick Reference") ?? []);

  // Complexity Scoring
  const {
    scores: complexityScores,
    averageScore,
    overallTier,
    baseComplexityMultiplier,
  } = parseComplexityScoring(sections.get("Complexity Scoring") ?? []);

  // Adjustment Multipliers
  const {
    multipliers: adjustmentMultipliers,
    adjustmentProduct,
    compositeMultiplier: compositeVal,
  } = parseAdjustmentMultipliers(sections.get("Adjustment Multipliers") ?? []);

  const compositeMultiplier: CompositeMultiplier = {
    complexityMultiplier: baseComplexityMultiplier,
    adjustmentProduct,
    compositeMultiplier: compositeVal,
  };

  // Effort Breakdown
  const { entries: effortEntries, totals: effortTotals } = parseEffortBreakdown(
    sections.get("Effort Breakdown") ?? []
  );

  // WBS
  const wbsPhases = parseWBS(sections.get("WBS") ?? []);

  // Estimation Assumptions
  const assumptions = parseAssumptions(sections.get("Estimation Assumptions") ?? []);

  // Duration Conversion
  const durationConversion = parseDurationConversion(sections.get("Duration Conversion") ?? []);

  // Budget Constraint
  const budgetConstraint = parseBudgetConstraint(sections.get("Budget Constraint") ?? []);

  // Pricing Models
  const { models: pricingModels, selected: selectedPricingModel } =
    parsePricingModels(sections.get("Pricing Models") ?? []);

  return {
    metadata,
    quickRef,
    complexityScores,
    averageScore,
    overallTier,
    baseComplexityMultiplier,
    adjustmentMultipliers,
    compositeMultiplier,
    effortEntries,
    effortTotals,
    wbsPhases,
    assumptions,
    durationConversion,
    budgetConstraint,
    pricingModels,
    selectedPricingModel,
  };
}
