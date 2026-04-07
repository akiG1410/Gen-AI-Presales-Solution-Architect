import type {
  SWOTItem,
  SWOTQuadrant,
  SWOTStrategyImplication,
  RefinedWinTheme,
  ChallengerNarrative,
  StakeholderTailoring,
  ObjectionCounter,
  DealRisk,
  StrategySection,
  Impact,
  AIArchitectureLayer,
} from "@/lib/data";

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function todayStr(): string {
  return new Date().toISOString().slice(0, 10);
}

function impactToMd(impact: Impact): string {
  switch (impact) {
    case "High":
      return "H (3)";
    case "Medium":
      return "M (2)";
    case "Low":
      return "L (1)";
  }
}

function layerToMd(layer: AIArchitectureLayer): string {
  return layer === "Security/Governance" ? "Security & Governance" : layer;
}

/** Convert parsed SWOT ID back to short markdown form: "SWOT-S01" → "S1" */
function toShortSwotId(swotId: string): string {
  const raw = swotId.replace(/^SWOT-/, "");
  const letter = raw.charAt(0);
  const num = parseInt(raw.slice(1), 10);
  return `${letter}${num}`;
}

// TODO: SWOT evidence and linkedRequirements not persisted in markdown format —
// linkedRequirements are re-derived from description text on parse
function swotLayerOrDimension(item: SWOTItem): string {
  if (item.quadrant === "strengths" || item.quadrant === "weaknesses") {
    return layerToMd(item.layer ?? "Application");
  }
  return item.dimension ?? "Market";
}

function splitRow(line: string): string[] {
  return line
    .replace(/^\|/, "")
    .replace(/\|$/, "")
    .split("|")
    .map((c) => c.trim());
}

function isSeparatorRow(cells: string[]): boolean {
  return cells.every((c) => /^[-:]+$/.test(c));
}

const MATURITY_LABELS: Record<number, string> = {
  1: "Nascent",
  2: "Emerging",
  3: "Competitive",
  4: "Resonant",
};

const QUADRANT_HEADINGS: Record<SWOTQuadrant, RegExp> = {
  strengths: /^### 2\.1 Strengths/,
  weaknesses: /^### 2\.2 Weaknesses/,
  opportunities: /^### 2\.3 Opportunities/,
  threats: /^### 2\.4 Threats/,
};

// ---------------------------------------------------------------------------
// SWOT Items
// ---------------------------------------------------------------------------

export function updateSWOTItemInMarkdown(
  content: string,
  updated: SWOTItem
): string {
  const shortId = toShortSwotId(updated.id);
  const lines = content.split("\n");
  const result: string[] = [];

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (!line.trim().startsWith("|")) {
      result.push(line);
      continue;
    }
    const cells = splitRow(line);
    if (cells.length < 6 || cells[0] !== shortId) {
      result.push(line);
      continue;
    }

    const layerOrDim = swotLayerOrDimension(updated);
    result.push(
      `| ${shortId} | ${updated.description} | ${layerOrDim} | ${impactToMd(updated.impact)} | ${impactToMd(updated.relevance)} | ${updated.priority} |`
    );
    // Skip old SA-modified marker
    if (
      i + 1 < lines.length &&
      lines[i + 1].startsWith("<!-- SA-modified:")
    ) {
      i++;
    }
    result.push(`<!-- SA-modified: ${todayStr()} -->`);
  }

  return result.join("\n");
}

export function addSWOTItemToMarkdown(
  content: string,
  item: SWOTItem
): string {
  const heading = QUADRANT_HEADINGS[item.quadrant];
  const shortId = toShortSwotId(item.id);
  const lines = content.split("\n");

  // Find last table row within the quadrant subsection
  let inQuadrant = false;
  let lastTableRowIndex = -1;

  for (let i = 0; i < lines.length; i++) {
    if (heading.test(lines[i])) {
      inQuadrant = true;
    } else if (
      inQuadrant &&
      (/^###\s/.test(lines[i]) ||
        /^##\s/.test(lines[i]) ||
        /^>/.test(lines[i]))
    ) {
      break;
    }
    if (inQuadrant && lines[i].trim().startsWith("|")) {
      lastTableRowIndex = i;
    }
  }

  if (lastTableRowIndex === -1) return content;

  const layerOrDim = swotLayerOrDimension(item);
  const newRow = `| ${shortId} | ${item.description} | ${layerOrDim} | ${impactToMd(item.impact)} | ${impactToMd(item.relevance)} | ${item.priority} |`;

  const result: string[] = [];
  for (let i = 0; i < lines.length; i++) {
    result.push(lines[i]);
    if (i === lastTableRowIndex) {
      result.push(newRow);
      result.push(`<!-- SA-added: ${todayStr()} -->`);
    }
  }

  return result.join("\n");
}

