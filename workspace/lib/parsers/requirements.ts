import type { Requirement, Priority, Compliance, Risk, Category } from "@/lib/data";

/**
 * Parses a `02-requirements.md` file into a Requirement array.
 * Handles two agent output formats:
 *   Format A — grouped markdown tables (| ID | Requirement Text | Priority | Compliance Status | Risk |)
 *   Format B — individual block records (**REQ-XXX** with - **Field**: value bullets)
 */
export function parseRequirements(content: string): Requirement[] {
  if (!content.trim()) return [];

  // Detect Format B: block records with **Source**: bullets
  if (/\*\*REQ-\d+\*\*/.test(content) && /- \*\*Source\*\*:/.test(content)) {
    return parseBlockFormat(content);
  }
  // Default: Format A table layout
  return parseTableFormat(content);
}

// ---------------------------------------------------------------------------
// Format A — grouped markdown tables
// ---------------------------------------------------------------------------

function parseTableFormat(content: string): Requirement[] {
  const requirements: Requirement[] = [];
  const lines = content.split("\n");
  let currentCategory: Category = "Functional";
  let columnMap: Map<string, number> | null = null;
  let maxReqNum = 0;

  // Pre-scan for max existing REQ-N to avoid ID collisions
  for (const l of lines) {
    const m = l.match(/\|\s*REQ-(\d+)\s*\|/);
    if (m) maxReqNum = Math.max(maxReqNum, parseInt(m[1], 10));
  }

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];

    // Update current category from section headings
    const headingMatch = line.match(/^#{2,3}\s+(.+)/);
    if (headingMatch) {
      currentCategory = normalizeCategory(headingMatch[1]);
    }

    if (!line.startsWith("|")) continue;
    const cells = line
      .split("|")
      .map((c) => c.trim())
      .filter((c) => c.length > 0);

    if (cells.length < 3) continue;

    // Skip separator rows (all dashes/colons)
    if (cells.every((c) => /^[-:]+$/.test(c))) continue;

    const reqIdMatch = cells[0].match(/^REQ-(\d+)$/);

    // Detect header row — non-REQ first cell with header-like content
    if (!reqIdMatch) {
      const looksLikeHeader = cells.some((c) =>
        /^(id|requirement|priority|compliance|risk|source|mapping)/i.test(c.trim())
      );
      if (looksLikeHeader || !columnMap) {
        columnMap = new Map<string, number>();
        cells.forEach((cell, idx) => {
          columnMap!.set(cell.toLowerCase().trim(), idx);
        });
        continue;
      }
      // Data row without REQ-* ID — generate fallback
      if (columnMap) {
        maxReqNum++;
        cells[0] = `REQ-${String(maxReqNum).padStart(3, "0")}`;
      } else {
        continue;
      }
    } else {
      maxReqNum = Math.max(maxReqNum, parseInt(reqIdMatch[1], 10));
    }

    // Peek ahead for SA-modified comment marker
    const nextLine = i + 1 < lines.length ? lines[i + 1] : "";
    const saModified = /^<!-- SA-modified:/.test(nextLine);

    // Column lookup: prefer header-mapped name, fall back to positional index
    const col = (name: string, fallbackIdx: number): string => {
      if (columnMap) {
        const idx = columnMap.get(name.toLowerCase());
        if (idx !== undefined && idx < cells.length) return cells[idx];
      }
      return fallbackIdx < cells.length ? cells[fallbackIdx] : "";
    };

    const id = cells[0];
    const reqText = col("requirement text", 1);
    const reqType = col("requirement type", -1);

    requirements.push({
      id,
      title: reqText,
      description: reqText,
      category: reqType ? normalizeCategory(reqType) : currentCategory,
      priority: normalizePriority(col("priority", 2)),
      compliance: normalizeCompliance(col("compliance status", 3)),
      risk: normalizeRisk(col("risk flag", 4) || col("risk", 4)),
      mapping: col("solution mapping", -1),
      source: col("source", -1),
      modifiedBy: saModified ? "SA" : (col("modified by", -1) === "SA" ? "SA" : "Agent"),
      evalWeight: col("evaluation weight", -1) || undefined,
      responseOwner: col("response owner", -1) || undefined,
      competitiveAngle: col("competitive angle", -1) || undefined,
      dependencies: col("dependencies", -1) || undefined,
      notes: col("notes", -1) || undefined,
    });
  }

  return requirements;
}

