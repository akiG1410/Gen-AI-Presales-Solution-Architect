import type {
  SolutionPlanData,
  SolutionPlanMetadata,
  SPSection,
  SectionType,
  ExecutiveSummary,
  ScopeItem,
  ScopeExclusion,
  ScopeTBC,
  ScopeStatement,
  CrossPhaseReference,
  DeliveryApproach,
  Milestone,
  TimelineMilestones,
  AssumptionConfidence,
  SPAssumption,
  SPAssumptions,
  SPDependency,
  DependencyType,
  DependencyStatus,
  RiskEntry,
  RiskCategory,
  RiskStatus,
  RACIValue,
  RACIActivity,
  GovernanceModel,
  FunctionalAcceptance,
  PerformanceThreshold,
  NFRValidation,
  GoNoGoCriterion,
  HypercareCriterion,
  AcceptanceCriteria,
  EUAIActEntry,
  ModifiedBy,
} from "@/lib/data";

/* ── helpers ──────────────────────────────────────────────────── */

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

function parseNum(s: string): number {
  const n = parseFloat(s);
  return isNaN(n) ? 0 : n;
}

function normalizeModifiedBy(raw: string): ModifiedBy {
  const trimmed = raw.trim();
  if (trimmed === "SA") return "SA";
  return "Agent";
}

function parseBoldField(line: string): { key: string; value: string } | null {
  const match = line.match(/^\*\*(.+?)\*\*:\s*(.*)$/);
  if (!match) return null;
  return { key: match[1], value: match[2].trim() };
}

/** Extract Modified By from <!-- Modified By: X --> comment */
function extractModifiedByComment(lines: string[]): ModifiedBy {
  for (const line of lines) {
    const m = line.match(/<!--\s*Modified By:\s*(\w+)\s*-->/);
    if (m) return normalizeModifiedBy(m[1]);
  }
  return "Agent";
}

/** Extract reference phase from <!-- Reference: Phase N --> comment */
function extractReferencePhase(lines: string[]): number {
  for (const line of lines) {
    const m = line.match(/<!--\s*Reference:\s*Phase\s+(\d+)\s*-->/);
    if (m) return parseInt(m[1], 10);
  }
  return 0;
}

/** Parse table rows from lines, returning data rows (skipping header + separator) */
function parseTableRows(lines: string[]): string[][] {
  const rows: string[][] = [];
  let headerPassed = false;
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed.startsWith("|")) continue;
    const cells = splitRow(trimmed);
    if (isSeparatorRow(cells)) {
      headerPassed = true;
      continue;
    }
    if (!headerPassed) continue; // skip header row
    rows.push(cells);
  }
  return rows;
}

/** Parse table rows AND capture header cells */
function parseTableRowsWithHeader(lines: string[]): { header: string[]; rows: string[][] } {
  let header: string[] = [];
  const rows: string[][] = [];
  let headerPassed = false;
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed.startsWith("|")) continue;
    const cells = splitRow(trimmed);
    if (isSeparatorRow(cells)) { headerPassed = true; continue; }
    if (!headerPassed) { header = cells; continue; }
    rows.push(cells);
  }
  return { header, rows };
}

/**
 * Split lines on `## Section N —` and `## EU AI Act` headers.
 * Returns Map<sectionKey, lines[]> where sectionKey is like
 * "Section 1 — Executive Summary" or "EU AI Act Compliance Integration".
 */
