import type {
  SWOTItem,
  SWOTQuadrant,
  SWOTStrategyImplication,
  Competitor,
  EvaluationCriterion,
  CompetitorScore,
  CompetitorSummary,
  RefinedWinTheme,
  ChallengerNarrative,
  StakeholderTailoring,
  ObjectionCounter,
  DealRisk,
  StrategySection,
  Impact,
  AIArchitectureLayer,
  SWOTDimension,
  CompetitiveStatus,
  OverallPositioning,
  RiskLevel,
  WinThemeMaturity,
  ModifiedBy,
} from "@/lib/data";

// ---------------------------------------------------------------------------
// Shared utilities
// ---------------------------------------------------------------------------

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

function parseImpact(raw: string): Impact {
  const s = raw.trim().toUpperCase();
  if (s.startsWith("H")) return "High";
  if (s.startsWith("M")) return "Medium";
  return "Low";
}

function normalizeLayer(raw: string): AIArchitectureLayer {
  const s = raw.trim().toLowerCase();
  if (s.includes("security") || s.includes("governance")) return "Security/Governance";
  if (s.includes("infrastructure")) return "Infrastructure";
  if (s.includes("data")) return "Data";
  if (s.includes("model")) return "Model";
  if (s.includes("orchestration")) return "Orchestration";
  return "Application";
}

function normalizeDimension(raw: string): SWOTDimension {
  const s = raw.trim().toLowerCase();
  if (s.includes("client")) return "Client-Specific";
  if (s.includes("technology")) return "Technology";
  if (s.includes("competitive")) return "Competitive";
  return "Market";
}

function normalizeRiskLevel(raw: string): RiskLevel {
  const s = raw.trim().toLowerCase();
  if (s === "critical") return "Critical";
  if (s === "high") return "High";
  if (s === "medium") return "Medium";
  return "Low";
}

function normalizePositioning(raw: string): OverallPositioning {
  const s = raw.trim().toLowerCase();
  if (s.includes("advantaged") || s.includes("advantage")) return "Advantaged";
  if (s.includes("disadvantaged") || s.includes("disadvantage")) return "Disadvantaged";
  return "Competitive";
}

function extractLinkedRequirements(text: string): string[] {
  return [...new Set(text.match(/REQ-\d+/g) ?? [])];
}