// ---------------------------------------------------------------------------
// Format B — individual block records
// ---------------------------------------------------------------------------

function parseBlockFormat(content: string): Requirement[] {
  const requirements: Requirement[] = [];

  // Split on **REQ-XXX** lines (start of a new block)
  const parts = content.split(/\n(?=\*\*REQ-\d+\*\*)/);

  for (const part of parts) {
    const idMatch = part.match(/^\*\*([A-Z]+-\d+)\*\*/);
    if (!idMatch) continue;

    const id = idMatch[1];
    const rawText = extractBullet(part, "Requirement Text").replace(/^["']|["']$/g, "");

    const modifiedByRaw = extractBullet(part, "Modified By");
    requirements.push({
      id,
      title: rawText,
      description: rawText,
      category: normalizeCategory(extractBullet(part, "Requirement Type") || extractBullet(part, "Type")),
      priority: normalizePriority(extractBullet(part, "Priority")),
      compliance: normalizeCompliance(extractBullet(part, "Compliance Status")),
      risk: normalizeRisk(extractBullet(part, "Risk Flag")),
      mapping: extractBullet(part, "Solution Mapping"),
      source: extractBullet(part, "Source"),
      modifiedBy: modifiedByRaw === "SA" ? "SA" : "Agent",
      evalWeight: extractBullet(part, "Evaluation Weight") || undefined,
      responseOwner: extractBullet(part, "Response Owner") || undefined,
      competitiveAngle: extractBullet(part, "Competitive Angle") || undefined,
      dependencies: extractBullet(part, "Dependencies") || undefined,
      notes: extractBullet(part, "Notes") || undefined,
    });
  }

  return requirements;
}

function extractBullet(block: string, field: string): string {
  const regex = new RegExp(`- \\*\\*${escapeRegex(field)}\\*\\*:\\s*(.+)`, "i");
  return block.match(regex)?.[1]?.trim() ?? "";
}

// ---------------------------------------------------------------------------
// Normalizers
// ---------------------------------------------------------------------------

export function normalizePriority(raw: string): Priority {
  const s = raw.trim();
  if (s.startsWith("Must-Have")) return "Must-Have";
  if (s.startsWith("Should-Have")) return "Should-Have";
  if (s.startsWith("Could-Have")) return "Could-Have";
  if (s.startsWith("Won't-Have") || s.startsWith("Wont-Have")) return "Won't-Have";
  return "Should-Have";
}

export function normalizeCompliance(raw: string): Compliance {
  const s = raw.trim().toLowerCase();
  if (s === "full" || s === "compliant") return "Full";
  if (s === "partial") return "Partial";
  if (s === "non-compliant" || s === "gap") return "Gap";
  if (s === "at risk") return "At Risk";
  if (s === "n/a" || s === "na") return "N/A";
  return "N/A";
}

export function normalizeRisk(raw: string): Risk {
  const s = raw.trim().toLowerCase();
  if (s === "high" || s === "red") return "High";
  if (s === "medium" || s === "yellow") return "Medium";
  if (s === "low" || s === "green") return "Low";
  return "Low";
}

export function normalizeCategory(raw: string): Category {
  const s = raw.toLowerCase().trim();
  // New 10-category taxonomy — check most specific first
  if (s.includes("technical") || (s.includes("architecture") && !s.includes("security"))) return "Technical/Architecture";
  if (s.includes("ai model") || s === "ai" || s.includes("model requirements")) return "AI Model";
  if (s.includes("compliance") || s.includes("regulatory")) return "Compliance/Regulatory";
  if (s.includes("operational") || s.includes("mlops")) return "Operational/MLOps";
  if (s.includes("vendor") || s.includes("commercial") || s.includes("licensing")) return "Vendor/Commercial";
  // Original 5 categories
  if (s.includes("functional") && !s.includes("non")) return "Functional";
  if (s.includes("non-functional") || s.includes("non functional") || s.includes("nonfunctional")) return "Non-Functional";
  if (s.includes("integration")) return "Integration";
  if (s.includes("security") || s.includes("privacy") || s.includes("governance")) return "Security";
  if (s.includes("data")) return "Data";
  return "Non-Functional";
}

function escapeRegex(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
