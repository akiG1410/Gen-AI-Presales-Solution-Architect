import type { Requirement } from "@/lib/data";

/**
 * Updates a single requirement record inside a markdown file string.
 * Returns the modified content string (does NOT write to disk — caller does that).
 *
 * Handles both output formats produced by the Requirements Analyst agent.
 */
export function updateRequirementInMarkdown(
  content: string,
  updated: Requirement
): string {
  if (isBlockFormat(content)) {
    return updateBlockFormat(content, updated);
  }
  return updateTableFormat(content, updated);
}

/**
 * Removes a requirement from the markdown content by ID.
 * Returns the modified content string.
 */
export function removeRequirementFromMarkdown(
  content: string,
  id: string
): string {
  if (isBlockFormat(content)) {
    return removeBlockFormat(content, id);
  }
  return removeTableFormat(content, id);
}

function isBlockFormat(content: string): boolean {
  return /\*\*REQ-\d+\*\*/.test(content) && /- \*\*Source\*\*:/.test(content);
}

// ---------------------------------------------------------------------------
// Format A — table row update
// ---------------------------------------------------------------------------

function updateTableFormat(content: string, req: Requirement): string {
  const lines = content.split("\n");
  const result: string[] = [];
  let headerCells: string[] | null = null;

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

    // Skip separator rows
    if (cells.every((c) => /^[-:]+$/.test(c))) {
      result.push(line);
      continue;
    }

    // Detect/update header row (non-REQ first cell)
    if (!cells[0].match(/^REQ-\d+/)) {
      headerCells = cells;
      result.push(line);
      continue;
    }

    if (cells[0] !== req.id) {
      result.push(line);
      continue;
    }

    // Rebuild row matching header columns
    const values = resolveRowValues(headerCells, cells, req);
    result.push("| " + values.join(" | ") + " |");
    // Add SA-modified comment marker
    const today = new Date().toISOString().slice(0, 10);
    // Skip existing SA-modified comment if present
    if (i + 1 < lines.length && lines[i + 1].match(/^<!-- SA-modified:/)) {
      i++; // skip old marker
    }
    result.push(`<!-- SA-modified: ${today} -->`);
  }
  return result.join("\n");
}

/** Map header column names to requirement field values */
function resolveRowValues(
  headerCells: string[] | null,
  originalCells: string[],
  req: Requirement
): string[] {
  if (!headerCells) {
    return [
      req.id, req.title, req.priority, req.compliance, riskToAgent(req.risk),
      req.mapping || "", req.source || "", req.modifiedBy,
      req.evalWeight || "", req.responseOwner || "",
      req.competitiveAngle || "", req.dependencies || "", req.notes || "",
    ];
  }

  return headerCells.map((header, idx) => {
    const h = header.toLowerCase().trim();
    if (h === "id") return req.id;
    if (h === "requirement text" || h === "title") return req.title;
    if (h === "priority") return req.priority;
    if (h === "compliance status" || h === "compliance") return req.compliance;
    if (h === "risk flag" || h === "risk") return riskToAgent(req.risk);
    if (h === "solution mapping" || h === "mapping") return req.mapping || "";
    if (h === "source") return req.source || "";
    if (h === "modified by") return req.modifiedBy;
    if (h === "evaluation weight" || h === "eval weight") return req.evalWeight || "";
    if (h === "response owner") return req.responseOwner || "";
    if (h === "competitive angle") return req.competitiveAngle || "";
    if (h === "dependencies") return req.dependencies || "";
    if (h === "notes") return req.notes || "";
    // Unknown column — preserve original value
    return idx < originalCells.length ? originalCells[idx] : "";
  });
}

function removeTableFormat(content: string, id: string): string {
  const lines = content.split("\n");
  const result: string[] = [];
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (line.startsWith("|")) {
      const cells = line
        .split("|")
        .map((c) => c.trim())
        .filter((c) => c.length > 0);
      if (cells[0] === id) {
        // Skip this row and any SA-modified comment following it
        if (i + 1 < lines.length && lines[i + 1].match(/^<!-- SA-modified:/)) {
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
// Format B — block record update
// ---------------------------------------------------------------------------

function updateBlockFormat(content: string, req: Requirement): string {
  // Find the block for this ID and replace individual bullet lines
  const blockRegex = new RegExp(
    `(\\*\\*${escapeRegex(req.id)}\\*\\*[\\s\\S]*?)(?=\\n\\*\\*REQ-|\\n---\\n|$)`,
    "m"
  );
  return content.replace(blockRegex, (block) => {
    let updated = block;
    updated = replaceBullet(updated, "Requirement Text", `"${req.title}"`);
    updated = replaceBullet(updated, "Priority", req.priority);
    updated = replaceBullet(updated, "Compliance Status", req.compliance);
    updated = replaceBullet(updated, "Risk Flag", riskToAgent(req.risk));
    if (req.mapping) {
      updated = replaceBullet(updated, "Solution Mapping", req.mapping);
    }
    return updated;
  });
}

function removeBlockFormat(content: string, id: string): string {
  const blockRegex = new RegExp(
    `\\n?\\*\\*${escapeRegex(id)}\\*\\*[\\s\\S]*?(?=\\n\\*\\*REQ-|\\n---\\n|$)`,
    "m"
  );
  return content.replace(blockRegex, "").trim() + "\n";
}

function replaceBullet(block: string, field: string, value: string): string {
  const regex = new RegExp(
    `(- \\*\\*${escapeRegex(field)}\\*\\*: )(.+)`,
    "m"
  );
  return block.replace(regex, `$1${value}`);
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/** Convert normalized Risk back to agent's Green/Yellow/Red label */
function riskToAgent(risk: string): string {
  if (risk === "High") return "Red";
  if (risk === "Medium") return "Yellow";
  return "Green";
}

function escapeRegex(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