function extractSectionContent(content: string, heading: RegExp): string {
  const match = content.match(heading);
  if (!match || match.index === undefined) return "";
  const start = match.index + match[0].length;
  const rest = content.slice(start);
  const nextSection = rest.match(/^## /m);
  const end = nextSection?.index !== undefined ? start + nextSection.index : content.length;
  return content.slice(start, end);
}

function extractSubsectionContent(content: string, heading: RegExp): string {
  const match = content.match(heading);
  if (!match || match.index === undefined) return "";
  const start = match.index + match[0].length;
  const rest = content.slice(start);
  const nextSection = rest.match(/^###?\s/m);
  const end = nextSection?.index !== undefined ? start + nextSection.index : content.length;
  return content.slice(start, end);
}

function parseTableRows(sectionContent: string): string[][] {
  const rows: string[][] = [];
  for (const line of sectionContent.split("\n")) {
    if (!line.trim().startsWith("|")) continue;
    const cells = splitRow(line);
    if (cells.length < 2) continue;
    if (isSeparatorRow(cells)) continue;
    rows.push(cells);
  }
  return rows;
}

function checkSAModified(lines: string[], rowIndex: number): ModifiedBy {
  const next = rowIndex + 1 < lines.length ? lines[rowIndex + 1] : "";
  return /^<!-- SA-modified:/.test(next) ? "SA" : "Agent";
}

function escapeRegex(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

// ---------------------------------------------------------------------------
// 1. parseSWOTItems
// ---------------------------------------------------------------------------

const QUADRANT_HEADINGS: Record<SWOTQuadrant, RegExp> = {
  strengths: /^###\s+(?:\d+\.\d+\s+)?Strengths\s*$/im,
  weaknesses: /^###\s+(?:\d+\.\d+\s+)?Weaknesses\s*$/im,
  opportunities: /^###\s+(?:\d+\.\d+\s+)?Opportunities\s*$/im,
  threats: /^###\s+(?:\d+\.\d+\s+)?Threats\s*$/im,
};

const QUADRANT_PREFIX: Record<SWOTQuadrant, string> = {
  strengths: "S",
  weaknesses: "W",
  opportunities: "O",
  threats: "T",
};

export function parseSWOTItems(
  content: string,
  quadrant: SWOTQuadrant
): SWOTItem[] {
  const section = extractSubsectionContent(content, QUADRANT_HEADINGS[quadrant]);
  if (!section) return [];

  const lines = section.split("\n");
  const items: SWOTItem[] = [];
  const prefix = QUADRANT_PREFIX[quadrant];
  const isLayerQuadrant = quadrant === "strengths" || quadrant === "weaknesses";
  let modifiedByCol = -1;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (!line.trim().startsWith("|")) continue;
    const cells = splitRow(line);
    if (cells.length < 6) continue;
    if (isSeparatorRow(cells)) continue;

    // Skip header row: first cell is "#" or "Strength" etc.
    const idCell = cells[0].trim();
    if (!idCell.match(/^[SWOT]\d+$/)) {
      // Detect "Modified By" column in header row
      const mbIdx = cells.findIndex((c) => c.toLowerCase().trim() === "modified by");
      if (mbIdx >= 0) modifiedByCol = mbIdx;
      continue;
    }

    const num = idCell.replace(/^[SWOT]/, "");
    const id = `SWOT-${prefix}${num.padStart(2, "0")}`;
    const description = cells[1];
    const layerOrDimension = cells[2];
    const impact = parseImpact(cells[3]);
    const relevance = parseImpact(cells[4]);
    const priority = parseInt(cells[5], 10) || 1;
    const modifiedBy: ModifiedBy =
      modifiedByCol >= 0 && modifiedByCol < cells.length && cells[modifiedByCol].trim() === "SA"
        ? "SA"
        : checkSAModified(lines, i);

    items.push({
      id,
      quadrant,
      description,
      impact,
      relevance,
      priority,
      ...(isLayerQuadrant
        ? { layer: normalizeLayer(layerOrDimension) }
        : { dimension: normalizeDimension(layerOrDimension) }),
      evidence: "",
      linkedRequirements: extractLinkedRequirements(description),
      modifiedBy,
    });
  }

  return items;
}

// ---------------------------------------------------------------------------
// 2. parseSWOTStrategyImplications
// ---------------------------------------------------------------------------

export function parseSWOTStrategyImplications(
  content: string
): SWOTStrategyImplication[] {
  const section = extractSubsectionContent(
    content,
    /^### 2\.5\s+(?:SWOT\s+)?Strategy Implications\s*$/m
  );
  if (!section) return [];

  const rows = parseTableRows(section);
  const items: SWOTStrategyImplication[] = [];

  for (const cells of rows) {
    if (cells.length < 3) continue;
    const stratCell = cells[0];
    const stratMatch = stratCell.match(/\*\*(\w+)\*\*\s*\((.+?)\)/);
    if (!stratMatch) continue;

    const strategy = stratMatch[1] as SWOTStrategyImplication["strategy"];
    if (!["SO", "WO", "ST", "WT"].includes(strategy)) continue;

    items.push({
      strategy,
      label: stratMatch[2].trim(),
      implication: cells[1],
      action: cells[2],
    });
  }

  return items;
}

// ---------------------------------------------------------------------------
// 3. parseCompetitors
// ---------------------------------------------------------------------------

export function parseCompetitors(content: string): Competitor[] {
  const section = extractSubsectionContent(
    content,
    /^### 3\.1 Identified Competitors\s*$/m
  );
  const competitors: Competitor[] = [];

  if (section) {
    const rows = parseTableRows(section);
    // Skip header row
    for (const cells of rows) {
      if (cells.length < 5) continue;
      const name = cells[0].replace(/\*\*/g, "").trim();
      if (
        name.toLowerCase() === "competitor" ||
        name.toLowerCase() === "name"
      )
        continue;

      const id = name.toLowerCase().replace(/\s+/g, "-");
      competitors.push({
        id,
        name,
        isUs: false,
        type: normalizeCompetitorType(cells[1]),
        relationship: normalizeRelationship(cells[2]),
        keyPlatforms: cells[3],
        threatLevel: parseImpact(cells[4]),
        description: cells[2],
      });
    }
  }

  // Synthesize "Us" entry from scoring matrix header if present
  const scoringSection = extractSubsectionContent(
    content,
    /^### 3\.2 Scoring Matrix\s*$/m
  );
  if (scoringSection) {
    const headerRows = parseTableRows(scoringSection);
    if (headerRows.length > 0) {
      const header = headerRows[0];
      const usCol = header.findIndex(
        (c) => c.trim().toLowerCase() === "us"
      );
      if (usCol >= 0) {
        competitors.unshift({
          id: "us",
          name: "Us",
          isUs: true,
          type: "SI",
          relationship: "Challenger",
          keyPlatforms: "",
          threatLevel: "Low",
          description: "",
        });
      }
    }
  }

  return competitors;
}

function normalizeCompetitorType(raw: string): Competitor["type"] {
  const s = raw.toLowerCase();
  if (s.includes("si")) return "SI";
  if (s.includes("boutique")) return "Boutique";
  if (s.includes("hyper")) return "Hyperscaler";
  if (s.includes("in-house") || s.includes("internal")) return "In-House";
  return "SI";
}

function normalizeRelationship(raw: string): Competitor["relationship"] {
  const s = raw.toLowerCase();
  if (s.includes("incumbent")) return "Incumbent";
  if (s.includes("challenger")) return "Challenger";
  return "Unknown";
}

// ---------------------------------------------------------------------------
// 4. parseEvaluationCriteria
// ---------------------------------------------------------------------------

export function parseEvaluationCriteria(
  content: string
): EvaluationCriterion[] {
  const section = extractSubsectionContent(
    content,
    /^### 3\.2 Scoring Matrix\s*$/m
  );
  if (!section) return [];

  const rows = parseTableRows(section);
  if (rows.length < 2) return [];

  const criteria: EvaluationCriterion[] = [];
  let index = 0;

  // Skip header row (first row)
  for (let i = 1; i < rows.length; i++) {
    const cells = rows[i];
    if (cells.length < 2) continue;
    const name = cells[0].replace(/\*\*/g, "").trim();
    // Skip Weighted Total row
    if (name.toLowerCase().includes("weighted total")) continue;

    const weightStr = cells[1].replace(/\*\*/g, "").replace(/%/g, "").trim();
    const weight = parseFloat(weightStr) || 0;

    index++;
    criteria.push({
      id: `EC-${String(index).padStart(2, "0")}`,
      name,
      weight,
    });
  }

  return criteria;
}

// ---------------------------------------------------------------------------
// 5. parseCompetitorScores
// ---------------------------------------------------------------------------

export function parseCompetitorScores(
  content: string,
  competitors: Competitor[],
  criteria: EvaluationCriterion[]
): CompetitorScore[] {
  const section = extractSubsectionContent(
    content,
    /^### 3\.2 Scoring Matrix\s*$/m
  );
  if (!section) return [];

  const rows = parseTableRows(section);
  if (rows.length < 2) return [];

  // Map header columns to competitor IDs
  const headerRow = rows[0];
  const colMap: { colIndex: number; competitorId: string }[] = [];

  for (let col = 2; col < headerRow.length; col++) {
    const headerCell = headerRow[col].trim();
    if (!headerCell) continue;

    if (headerCell.toLowerCase() === "us") {
      const us = competitors.find((c) => c.isUs);
      if (us) colMap.push({ colIndex: col, competitorId: us.id });
    } else {
      // "Competitor 1: TCS" → extract name after colon
      const nameMatch = headerCell.match(/:\s*(.+)/);
      const compName = nameMatch ? nameMatch[1].trim() : headerCell;
      const comp = competitors.find(
        (c) =>
          c.name.toLowerCase() === compName.toLowerCase() ||
          c.id === compName.toLowerCase().replace(/\s+/g, "-")
      );
      if (comp) colMap.push({ colIndex: col, competitorId: comp.id });
    }
  }

  // Parse rationale block
  const rationaleMap = parseRationale(section);

  // Find "Us" scores for comparison
  const usColIndex = colMap.find((c) => c.competitorId === "us")?.colIndex;

  const scores: CompetitorScore[] = [];
  let criterionIdx = 0;

  for (let i = 1; i < rows.length; i++) {
    const cells = rows[i];
    const cellName = cells[0].replace(/\*\*/g, "").trim();
    if (cellName.toLowerCase().includes("weighted total")) continue;
    if (cells.length < 3) continue;

    const criterion = criteria[criterionIdx];
    if (!criterion) { criterionIdx++; continue; }

    const usScore =
      usColIndex !== undefined
        ? parseFloat(cells[usColIndex]?.replace(/\*\*/g, "").trim()) || 0
        : 0;

    for (const { colIndex, competitorId } of colMap) {
      const scoreStr = cells[colIndex]?.replace(/\*\*/g, "").trim();
      const score = parseFloat(scoreStr) || 0;

      let status: CompetitiveStatus = "Parity";
      if (competitorId !== "us") {
        if (usScore > score) status = "Advantage";
        else if (usScore < score) status = "Disadvantage";
      }

      scores.push({
        competitorId,
        criterionId: criterion.id,
        score,
        status,
        rationale: rationaleMap.get(criterion.name.toLowerCase()) ?? "",
      });
    }
    criterionIdx++;
  }

  return scores;
}

function parseRationale(section: string): Map<string, string> {
  const map = new Map<string, string>();
  const regex = /- \*\*(.+?)\s*\(.*?\)\*\*:\s*(.+)/g;
  let m: RegExpExecArray | null;
  while ((m = regex.exec(section)) !== null) {
    map.set(m[1].trim().toLowerCase(), m[2].trim());
  }
  return map;
}

// ---------------------------------------------------------------------------
// 6. parseCompetitorSummaries
// ---------------------------------------------------------------------------

export function parseCompetitorSummaries(
  content: string,
  competitors: Competitor[]
): CompetitorSummary[] {
  const scoringSection = extractSubsectionContent(
    content,
    /^### 3\.2 Scoring Matrix\s*$/m
  );
  const positioningSection = extractSubsectionContent(
    content,
    /^### 3\.3 Positioning Summary\s*$/m
  );
  const winProbSection = extractSubsectionContent(
    content,
    /^### 3\.4 Win Probability Estimate\s*$/m
  );

  const summaries: CompetitorSummary[] = [];

  // Parse weighted totals from scoring matrix
  const weightedScores = new Map<string, number>();
  if (scoringSection) {
    const rows = parseTableRows(scoringSection);
    if (rows.length >= 2) {
      const header = rows[0];
      const totalRow = rows.find((r) =>
        r[0].replace(/\*\*/g, "").trim().toLowerCase().includes("weighted total")
      );
      if (totalRow) {
        for (let col = 2; col < header.length; col++) {
          const headerCell = header[col].trim();
          const val = parseFloat(totalRow[col]?.replace(/\*\*/g, "").trim()) || 0;
          if (headerCell.toLowerCase() === "us") {
            weightedScores.set("us", val);
          } else {
            const nameMatch = headerCell.match(/:\s*(.+)/);
            const compName = nameMatch ? nameMatch[1].trim() : headerCell;
            const comp = competitors.find(
              (c) => c.name.toLowerCase() === compName.toLowerCase()
            );
            if (comp) weightedScores.set(comp.id, val);
          }
        }
      }
    }
  }

  // Parse overall positioning from 3.3 table
  const positioningMap = new Map<string, OverallPositioning>();
  if (positioningSection) {
    const rows = parseTableRows(positioningSection);
    if (rows.length >= 2) {
      const header = rows[0];
      const overallRow = rows.find((r) =>
        r[0].replace(/\*\*/g, "").trim().toLowerCase() === "overall"
      );
      if (overallRow) {
        for (let col = 1; col < header.length; col++) {
          // Header: "vs. TCS", "vs. Infosys"
          const vsMatch = header[col].match(/vs\.\s*(.+)/i);
          if (!vsMatch) continue;
          const compName = vsMatch[1].trim();
          const comp = competitors.find(
            (c) => c.name.toLowerCase() === compName.toLowerCase()
          );
          if (!comp) continue;
          const cellText = overallRow[col];
          positioningMap.set(comp.id, normalizePositioning(cellText));
        }
      }
    }
  }

  // Parse win probability from 3.4
  let winProbability = 0;
  let positioningRationale = "";
  if (winProbSection) {
    const probRows = parseTableRows(winProbSection);
    if (probRows.length >= 2) {
      const probCell = probRows[1]?.[1] ?? "";
      const probMatch = probCell.match(/(\d+)\s*[–-]\s*(\d+)\s*%/);
      if (probMatch) {
        winProbability = (parseInt(probMatch[1], 10) + parseInt(probMatch[2], 10)) / 2;
      } else {
        const singleMatch = probCell.match(/(\d+)\s*%/);
        if (singleMatch) winProbability = parseInt(singleMatch[1], 10);
      }
    }
    const rationaleMatch = winProbSection.match(
      /\*\*Rationale\*\*:\s*([\s\S]+?)(?=\n---|\n##|$)/
    );
    if (rationaleMatch) positioningRationale = rationaleMatch[1].trim();
  }

  // Build summaries for each competitor
  for (const comp of competitors) {
    summaries.push({
      competitorId: comp.id,
      weightedScore: weightedScores.get(comp.id) ?? 0,
      winProbability: comp.isUs ? winProbability : 0,
      overallPositioning: comp.isUs
        ? "Competitive"
        : positioningMap.get(comp.id) ?? "Competitive",
      positioningRationale: comp.isUs ? positioningRationale : "",
    });
  }

  return summaries;
}

// ---------------------------------------------------------------------------
// 7. parseRefinedWinThemes
// ---------------------------------------------------------------------------

export function parseRefinedWinThemes(content: string): RefinedWinTheme[] {
  const sectionContent = extractSectionContent(
    content,
    /^## Section 4 — Win Themes/m
  );
  if (!sectionContent) return [];

  // Split on ### Win Theme N: headers
  const parts = sectionContent.split(/^### Win Theme \d+:\s*/m);
  const themes: RefinedWinTheme[] = [];

  for (let idx = 0; idx < parts.length; idx++) {
    const block = parts[idx];
    // First part is the section intro text, skip it
    if (idx === 0) continue;
    // Skip validation summary table if accidentally split
    if (block.trim().startsWith("|")) continue;

    const lines = block.split("\n");
    const title = lines[0].trim();
    if (!title) continue;

    // Stop if we hit the validation summary
    if (title.toLowerCase().includes("validation summary")) break;

    const blockText = block;

    // Maturity level
    const maturityMatch = blockText.match(/\*\*Maturity Level\*\*:\s*(\d)/);
    const maturityLevel = (maturityMatch ? parseInt(maturityMatch[1], 10) : 1) as WinThemeMaturity;

    // Resonate
    const statedNeedMatch = blockText.match(/- Stated need.*?:\s*(.+)/);
    const unstatedNeedMatch = blockText.match(/- Unstated need.*?:\s*(.+)/);
    const businessImpactMatch = blockText.match(/- Business impact.*?:\s*(.+)/);

    // Differentiate
    const uniqueCapMatch = blockText.match(/- Unique capability:\s*(.+)/);
    const onlyWeMatch = /\*\*Pass\*\*/.test(blockText);
    const contrastMatch = blockText.match(/- Competitive contrast:\s*(.+)/);

    // Substantiate
    const proofPoints: string[] = [];
    const proofRegex = /- Proof point \d+:\s*(.+)/g;
    let pm: RegExpExecArray | null;
    while ((pm = proofRegex.exec(blockText)) !== null) {
      proofPoints.push(pm[1].trim());
    }
    const quantifiedMatch = blockText.match(/- Quantified impact:\s*(.+)/);

    // Executive sound bite
    const soundBiteMatch = blockText.match(
      /\*\*Executive sound bite\*\*.*?:\s*"(.+?)"/
    );

    // Linked requirements
    const linkedRequirements = extractLinkedRequirements(blockText);

    // Source and modifiedBy
    const saAdded = /<!-- SA-added:/.test(blockText);
    const saModified = /<!-- SA-modified:/.test(blockText);
    const source: RefinedWinTheme["source"] = saAdded
      ? "SA-added"
      : "Phase-1-refined";
    const modifiedBy: ModifiedBy = saModified || saAdded ? "SA" : "Agent";

    const themeNum = themes.length + 1;
    themes.push({
      id: `RWT-${String(themeNum).padStart(2, "0")}`,
      title,
      maturityLevel,
      resonate: {
        statedNeed: statedNeedMatch?.[1]?.trim() ?? "",
        unstatedNeed: unstatedNeedMatch?.[1]?.trim() ?? "",
        businessImpact: businessImpactMatch?.[1]?.trim() ?? "",
      },
      differentiate: {
        uniqueCapability: uniqueCapMatch?.[1]?.trim() ?? "",
        onlyWeTest: onlyWeMatch,
        competitiveContrast: contrastMatch?.[1]?.trim() ?? "",
      },
      substantiate: {
        proofPoints,
        quantifiedImpact: quantifiedMatch?.[1]?.trim() ?? "",
      },
      executiveSoundBite: soundBiteMatch?.[1]?.trim() ?? "",
      linkedRequirements,
      source,
      modifiedBy,
    });
  }

  return themes;
}

// ---------------------------------------------------------------------------
// 8. parseChallengerNarrative
// ---------------------------------------------------------------------------

export function parseChallengerNarrative(
  content: string
): ChallengerNarrative {
  const section = extractSubsectionContent(
    content,
    /^### 5\.1 Primary Teaching Insight\s*$/m
  );

  const defaultNarrative: ChallengerNarrative = {
    reframe: { currentBelief: "", shouldBelieve: "" },
    steps: {
      warmer: "",
      reframe: "",
      rationalDrowning: "",
      emotionalImpact: "",
      newWay: "",
    },
  };

  if (!section) return defaultNarrative;

  // Parse reframe
  const currentBeliefMatch = section.match(
    /currently believes?\s+([\s\S]+?)(?:\.\s*They should|\s+They should)/
  );
  const shouldBelieveMatch = section.match(
    /They should believe\s+(?:that\s+)?(.+?)(?:\.\s*$|\.\s*\n)/m
  );

  // Parse narrative flow table
  const stepMap: Record<string, keyof ChallengerNarrative["steps"]> = {
    warmer: "warmer",
    reframe: "reframe",
    "rational drowning": "rationalDrowning",
    "emotional impact": "emotionalImpact",
    "new way": "newWay",
  };

  const steps = { ...defaultNarrative.steps };
  const tableRows = parseTableRows(section);

  for (const cells of tableRows) {
    if (cells.length < 2) continue;
    const stepCell = cells[0].replace(/\*\*/g, "").trim().toLowerCase();
    // Match "1. Warmer" → "warmer", "3. Rational Drowning" → "rational drowning"
    const cleaned = stepCell.replace(/^\d+\.\s*/, "").trim();
    const key = stepMap[cleaned];
    if (key) {
      // Strip surrounding quotes from content
      steps[key] = cells[1].replace(/^["']|["']$/g, "").trim();
    }
  }

  return {
    reframe: {
      currentBelief: currentBeliefMatch?.[1]?.trim() ?? "",
      shouldBelieve: shouldBelieveMatch?.[1]?.trim() ?? "",
    },
    steps,
  };
}

// ---------------------------------------------------------------------------
// 9. parseStakeholderTailoring
// ---------------------------------------------------------------------------

export function parseStakeholderTailoring(
  content: string
): StakeholderTailoring[] {
  const section = extractSubsectionContent(
    content,
    /^### 5\.2 Stakeholder Tailoring Matrix\s*$/m
  );
  if (!section) return [];

  const rows = parseTableRows(section);
  const items: StakeholderTailoring[] = [];

  for (const cells of rows) {
    if (cells.length < 4) continue;
    const stakeholder = cells[0].replace(/\*\*/g, "").trim();
    // Skip header row
    if (stakeholder.toLowerCase() === "stakeholder") continue;

    items.push({
      stakeholder,
      primaryConcern: cells[1],
      howToFrame: cells[2],
      whatToAvoid: cells[3],
    });
  }

  return items;
}

// ---------------------------------------------------------------------------
// 10. parseObjectionCounters
// ---------------------------------------------------------------------------

export function parseObjectionCounters(
  content: string
): ObjectionCounter[] {
  const section = extractSubsectionContent(
    content,
    /^### 5\.3 Objection Counter-Arguments\s*$/m
  );
  if (!section) return [];

  const rows = parseTableRows(section);
  const items: ObjectionCounter[] = [];

  for (const cells of rows) {
    if (cells.length < 4) continue;
    const numStr = cells[0].replace(/\*\*/g, "").trim();
    const num = parseInt(numStr, 10);
    if (isNaN(num)) continue; // skip header

    items.push({
      id: `OBJ-${String(num).padStart(2, "0")}`,
      objection: cells[1],
      counterArgument: cells[2],
      supportingEvidence: cells[3],
    });
  }

  return items;
}

// ---------------------------------------------------------------------------
// 11. parseDealRisks
// ---------------------------------------------------------------------------

export function parseDealRisks(content: string): DealRisk[] {
  const section = extractSubsectionContent(
    content,
    /^### 6\.1 Deal Risk Register\s*$/m
  );
  if (!section) return [];

  const lines = section.split("\n");
  const items: DealRisk[] = [];
  let modifiedByCol = -1;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (!line.trim().startsWith("|")) continue;
    const cells = splitRow(line);
    if (cells.length < 8) continue;
    if (isSeparatorRow(cells)) continue;

    const id = cells[0].trim();
    if (!id.match(/^DR-\d+$/)) {
      // Detect "Modified By" column in header row
      const mbIdx = cells.findIndex((c) => c.toLowerCase().trim() === "modified by");
      if (mbIdx >= 0) modifiedByCol = mbIdx;
      continue;
    }

    const probability = parseInt(cells[2], 10) || 1;
    const impact = parseInt(cells[3], 10) || 1;
    const score = parseInt(cells[4], 10) || probability * impact;
    const modifiedBy: ModifiedBy =
      modifiedByCol >= 0 && modifiedByCol < cells.length && cells[modifiedByCol].trim() === "SA"
        ? "SA"
        : checkSAModified(lines, i);

    items.push({
      id,
      risk: cells[1],
      probability,
      impact,
      score,
      level: normalizeRiskLevel(cells[5]),
      responseStrategy: cells[6],
      owner: cells[7],
      modifiedBy,
    });
  }

  return items;
}

// ---------------------------------------------------------------------------
// 12. parseStrategySections
// ---------------------------------------------------------------------------

export function parseStrategySections(content: string): StrategySection[] {
  const sectionRegex = /^## (Section (\d+) — (.+))$/gm;
  const sections: StrategySection[] = [];
  let match: RegExpExecArray | null;

  const matches: { fullTitle: string; sectionNumber: number; title: string; startIndex: number }[] = [];
  while ((match = sectionRegex.exec(content)) !== null) {
    matches.push({
      fullTitle: match[1],
      sectionNumber: parseInt(match[2], 10),
      title: match[3].trim(),
      startIndex: match.index + match[0].length,
    });
  }

  for (let i = 0; i < matches.length; i++) {
    const m = matches[i];
    const nextStart = i + 1 < matches.length
      ? content.lastIndexOf("\n## ", matches[i + 1].startIndex - matches[i + 1].fullTitle.length - 4)
      : content.length;
    const end = nextStart > m.startIndex ? nextStart : content.length;
    const sectionContent = content.slice(m.startIndex, end).trim();

    const saModified = /<!-- SA-modified:/.test(sectionContent);

    sections.push({
      id: `SS-${String(m.sectionNumber).padStart(2, "0")}`,
      title: m.title,
      content: sectionContent,
      modifiedBy: saModified ? "SA" : "Agent",
      sectionNumber: m.sectionNumber,
    });
  }

  return sections;
}

// ---------------------------------------------------------------------------
// Convenience wrapper
// ---------------------------------------------------------------------------

export interface WinStrategyData {
  sections: StrategySection[];
  swot: {
    strengths: SWOTItem[];
    weaknesses: SWOTItem[];
    opportunities: SWOTItem[];
    threats: SWOTItem[];
    implications: SWOTStrategyImplication[];
  };
  competitive: {
    competitors: Competitor[];
    criteria: EvaluationCriterion[];
    scores: CompetitorScore[];
    summaries: CompetitorSummary[];
  };
  winThemes: RefinedWinTheme[];
  challenger: {
    narrative: ChallengerNarrative;
    stakeholders: StakeholderTailoring[];
    objections: ObjectionCounter[];
  };
  risks: DealRisk[];
}

export function parseWinStrategy(content: string): WinStrategyData {
  const competitors = parseCompetitors(content);
  const criteria = parseEvaluationCriteria(content);

  return {
    sections: parseStrategySections(content),
    swot: {
      strengths: parseSWOTItems(content, "strengths"),
      weaknesses: parseSWOTItems(content, "weaknesses"),
      opportunities: parseSWOTItems(content, "opportunities"),
      threats: parseSWOTItems(content, "threats"),
      implications: parseSWOTStrategyImplications(content),
    },
    competitive: {
      competitors,
      criteria,
      scores: parseCompetitorScores(content, competitors, criteria),
      summaries: parseCompetitorSummaries(content, competitors),
    },
    winThemes: parseRefinedWinThemes(content),
    challenger: {
      narrative: parseChallengerNarrative(content),
      stakeholders: parseStakeholderTailoring(content),
      objections: parseObjectionCounters(content),
    },
    risks: parseDealRisks(content),
  };
}
