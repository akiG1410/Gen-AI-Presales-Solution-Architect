import type { ParsedAssumption } from "@/lib/parsers/assumptions-log";

/**
 * Updates a single assumption row in the markdown table.
 */
export function updateAssumptionInMarkdown(
  content: string,
  updated: ParsedAssumption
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

    if (cells[0] !== updated.id) {
      result.push(line);
      continue;
    }

    // Rebuild 7-column row
    result.push(
      `| ${updated.id} | ${updated.phase} | ${updated.text} | ${updated.confidence} | ${updated.impact} | ${updated.source} | ${updated.status} |`
    );

    // Add SA-modified marker
    const today = new Date().toISOString().slice(0, 10);
    if (i + 1 < lines.length && lines[i + 1].match(/^<!-- SA-modified:/)) {
      i++; // skip old marker
    }
    result.push(`<!-- SA-modified: ${today} -->`);
  }

  return result.join("\n");
}

/**
 * Adds a new assumption row at the end of the table.
 */
export function addAssumptionToMarkdown(
  content: string,
  assumption: ParsedAssumption
): string {
  const lines = content.split("\n");
  const result: string[] = [];

  // Find the last table row and insert after it
  let lastTableRowIndex = -1;
  for (let i = 0; i < lines.length; i++) {
    if (lines[i].startsWith("|")) {
      lastTableRowIndex = i;
    }
  }

  for (let i = 0; i < lines.length; i++) {
    result.push(lines[i]);
    if (i === lastTableRowIndex) {
      result.push(
        `| ${assumption.id} | ${assumption.phase} | ${assumption.text} | ${assumption.confidence} | ${assumption.impact} | ${assumption.source} | ${assumption.status} |`
      );
      const today = new Date().toISOString().slice(0, 10);
      result.push(`<!-- SA-added: ${today} -->`);
    }
  }

  return result.join("\n");
}

/**
 * Removes an assumption row from the markdown table.
 */
export function removeAssumptionFromMarkdown(
  content: string,
  id: string
): string {
  const lines = content.split("\n");
  const result: string[] = [];

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (!line.startsWith("|")) {
      // Skip SA-modified markers that follow deleted rows
      result.push(line);
      continue;
    }

    const cells = line
      .split("|")
      .map((c) => c.trim())
      .filter((c) => c.length > 0);

    if (cells[0] === id) {
      // Skip this row and any following SA-modified marker
      if (i + 1 < lines.length && lines[i + 1].match(/^<!-- SA-/)) {
        i++;
      }
      continue;
    }

    result.push(line);
  }

  return result.join("\n");
}