function splitOnSections(lines: string[]): Map<string, string[]> {
  const sections = new Map<string, string[]>();
  let currentKey = "__preamble__";
  let currentLines: string[] = [];

  for (const line of lines) {
    const trimmed = line.trim();
    if (trimmed.match(/^## Section \d+\s*[—–\-]\s*/) || trimmed.match(/^## EU AI Act/)) {
      sections.set(currentKey, currentLines);
      currentKey = trimmed.replace(/^## /, "");
      currentLines = [];
    } else {
      currentLines.push(line);
    }
  }
  sections.set(currentKey, currentLines);
  return sections;
}

/** Split section lines on ### subsection headers */
function splitSubsections(lines: string[]): Map<string, string[]> {
  const subs = new Map<string, string[]>();
  let currentKey = "__top__";
  let currentLines: string[] = [];

  for (const line of lines) {
    const trimmed = line.trim();
    if (trimmed.startsWith("### ")) {
      subs.set(currentKey, currentLines);
      currentKey = trimmed.replace(/^### /, "");
      currentLines = [];
    } else {
      currentLines.push(line);
    }
  }
  subs.set(currentKey, currentLines);
  return subs;
}

/* ── section type mapping ─────────────────────────────────────── */

function sectionType(num: number): SectionType {
  if (num === 1 || num === 4 || num === 13) return "narrative";
  if (num === 3 || num === 5 || num === 6 || num === 7) return "reference";
  if (num === 11 || num === 12) return "matrix";
  return "structured"; // 2, 8, 9, 10, 14
}

/* ── metadata parser ──────────────────────────────────────────── */

function parseMetadata(lines: string[]): SolutionPlanMetadata {
  const meta: SolutionPlanMetadata = {
    client: "",
    opportunity: "",
    version: "",
    date: "",
    authors: "",
  };
  for (const line of lines) {
    const bf = parseBoldField(line.trim());
    if (!bf) continue;
    switch (bf.key) {
      case "Client": meta.client = bf.value; break;
      case "Opportunity": meta.opportunity = bf.value; break;
      case "Version": meta.version = bf.value; break;
      case "Date": meta.date = bf.value; break;
      case "Authors": meta.authors = bf.value; break;
    }
  }
  return meta;
}

/* ── section catalog builder ──────────────────────────────────── */

function parseSectionCatalog(allLines: string[]): SPSection[] {
  const sections: SPSection[] = [];

  for (let i = 0; i < allLines.length; i++) {
    const trimmed = allLines[i].trim();
    const m = trimmed.match(/^## Section (\d+) — (.+)$/);
    if (!m) continue;
    const num = parseInt(m[1], 10);
    const title = m[2].trim();
    const st = sectionType(num);

    // Look at the next non-empty line for modified-by or reference comment
    let modBy: ModifiedBy | "Reference" = "Agent";
    for (let j = i + 1; j < allLines.length && j < i + 5; j++) {
      const next = allLines[j].trim();
      if (!next) continue;
      const refMatch = next.match(/<!--\s*Reference:\s*Phase\s+\d+\s*-->/);
      if (refMatch) { modBy = "Reference"; break; }
      const modMatch = next.match(/<!--\s*Modified By:\s*(\w+)\s*-->/);
      if (modMatch) { modBy = normalizeModifiedBy(modMatch[1]); break; }
      break;
    }

    sections.push({ number: num, title, type: st, modifiedBy: modBy });
  }
  return sections;
}

/* ── per-section parsers ──────────────────────────────────────── */

function parseExecutiveSummary(lines: string[]): ExecutiveSummary {
  const modifiedBy = extractModifiedByComment(lines);

  // Collect narrative lines (before **Key Metrics**:)
  const narrativeLines: string[] = [];
  let inMetrics = false;
  const metrics: Record<string, string> = {};
  let keySuccessFactors: string | undefined;
  let criticalDependencies: string | undefined;

  for (const line of lines) {
    const trimmed = line.trim();
    if (trimmed.match(/<!--/)) continue;
    if (trimmed === "---") break;

    if (trimmed.startsWith("**Key Success Factors**")) {
      keySuccessFactors = trimmed.replace(/^\*\*Key Success Factors\*\*:\s*/, "");
      continue;
    }
    if (trimmed.startsWith("**Critical Dependencies**")) {
      criticalDependencies = trimmed.replace(/^\*\*Critical Dependencies\*\*:\s*/, "");
      continue;
    }

    if (trimmed.startsWith("**Key Metrics**")) {
      inMetrics = true;
      continue;
    }

    if (inMetrics) {
      // Parse bullet items: - **Key**: value
      const bm = trimmed.match(/^-\s+(.+)$/);
      if (bm) {
        const bf = parseBoldField(bm[1]);
        if (bf) {
          const k = bf.key.toLowerCase().replace(/\s+/g, "");
          if (k.includes("duration") || k === "engagementduration") metrics.duration = bf.value;
          else if (k.includes("effort") || k === "totaleffort") metrics.totalEffort = bf.value;
          else if (k.includes("cost") || k === "indicativecostrange") metrics.costRange = bf.value;
          else if (k.includes("team") || k === "teamsize") metrics.teamSize = bf.value;
        }
      }
    } else {
      if (trimmed) narrativeLines.push(trimmed);
    }
  }

  return {
    narrative: narrativeLines.join("\n\n"),
    keyMetrics: {
      duration: metrics.duration || "",
      totalEffort: metrics.totalEffort || "",
      costRange: metrics.costRange || "",
      teamSize: metrics.teamSize || "",
    },
    keySuccessFactors,
    criticalDependencies,
    modifiedBy,
  };
}

function parseScopeStatement(lines: string[]): ScopeStatement {
  const modifiedBy = extractModifiedByComment(lines);
  const subs = splitSubsections(lines);

  // --- In-Scope ---
  const inScope: ScopeItem[] = [];
  const inScopeLines = subs.get("In-Scope") || [];
  {
    const { header, rows } = parseTableRowsWithHeader(inScopeLines);
    const hasId = header[0]?.toLowerCase() === "id";
    const o = hasId ? 1 : 0;
    for (const row of rows) {
      if (row.length < 3 + o) continue;
      inScope.push({
        id: hasId ? row[0] : `IS-${String(inScope.length + 1).padStart(2, "0")}`,
        item: row[0 + o] || "",
        category: row[1 + o] || "General",
        details: row[2 + o] || "",
        modifiedBy: normalizeModifiedBy(row[3 + o] ?? "Agent"),
      });
    }
    // Bullet list fallback
    if (inScope.length === 0) {
      let counter = 0;
      for (const line of inScopeLines) {
        const m = line.trim().match(/^(?:\d+\.|[-*])\s+(.+)$/);
        if (m) {
          counter++;
          inScope.push({
            id: `IS-${String(counter).padStart(2, "0")}`,
            item: m[1], category: "General", details: "",
            modifiedBy: "Agent",
          });
        }
      }
    }
  }

  // --- Out-of-Scope ---
  const outOfScope: ScopeExclusion[] = [];
  const outLines = subs.get("Out-of-Scope") || [];
  {
    const { header, rows } = parseTableRowsWithHeader(outLines);
    const hasId = header[0]?.toLowerCase() === "id";
    const o = hasId ? 1 : 0;
    for (const row of rows) {
      if (row.length < 2 + o) continue;
      outOfScope.push({
        id: hasId ? row[0] : `OS-${String(outOfScope.length + 1).padStart(2, "0")}`,
        exclusion: row[0 + o] || "",
        rationale: row[1 + o] || "",
        modifiedBy: normalizeModifiedBy(row[2 + o] ?? "Agent"),
      });
    }
    if (outOfScope.length === 0) {
      let counter = 0;
      for (const line of outLines) {
        const m = line.trim().match(/^(?:\d+\.|[-*])\s+(.+)$/);
        if (m) {
          counter++;
          outOfScope.push({
            id: `OS-${String(counter).padStart(2, "0")}`,
            exclusion: m[1], rationale: "",
            modifiedBy: "Agent",
          });
        }
      }
    }
  }

  // --- To Be Confirmed ---
  const tbc: ScopeTBC[] = [];
  const tbcLines = subs.get("To Be Confirmed") || [];
  {
    const { header, rows } = parseTableRowsWithHeader(tbcLines);
    const hasId = header[0]?.toLowerCase() === "id";
    const o = hasId ? 1 : 0;
    for (const row of rows) {
      if (row.length < 3 + o) continue;
      tbc.push({
        id: hasId ? row[0] : `TBC-${String(tbc.length + 1).padStart(2, "0")}`,
        item: row[0 + o] || "",
        dependency: row[1 + o] || "",
        targetResolution: row[2 + o] || "",
        modifiedBy: normalizeModifiedBy(row[3 + o] ?? "Agent"),
      });
    }
    if (tbc.length === 0) {
      let counter = 0;
      for (const line of tbcLines) {
        const m = line.trim().match(/^(?:\d+\.|[-*])\s+(.+)$/);
        if (m) {
          counter++;
          tbc.push({
            id: `TBC-${String(counter).padStart(2, "0")}`,
            item: m[1], dependency: "", targetResolution: "",
            modifiedBy: "Agent",
          });
        }
      }
    }
  }

  return { inScope, outOfScope, tbc, modifiedBy };
}

function parseCrossPhaseRef(lines: string[], sectionNum: number): CrossPhaseReference {
  const refPhase = extractReferencePhase(lines);

  // Section title mapping
  const titleMap: Record<number, string> = {
    3: "Solution Architecture Overview",
    5: "Work Breakdown Structure",
    6: "Estimation Summary",
    7: "Staffing Plan",
  };

  // Collect summary paragraphs (skip comment, blockquote, separators)
  const summaryLines: string[] = [];
  let referenceLabel = "";

  for (const line of lines) {
    const trimmed = line.trim();
    if (trimmed.match(/<!--/)) continue;
    if (trimmed === "---") continue;
    if (!trimmed) continue;
    if (trimmed.startsWith(">")) {
      // Extract blockquote text — strip > prefix and bold markers
      referenceLabel = trimmed.replace(/^>\s*/, "").replace(/\*\*/g, "");
      continue;
    }
    summaryLines.push(trimmed);
  }

  return {
    number: sectionNum,
    title: titleMap[sectionNum] || "",
    summary: summaryLines.join("\n\n"),
    referencePhase: refPhase,
    referenceLabel,
  };
}

function parseDeliveryApproach(lines: string[]): DeliveryApproach {
  const modifiedBy = extractModifiedByComment(lines);
  const narrativeLines: string[] = [];

  for (const line of lines) {
    const trimmed = line.trim();
    if (trimmed.match(/<!--/)) continue;
    if (trimmed === "---") continue;
    if (!trimmed) continue;
    narrativeLines.push(trimmed);
  }

  return { narrative: narrativeLines.join("\n\n"), modifiedBy };
}

function parseTimelineMilestones(lines: string[]): TimelineMilestones {
  const modifiedBy = extractModifiedByComment(lines);
  const milestones: Milestone[] = [];
  let criticalPath = "";

  const { header, rows } = parseTableRowsWithHeader(lines);
  const hasId = header[0]?.toLowerCase() === "id";
  const o = hasId ? 1 : 0;
  let counter = 0;
  for (const row of rows) {
    if (row.length < 3 + o) continue;
    counter++;
    milestones.push({
      id: hasId ? row[0] : `MS-${String(counter).padStart(3, "0")}`,
      milestone: row[0 + o] || "",
      targetDate: row[1 + o] || "",
      dependencies: row[2 + o] || "",
      status: (row[3 + o] || "Planned") as Milestone["status"],
      modifiedBy: normalizeModifiedBy(row[4 + o] ?? "Agent"),
    });
  }

  // Extract critical path — look for **Critical Path**: or text after table
  for (const line of lines) {
    const trimmed = line.trim();
    const bf = parseBoldField(trimmed);
    if (bf && bf.key === "Critical Path") {
      criticalPath = bf.value;
      break;
    }
  }

  return { milestones, criticalPath, modifiedBy };
}

function parseAssumptions(lines: string[]): SPAssumptions {
  const modifiedBy = extractModifiedByComment(lines);
  const subs = splitSubsections(lines);

  function parseAssumptionTable(subLines: string[], prefix: string): SPAssumption[] {
    const assumptions: SPAssumption[] = [];
    const { header, rows } = parseTableRowsWithHeader(subLines);
    const hasId = header[0]?.toLowerCase() === "id";
    const o = hasId ? 1 : 0;
    for (const row of rows) {
      if (row.length < 2 + o) continue;
      assumptions.push({
        id: hasId ? row[0] : `${prefix}${String(assumptions.length + 1).padStart(3, "0")}`,
        assumption: row[0 + o] || "",
        confidence: (row[1 + o] || "Medium") as AssumptionConfidence,
        modifiedBy: normalizeModifiedBy(row[2 + o] ?? "Agent"),
      });
    }
    // Bullet list fallback
    if (assumptions.length === 0) {
      let counter = 0;
      for (const line of subLines) {
        const m = line.trim().match(/^[-*]\s+(.+)$/);
        if (m) {
          counter++;
          assumptions.push({
            id: `${prefix}${String(counter).padStart(3, "0")}`,
            assumption: m[1],
            confidence: "Medium" as AssumptionConfidence,
            modifiedBy: "Agent",
          });
        }
      }
    }
    return assumptions;
  }

  return {
    estimation: parseAssumptionTable(subs.get("Estimation Assumptions") || [], "EA-"),
    delivery: parseAssumptionTable(subs.get("Delivery Assumptions") || [], "DA-"),
    technical: parseAssumptionTable(subs.get("Technical Assumptions") || [], "TA-"),
    general: parseAssumptionTable(subs.get("General Assumptions") || [], "GA-"),
    modifiedBy,
  };
}

function parseDependencies(lines: string[]): SPDependency[] {
  const deps: SPDependency[] = [];
  for (const row of parseTableRows(lines)) {
    if (row.length < 7) continue;
    deps.push({
      id: row[0],
      dependency: row[1],
      type: row[2] as DependencyType,
      owner: row[3],
      dueDate: row[4],
      status: row[5] as DependencyStatus,
      modifiedBy: normalizeModifiedBy(row[6]),
    });
  }
  return deps;
}

function parseRiskRegister(lines: string[]): RiskEntry[] {
  const risks: RiskEntry[] = [];
  for (const row of parseTableRows(lines)) {
    if (row.length >= 10) {
      // New format: id, description, category, P, I, score, mitigation, owner, status, modifiedBy
      risks.push({
        id: row[0],
        description: row[1],
        category: row[2] as RiskCategory,
        probability: parseNum(row[3]),
        impact: parseNum(row[4]),
        score: parseNum(row[5]),
        mitigation: row[6],
        owner: row[7],
        status: row[8] as RiskStatus,
        modifiedBy: normalizeModifiedBy(row[9]),
      });
    } else if (row.length >= 7) {
      // Old format: id, description, P, I, score, mitigation, owner
      risks.push({
        id: row[0],
        description: row[1],
        category: "Technical" as RiskCategory,
        probability: parseNum(row[2]),
        impact: parseNum(row[3]),
        score: parseNum(row[4]),
        mitigation: row[5],
        owner: row[6],
        status: "Active" as RiskStatus,
        modifiedBy: "Agent",
      });
    }
  }
  return risks;
}

function parseRACIMatrix(lines: string[]): RACIActivity[] {
  const activities: RACIActivity[] = [];
  const subs = splitSubsections(lines);

  for (const [phaseName, subLines] of subs.entries()) {
    if (phaseName === "__top__") continue;
    // Extract phase name: "Discovery Phase" → "Discovery"
    const phase = phaseName.replace(/\s+Phase$/, "");

    // Get role names from table header
    let roleNames: string[] = [];
    let headerFound = false;
    let hasModifiedByCol = true;

    for (const line of subLines) {
      const trimmed = line.trim();
      if (!trimmed.startsWith("|")) continue;
      const cells = splitRow(trimmed);
      if (isSeparatorRow(cells)) {
        headerFound = true;
        continue;
      }
      if (!headerFound) {
        // This is the header row — extract role names (skip Activity; skip Modified By only if present)
        const lastHeader = cells[cells.length - 1]?.toLowerCase() || "";
        hasModifiedByCol = lastHeader.includes("modified");
        roleNames = hasModifiedByCol ? cells.slice(1, cells.length - 1) : cells.slice(1);
        continue;
      }
      // Data row
      if (cells.length < 3) continue;
      const activity = cells[0];
      const assignments: Record<string, RACIValue> = {};
      for (let i = 0; i < roleNames.length; i++) {
        const val = (cells[i + 1] || "").trim();
        assignments[roleNames[i]] = (val === "R" || val === "A" || val === "C" || val === "I") ? val : "";
      }
      const modBy = hasModifiedByCol ? normalizeModifiedBy(cells[cells.length - 1] || "Agent") : "Agent" as ModifiedBy;
      activities.push({ phase, activity, assignments, modifiedBy: modBy });
    }
  }

  return activities;
}

function parseGovernance(lines: string[]): GovernanceModel {
  const modifiedBy = extractModifiedByComment(lines);
  const narrativeLines: string[] = [];

  for (const line of lines) {
    const trimmed = line.trim();
    if (trimmed.match(/<!--/)) continue;
    if (trimmed === "---") continue;
    if (!trimmed) continue;
    narrativeLines.push(trimmed);
  }

  return { narrative: narrativeLines.join("\n\n"), modifiedBy };
}

function parseAcceptanceCriteria(lines: string[]): AcceptanceCriteria {
  const modifiedBy = extractModifiedByComment(lines);
  const subs = splitSubsections(lines);

  // Functional Acceptance
  const functional: FunctionalAcceptance[] = [];
  {
    const funcLines = subs.get("Functional Acceptance") || [];
    const { header, rows } = parseTableRowsWithHeader(funcLines);
    const hasId = header[0]?.toLowerCase() === "id";
    const o = hasId ? 1 : 0;
    let counter = 0;
    for (const row of rows) {
      if (row.length < 4 + o) continue;
      counter++;
      functional.push({
        id: hasId ? row[0] : `FA-${String(counter).padStart(2, "0")}`,
        useCase: row[0 + o],
        testScenario: row[1 + o],
        threshold: row[2 + o],
        modifiedBy: normalizeModifiedBy(row[3 + o] ?? "Agent"),
      });
    }
    // Bullet list fallback
    if (functional.length === 0) {
      for (const line of funcLines) {
        const m = line.trim().match(/^[-*]\s+(.+)$/);
        if (m) {
          counter++;
          functional.push({
            id: `FA-${String(counter).padStart(2, "0")}`,
            useCase: m[1], testScenario: "", threshold: "",
            modifiedBy: "Agent",
          });
        }
      }
    }
  }

  // Performance Thresholds
  const performanceThresholds: PerformanceThreshold[] = [];
  {
    const perfLines = subs.get("Model Performance Thresholds") || [];
    const { header: perfHeader, rows: perfRows } = parseTableRowsWithHeader(perfLines);
    const perfHasId = perfHeader[0]?.toLowerCase() === "id";
    const po = perfHasId ? 1 : 0;
    for (const row of perfRows) {
      if (row.length < 2 + po) continue;
      performanceThresholds.push({
        metric: row[0 + po],
        target: row[1 + po],
        modifiedBy: normalizeModifiedBy(row[2 + po] ?? "Agent"),
      });
    }
    // Bullet list fallback
    if (performanceThresholds.length === 0) {
      for (const line of perfLines) {
        const m = line.trim().match(/^[-*]\s+(.+)$/);
        if (m) {
          performanceThresholds.push({ metric: m[1], target: "", modifiedBy: "Agent" });
        }
      }
    }
  }

  // NFR Validation
  const nfrValidation: NFRValidation[] = [];
  {
    const nfrLines = subs.get("NFR Validation") || [];
    const { header: nfrHeader, rows: nfrRows } = parseTableRowsWithHeader(nfrLines);
    const nfrHasId = nfrHeader[0]?.toLowerCase() === "id";
    const no = nfrHasId ? 1 : 0;
    for (const row of nfrRows) {
      if (row.length < 2 + no) continue;
      nfrValidation.push({
        metric: row[0 + no],
        target: row[1 + no],
        modifiedBy: normalizeModifiedBy(row[2 + no] ?? "Agent"),
      });
    }
    // Bullet list fallback
    if (nfrValidation.length === 0) {
      for (const line of nfrLines) {
        const m = line.trim().match(/^[-*]\s+(.+)$/);
        if (m) {
          nfrValidation.push({ metric: m[1], target: "", modifiedBy: "Agent" });
        }
      }
    }
  }

  // UAT Process — narrative paragraph
  let uatProcess = "";
  const uatLines = subs.get("UAT Process") || [];
  const uatNarrative: string[] = [];
  for (const line of uatLines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed === "---") continue;
    uatNarrative.push(trimmed);
  }
  uatProcess = uatNarrative.join("\n\n");

  // Go/No-Go Criteria
  const goNoGo: GoNoGoCriterion[] = [];
  {
    const goLines = subs.get("Go/No-Go Criteria") || [];
    const { header: goHeader, rows: goRows } = parseTableRowsWithHeader(goLines);
    const goHasId = goHeader[0]?.toLowerCase() === "id";
    const go = goHasId ? 1 : 0;
    let goCounter = 0;
    for (const row of goRows) {
      if (row.length < 3 + go) continue;
      goCounter++;
      goNoGo.push({
        id: goHasId ? row[0] : `GNG-${String(goCounter).padStart(2, "0")}`,
        criterion: row[0 + go],
        category: row[1 + go],
        modifiedBy: normalizeModifiedBy(row[2 + go] ?? "Agent"),
      });
    }
    // Bullet list fallback
    if (goNoGo.length === 0) {
      for (const line of goLines) {
        const m = line.trim().match(/^[-*]\s+(.+)$/);
        if (m) {
          goCounter++;
          goNoGo.push({
            id: `GNG-${String(goCounter).padStart(2, "0")}`,
            criterion: m[1], category: "General",
            modifiedBy: "Agent",
          });
        }
      }
    }
  }

  // Hypercare Exit Criteria
  const hypercareExit: HypercareCriterion[] = [];
  {
    const hcLines = subs.get("Hypercare Exit Criteria") || [];
    const { header: hcHeader, rows: hcRows } = parseTableRowsWithHeader(hcLines);
    const hcHasId = hcHeader[0]?.toLowerCase() === "id";
    const ho = hcHasId ? 1 : 0;
    let hcCounter = 0;
    for (const row of hcRows) {
      if (row.length < 2 + ho) continue;
      hcCounter++;
      hypercareExit.push({
        id: hcHasId ? row[0] : `HE-${String(hcCounter).padStart(2, "0")}`,
        criterion: row[0 + ho],
        modifiedBy: normalizeModifiedBy(row[1 + ho] ?? "Agent"),
      });
    }
    // Bullet list fallback
    if (hypercareExit.length === 0) {
      for (const line of hcLines) {
        const m = line.trim().match(/^[-*]\s+(.+)$/);
        if (m) {
          hcCounter++;
          hypercareExit.push({
            id: `HE-${String(hcCounter).padStart(2, "0")}`,
            criterion: m[1],
            modifiedBy: "Agent",
          });
        }
      }
    }
  }

  return { functional, performanceThresholds, nfrValidation, uatProcess, goNoGo, hypercareExit, modifiedBy };
}

function parseEUAIAct(lines: string[]): EUAIActEntry[] {
  const entries: EUAIActEntry[] = [];
  for (const row of parseTableRows(lines)) {
    if (row.length < 4) continue;
    entries.push({
      spSection: row[0],
      touchpoint: row[1],
      status: row[2] as EUAIActEntry["status"],
      modifiedBy: normalizeModifiedBy(row[3]),
    });
  }
  return entries;
}

/* ── default empty structure ──────────────────────────────────── */

function defaultSolutionPlan(): SolutionPlanData {
  return {
    metadata: { client: "", opportunity: "", version: "", date: "", authors: "" },
    sections: [],
    executiveSummary: {
      narrative: "",
      keyMetrics: { duration: "", totalEffort: "", costRange: "", teamSize: "" },
      modifiedBy: "Agent",
    },
    scopeStatement: { inScope: [], outOfScope: [], tbc: [], modifiedBy: "Agent" },
    architectureRef: { number: 3, title: "Solution Architecture Overview", summary: "", referencePhase: 4, referenceLabel: "" },
    deliveryApproach: { narrative: "", modifiedBy: "Agent" },
    wbsRef: { number: 5, title: "Work Breakdown Structure", summary: "", referencePhase: 5, referenceLabel: "" },
    estimationRef: { number: 6, title: "Estimation Summary", summary: "", referencePhase: 5, referenceLabel: "" },
    staffingRef: { number: 7, title: "Staffing Plan", summary: "", referencePhase: 6, referenceLabel: "" },
    timelineMilestones: { milestones: [], criticalPath: "", modifiedBy: "Agent" },
    assumptions: { estimation: [], delivery: [], technical: [], general: [], modifiedBy: "Agent" },
    dependencies: [],
    riskRegister: [],
    raciMatrix: [],
    governanceModel: { narrative: "", modifiedBy: "Agent" },
    acceptanceCriteria: {
      functional: [], performanceThresholds: [], nfrValidation: [],
      uatProcess: "", goNoGo: [], hypercareExit: [], modifiedBy: "Agent",
    },
    euAIAct: [],
  };
}

/* ── main export ──────────────────────────────────────────────── */

export function parseSolutionPlan(raw: string): SolutionPlanData {
  if (!raw || raw.trim().length < 50) return defaultSolutionPlan();

  const allLines = raw.split("\n");
  const sectionMap = splitOnSections(allLines);

  // Metadata from preamble (lines before first ## Section)
  const preambleLines = sectionMap.get("__preamble__") || [];
  const metadata = parseMetadata(preambleLines);

  // Section catalog
  const sections = parseSectionCatalog(allLines);

  // Find section lines by matching key in sectionMap
  function findSection(keyword: string): string[] {
    for (const [key, lines] of sectionMap.entries()) {
      if (key.includes(keyword)) return lines;
    }
    return [];
  }

  const executiveSummary = parseExecutiveSummary(findSection("Executive Summary"));
  const scopeStatement = parseScopeStatement(findSection("Scope Statement"));
  const architectureRef = parseCrossPhaseRef(findSection("Solution Architecture"), 3);
  const deliveryApproach = parseDeliveryApproach(findSection("Delivery Approach"));
  const wbsRef = parseCrossPhaseRef(findSection("Work Breakdown Structure"), 5);
  const estimationRef = parseCrossPhaseRef(findSection("Estimation Summary"), 6);
  const staffingRef = parseCrossPhaseRef(findSection("Staffing Plan"), 7);
  const timelineMilestones = parseTimelineMilestones(findSection("Timeline"));
  const assumptions = parseAssumptions(findSection("Assumptions"));
  const dependencies = parseDependencies(findSection("Dependencies"));
  const riskRegister = parseRiskRegister(findSection("Risk Register"));
  const raciMatrix = parseRACIMatrix(findSection("RACI Matrix"));
  const governanceModel = parseGovernance(findSection("Governance Model"));
  const acceptanceCriteria = parseAcceptanceCriteria(findSection("Acceptance Criteria"));
  const euAIAct = parseEUAIAct(findSection("EU AI Act"));

  return {
    metadata,
    sections,
    executiveSummary,
    scopeStatement,
    architectureRef,
    deliveryApproach,
    wbsRef,
    estimationRef,
    staffingRef,
    timelineMilestones,
    assumptions,
    dependencies,
    riskRegister,
    raciMatrix,
    governanceModel,
    acceptanceCriteria,
    euAIAct,
  };
}