export function removeSWOTItemFromMarkdown(
  content: string,
  id: string
): string {
  const shortId = toShortSwotId(id);
  const lines = content.split("\n");
  const result: string[] = [];

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (line.trim().startsWith("|")) {
      const cells = splitRow(line);
      if (cells.length >= 6 && cells[0] === shortId) {
        // Skip row and any following SA marker
        if (
          i + 1 < lines.length &&
          /^<!-- SA-(modified|added):/.test(lines[i + 1])
        ) {
          i++;
        }
        continue;
      }
    }
    result.push(line);
  }

  return result.join("\n");
}

// ---------------------------------------------------------------------------
// SWOT Strategy Implications
// ---------------------------------------------------------------------------

export function updateSWOTImplicationInMarkdown(
  content: string,
  strategy: SWOTStrategyImplication["strategy"],
  updated: SWOTStrategyImplication
): string {
  const target = `**${strategy}**`;
  const lines = content.split("\n");
  const result: string[] = [];

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (!line.trim().startsWith("|")) {
      result.push(line);
      continue;
    }
    const cells = splitRow(line);
    if (cells.length < 3 || !cells[0].includes(target)) {
      result.push(line);
      continue;
    }

    result.push(
      `| **${updated.strategy}** (${updated.label}) | ${updated.implication} | ${updated.action} |`
    );
    if (
      i + 1 < lines.length &&
      lines[i + 1].startsWith("<!-- SA-modified:")
    ) {
      i++;
    }
    result.push(`<!-- SA-modified: ${todayStr()} -->`);
  }

  return result.join("\n");
}

// ---------------------------------------------------------------------------
// Competitor Scores
// ---------------------------------------------------------------------------

/**
 * Updates a single cell in the 3.2 Scoring Matrix table.
 * `competitorName` is "Us" or a competitor name (e.g. "TCS") that appears
 * in the matrix header.
 */
export function updateCompetitorScoreInMarkdown(
  content: string,
  criterionName: string,
  competitorName: string,
  newScore: number
): string {
  const lines = content.split("\n");
  const result: string[] = [];

  let inScoringMatrix = false;
  let headerParsed = false;
  let targetColIndex = -1;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];

    if (/^### 3\.2 Scoring Matrix/.test(line)) {
      inScoringMatrix = true;
      result.push(line);
      continue;
    }
    if (
      inScoringMatrix &&
      /^###\s/.test(line) &&
      !/^### 3\.2/.test(line)
    ) {
      inScoringMatrix = false;
    }

    if (!inScoringMatrix || !line.trim().startsWith("|")) {
      result.push(line);
      continue;
    }

    const cells = splitRow(line);
    if (isSeparatorRow(cells)) {
      result.push(line);
      continue;
    }

    // Parse header row to find target column index
    if (!headerParsed) {
      headerParsed = true;
      for (let col = 0; col < cells.length; col++) {
        const h = cells[col].toLowerCase();
        if (competitorName.toLowerCase() === "us" && h === "us") {
          targetColIndex = col;
          break;
        }
        if (
          competitorName.toLowerCase() !== "us" &&
          h.includes(competitorName.toLowerCase())
        ) {
          targetColIndex = col;
          break;
        }
      }
      result.push(line);
      continue;
    }

    // Check if this is the target criterion row
    const cellName = cells[0].replace(/\*\*/g, "").trim();
    if (
      targetColIndex >= 0 &&
      cellName.toLowerCase() === criterionName.toLowerCase()
    ) {
      // Replace target cell, preserving other cells via raw split
      const rawCells = line
        .replace(/^\|/, "")
        .replace(/\|$/, "")
        .split("|");
      if (targetColIndex < rawCells.length) {
        rawCells[targetColIndex] = ` ${newScore} `;
      }
      result.push(`|${rawCells.join("|")}|`);
      if (
        i + 1 < lines.length &&
        lines[i + 1].startsWith("<!-- SA-modified:")
      ) {
        i++;
      }
      result.push(`<!-- SA-modified: ${todayStr()} -->`);
      continue;
    }

    result.push(line);
  }

  return result.join("\n");
}

// ---------------------------------------------------------------------------
// Strategy Sections
// ---------------------------------------------------------------------------

/**
 * Replaces the entire body of a numbered strategy section.
 * Preserves the `---` separator between sections.
 */
export function updateStrategySectionInMarkdown(
  content: string,
  sectionNumber: number,
  updated: StrategySection
): string {
  const headingRegex = new RegExp(
    `^## Section ${sectionNumber} — .+$`,
    "m"
  );
  const match = content.match(headingRegex);
  if (!match || match.index === undefined) return content;

  const newHeading = `## Section ${sectionNumber} — ${updated.title}`;
  const contentStart = match.index + match[0].length;

  // Find end: the \n---\n before the next ## heading
  const rest = content.slice(contentStart);
  const endMatch = rest.match(/\n---\n(?=\s*## )/);
  let endIndex: number;

  if (endMatch?.index !== undefined) {
    endIndex = contentStart + endMatch.index;
  } else {
    // Fallback: find next ## heading directly
    const nextH2 = rest.match(/\n## /);
    endIndex =
      nextH2?.index !== undefined
        ? contentStart + nextH2.index
        : content.length;
  }

  return (
    content.slice(0, match.index) +
    newHeading +
    "\n\n" +
    updated.content.trim() +
    "\n\n" +
    `<!-- SA-modified: ${todayStr()} -->\n` +
    content.slice(endIndex)
  );
}

// ---------------------------------------------------------------------------
// Deal Risks
// ---------------------------------------------------------------------------

export function updateDealRiskInMarkdown(
  content: string,
  riskId: string,
  updated: DealRisk
): string {
  const lines = content.split("\n");
  const result: string[] = [];

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (!line.trim().startsWith("|")) {
      result.push(line);
      continue;
    }
    const cells = splitRow(line);
    if (cells.length < 8 || cells[0].trim() !== riskId) {
      result.push(line);
      continue;
    }

    result.push(
      `| ${updated.id} | ${updated.risk} | ${updated.probability} | ${updated.impact} | ${updated.score} | ${updated.level} | ${updated.responseStrategy} | ${updated.owner} |`
    );
    if (
      i + 1 < lines.length &&
      lines[i + 1].startsWith("<!-- SA-modified:")
    ) {
      i++;
    }
    result.push(`<!-- SA-modified: ${todayStr()} -->`);
  }

  return result.join("\n");
}

export function addDealRiskToMarkdown(
  content: string,
  risk: DealRisk
): string {
  const heading = /^### 6\.1 Deal Risk Register/;
  const lines = content.split("\n");
  let inSection = false;
  let lastTableRowIndex = -1;

  for (let i = 0; i < lines.length; i++) {
    if (heading.test(lines[i])) {
      inSection = true;
    } else if (
      inSection &&
      (/^###\s/.test(lines[i]) || /^##\s/.test(lines[i]))
    ) {
      break;
    }
    if (inSection && lines[i].trim().startsWith("|")) {
      lastTableRowIndex = i;
    }
  }

  if (lastTableRowIndex === -1) return content;

  const newRow = `| ${risk.id} | ${risk.risk} | ${risk.probability} | ${risk.impact} | ${risk.score} | ${risk.level} | ${risk.responseStrategy} | ${risk.owner} |`;

  const result: string[] = [];
  for (let i = 0; i < lines.length; i++) {
    result.push(lines[i]);
    if (i === lastTableRowIndex) {
      result.push(newRow);
      result.push(`<!-- SA-added: ${todayStr()} -->`);
    }
  }

  return result.join("\n");
}

export function removeDealRiskFromMarkdown(
  content: string,
  riskId: string
): string {
  const lines = content.split("\n");
  const result: string[] = [];

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (line.trim().startsWith("|")) {
      const cells = splitRow(line);
      if (cells.length >= 8 && cells[0].trim() === riskId) {
        if (
          i + 1 < lines.length &&
          /^<!-- SA-(modified|added):/.test(lines[i + 1])
        ) {
          i++;
        }
        continue;
      }
    }
    result.push(line);
  }

  return result.join("\n");
}

// ---------------------------------------------------------------------------
// Refined Win Themes
// ---------------------------------------------------------------------------

function buildWinThemeBlock(
  themeNumber: number,
  theme: RefinedWinTheme
): string[] {
  const lines: string[] = [];
  lines.push(`### Win Theme ${themeNumber}: ${theme.title}`);
  lines.push("");
  lines.push(
    `**Maturity Level**: ${theme.maturityLevel} (${MATURITY_LABELS[theme.maturityLevel] ?? "Unknown"})`
  );
  lines.push("");
  lines.push("**Resonate** — Why this matters to the client:");
  lines.push(`- Stated need: ${theme.resonate.statedNeed}`);
  lines.push(`- Unstated need: ${theme.resonate.unstatedNeed}`);
  lines.push(`- Business impact: ${theme.resonate.businessImpact}`);
  lines.push("");
  lines.push("**Differentiate** — Why only we can deliver this:");
  lines.push(`- Unique capability: ${theme.differentiate.uniqueCapability}`);
  lines.push(
    `- "Only We" test: **${theme.differentiate.onlyWeTest ? "Pass" : "Fail"}**`
  );
  lines.push(
    `- Competitive contrast: ${theme.differentiate.competitiveContrast}`
  );
  lines.push("");
  lines.push("**Substantiate** — Proof this is real:");
  for (let p = 0; p < theme.substantiate.proofPoints.length; p++) {
    lines.push(
      `- Proof point ${p + 1}: ${theme.substantiate.proofPoints[p]}`
    );
  }
  lines.push(`- Quantified impact: ${theme.substantiate.quantifiedImpact}`);
  lines.push("");
  lines.push(
    `**Executive sound bite** (≤ 15 words): "${theme.executiveSoundBite}"`
  );
  return lines;
}

export function updateRefinedWinThemeInMarkdown(
  content: string,
  originalTitle: string,
  updated: RefinedWinTheme
): string {
  const lines = content.split("\n");
  const result: string[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];
    const headerMatch = line.match(/^### Win Theme (\d+):\s*(.+)$/);

    if (!headerMatch || headerMatch[2].trim() !== originalTitle) {
      result.push(line);
      i++;
      continue;
    }

    const themeNum = parseInt(headerMatch[1], 10);

    // Skip old content until next ### or ## or ---
    i++;
    while (i < lines.length) {
      if (
        /^### /.test(lines[i]) ||
        /^## /.test(lines[i]) ||
        lines[i].trim() === "---"
      )
        break;
      i++;
    }

    // Write new block
    result.push(...buildWinThemeBlock(themeNum, updated));
    result.push(`<!-- SA-modified: ${todayStr()} -->`);
    result.push("");
  }

  return result.join("\n");
}

export function addRefinedWinThemeToMarkdown(
  content: string,
  theme: RefinedWinTheme,
  nextIndex: number
): string {
  const lines = content.split("\n");

  // Insert before Validation Summary, or before --- at end of Section 4
  let insertIndex = -1;
  for (let i = 0; i < lines.length; i++) {
    if (/^### Win Theme Validation Summary/.test(lines[i])) {
      insertIndex = i;
      break;
    }
  }

  if (insertIndex === -1) {
    let inSection4 = false;
    for (let i = 0; i < lines.length; i++) {
      if (/^## Section 4/.test(lines[i])) inSection4 = true;
      if (inSection4 && lines[i].trim() === "---") {
        insertIndex = i;
        break;
      }
    }
  }

  if (insertIndex === -1) insertIndex = lines.length;

  const newBlock = buildWinThemeBlock(nextIndex, theme);

  const result: string[] = [];
  for (let i = 0; i < lines.length; i++) {
    if (i === insertIndex) {
      result.push(...newBlock);
      result.push(`<!-- SA-added: ${todayStr()} -->`);
      result.push("");
      result.push("---");
      result.push("");
    }
    result.push(lines[i]);
  }

  if (insertIndex === lines.length) {
    result.push("");
    result.push(...newBlock);
    result.push(`<!-- SA-added: ${todayStr()} -->`);
  }

  return result.join("\n");
}

export function removeRefinedWinThemeFromMarkdown(
  content: string,
  themeTitle: string
): string {
  const lines = content.split("\n");
  const result: string[] = [];
  let i = 0;
  let renumberOffset = 0;

  while (i < lines.length) {
    const line = lines[i];
    const headerMatch = line.match(/^### Win Theme (\d+):\s*(.+)$/);

    if (!headerMatch) {
      result.push(line);
      i++;
      continue;
    }

    if (headerMatch[2].trim() === themeTitle) {
      // Skip entire theme block
      i++;
      while (i < lines.length) {
        if (
          /^### /.test(lines[i]) ||
          /^## /.test(lines[i]) ||
          lines[i].trim() === "---"
        )
          break;
        i++;
      }
      // Also skip --- separator and blank line after it
      if (i < lines.length && lines[i].trim() === "---") {
        i++;
        if (i < lines.length && lines[i].trim() === "") i++;
      }
      renumberOffset = 1;
      continue;
    }

    // Renumber subsequent themes if needed
    if (renumberOffset > 0) {
      const oldNum = parseInt(headerMatch[1], 10);
      const newNum = oldNum - renumberOffset;
      result.push(`### Win Theme ${newNum}: ${headerMatch[2]}`);
    } else {
      result.push(line);
    }
    i++;
  }

  return result.join("\n");
}

// ---------------------------------------------------------------------------
// Challenger Narrative
// ---------------------------------------------------------------------------

export function updateChallengerNarrativeInMarkdown(
  content: string,
  updated: ChallengerNarrative
): string {
  // Step 1: Replace reframe paragraph
  let result = content.replace(
    /(\*\*Reframe\*\*:\s*)[\s\S]*?(?=\n\n\*\*Narrative Flow\*\*)/,
    `$1The client currently believes ${updated.reframe.currentBelief}. They should believe that ${updated.reframe.shouldBelieve}.`
  );

  // Step 2: Replace narrative flow table step contents
  const stepMap: Record<string, keyof ChallengerNarrative["steps"]> = {
    "1. warmer": "warmer",
    "2. reframe": "reframe",
    "3. rational drowning": "rationalDrowning",
    "4. emotional impact": "emotionalImpact",
    "5. new way": "newWay",
  };

  const lines = result.split("\n");
  const output: string[] = [];

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (!line.trim().startsWith("|")) {
      output.push(line);
      continue;
    }

    const cells = splitRow(line);
    if (cells.length < 2) {
      output.push(line);
      continue;
    }

    const rawLabel = cells[0].replace(/\*\*/g, "").trim().toLowerCase();
    const key = stepMap[rawLabel];

    if (!key) {
      output.push(line);
      continue;
    }

    // Preserve the original bold label
    const boldMatch = cells[0].match(/\*\*(.+?)\*\*/);
    const label = boldMatch ? `**${boldMatch[1]}**` : cells[0];
    output.push(`| ${label} | "${updated.steps[key]}" |`);

    // Add marker after the last step (New Way)
    if (key === "newWay") {
      if (
        i + 1 < lines.length &&
        lines[i + 1].startsWith("<!-- SA-modified:")
      ) {
        i++;
      }
      output.push(`<!-- SA-modified: ${todayStr()} -->`);
    }
  }

  return output.join("\n");
}

// ---------------------------------------------------------------------------
// Stakeholder Tailoring
// ---------------------------------------------------------------------------

export function updateStakeholderTailoringInMarkdown(
  content: string,
  stakeholderName: string,
  updated: StakeholderTailoring
): string {
  const lines = content.split("\n");
  const result: string[] = [];
  let inSection = false;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (/^### 5\.2 Stakeholder Tailoring/.test(line)) {
      inSection = true;
    } else if (inSection && /^###?\s/.test(line)) {
      inSection = false;
    }

    if (!inSection || !line.trim().startsWith("|")) {
      result.push(line);
      continue;
    }

    const cells = splitRow(line);
    if (cells.length < 4) {
      result.push(line);
      continue;
    }

    const name = cells[0].replace(/\*\*/g, "").trim();
    if (name.toLowerCase() !== stakeholderName.toLowerCase()) {
      result.push(line);
      continue;
    }

    result.push(
      `| **${updated.stakeholder}** | ${updated.primaryConcern} | ${updated.howToFrame} | ${updated.whatToAvoid} |`
    );
    if (
      i + 1 < lines.length &&
      lines[i + 1].startsWith("<!-- SA-modified:")
    ) {
      i++;
    }
    result.push(`<!-- SA-modified: ${todayStr()} -->`);
  }

  return result.join("\n");
}

// ---------------------------------------------------------------------------
// Objection Counter-Arguments
// ---------------------------------------------------------------------------

export function updateObjectionInMarkdown(
  content: string,
  objectionId: string,
  updated: ObjectionCounter
): string {
  const num = parseInt(objectionId.replace(/^OBJ-0*/, ""), 10);
  const lines = content.split("\n");
  const result: string[] = [];
  let inSection = false;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (/^### 5\.3 Objection Counter-Arguments/.test(line)) {
      inSection = true;
    } else if (inSection && /^###?\s/.test(line)) {
      inSection = false;
    }

    if (!inSection || !line.trim().startsWith("|")) {
      result.push(line);
      continue;
    }

    const cells = splitRow(line);
    if (cells.length < 4) {
      result.push(line);
      continue;
    }

    const cellNum = parseInt(cells[0].replace(/\*\*/g, "").trim(), 10);
    if (isNaN(cellNum) || cellNum !== num) {
      result.push(line);
      continue;
    }

    result.push(
      `| ${num} | ${updated.objection} | ${updated.counterArgument} | ${updated.supportingEvidence} |`
    );
    if (
      i + 1 < lines.length &&
      lines[i + 1].startsWith("<!-- SA-modified:")
    ) {
      i++;
    }
    result.push(`<!-- SA-modified: ${todayStr()} -->`);
  }

  return result.join("\n");
}
