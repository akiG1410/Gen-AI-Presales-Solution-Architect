import type { WinTheme } from "@/lib/data";

/**
 * Updates a single win theme in the markdown content.
 * Matches by ID (WT-NNN → Theme N) with title as fallback.
 */
export function updateWinThemeInMarkdown(
  content: string,
  originalTitle: string,
  updated: WinTheme,
  originalId?: string
): string {
  // Extract theme number from ID (e.g., "WT-002" → 2)
  const idNum = originalId ? parseInt(originalId.replace(/^WT-0*/, ""), 10) : NaN;

  const lines = content.split("\n");
  const result: string[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];
    const headerMatch = line.match(/^###\s+Theme\s+(\d+):\s*(.+)$/);

    if (!headerMatch) {
      result.push(line);
      i++;
      continue;
    }

    const themeNum = parseInt(headerMatch[1], 10);
    const matchesById = !isNaN(idNum) && themeNum === idNum;
    const matchesByTitle = headerMatch[2].trim() === originalTitle;

    if (!matchesById && !matchesByTitle) {
      result.push(line);
      i++;
      continue;
    }

    // Found matching theme — replace header and R/D/S lines
    result.push(`### Theme ${themeNum}: ${updated.title}`);
    i++;

    // Skip old content lines until next heading or end of section
    while (i < lines.length) {
      const nextLine = lines[i];
      if (nextLine.match(/^###\s+/) || nextLine.match(/^##\s+/)) break;
      if (nextLine.match(/^<!-- SA-modified:/)) { i++; continue; }
      i++;
    }

    // Write new R/D/S lines
    if (updated.resonate) result.push(`**Resonate**: ${updated.resonate}`);
    if (updated.differentiate) result.push(`**Differentiate**: ${updated.differentiate}`);
    if (updated.substantiate) result.push(`**Substantiate**: ${updated.substantiate}`);

    // Linked requirements
    if (updated.linkedRequirements.length > 0) {
      result.push(`Linked: ${updated.linkedRequirements.join(", ")}`);
    }

    // SA-modified marker
    const today = new Date().toISOString().slice(0, 10);
    result.push(`<!-- SA-modified: ${today} -->`);
    result.push("");
  }

  return result.join("\n");
}

/**
 * Adds a new win theme to the markdown content.
 */
export function addWinThemeToMarkdown(
  content: string,
  theme: WinTheme,
  nextIndex: number
): string {
  const lines = content.split("\n");
  const result: string[] = [];

  // Find the ## Win Themes section and insert before the next ## section
  let insertIndex = -1;
  let inWinThemes = false;

  for (let i = 0; i < lines.length; i++) {
    if (lines[i].match(/^##\s+Win Themes\s*$/)) {
      inWinThemes = true;
    } else if (inWinThemes && lines[i].match(/^##\s+/)) {
      insertIndex = i;
      break;
    }
  }

  // If no next section found, append at end
  if (insertIndex === -1) insertIndex = lines.length;

  for (let i = 0; i < lines.length; i++) {
    if (i === insertIndex) {
      // Insert new theme before the next section
      result.push(`### Theme ${nextIndex}: ${theme.title}`);
      if (theme.resonate) result.push(`**Resonate**: ${theme.resonate}`);
      if (theme.differentiate) result.push(`**Differentiate**: ${theme.differentiate}`);
      if (theme.substantiate) result.push(`**Substantiate**: ${theme.substantiate}`);
      if (theme.linkedRequirements.length > 0) {
        result.push(`Linked: ${theme.linkedRequirements.join(", ")}`);
      }
      const today = new Date().toISOString().slice(0, 10);
      result.push(`<!-- SA-added: ${today} -->`);
      result.push("");
    }
    result.push(lines[i]);
  }

  // If inserting at end of file
  if (insertIndex === lines.length) {
    result.push(`### Theme ${nextIndex}: ${theme.title}`);
    if (theme.resonate) result.push(`**Resonate**: ${theme.resonate}`);
    if (theme.differentiate) result.push(`**Differentiate**: ${theme.differentiate}`);
    if (theme.substantiate) result.push(`**Substantiate**: ${theme.substantiate}`);
    if (theme.linkedRequirements.length > 0) {
      result.push(`Linked: ${theme.linkedRequirements.join(", ")}`);
    }
    const today = new Date().toISOString().slice(0, 10);
    result.push(`<!-- SA-added: ${today} -->`);
    result.push("");
  }

  return result.join("\n");
}

/**
 * Removes a win theme from markdown and renumbers subsequent themes.
 */
export function removeWinThemeFromMarkdown(
  content: string,
  themeTitle: string
): string {
  const lines = content.split("\n");
  const result: string[] = [];
  let i = 0;
  let renumberOffset = 0;

  while (i < lines.length) {
    const line = lines[i];
    const headerMatch = line.match(/^###\s+Theme\s+(\d+):\s*(.+)$/);

    if (!headerMatch) {
      result.push(line);
      i++;
      continue;
    }

    if (headerMatch[2].trim() === themeTitle) {
      // Skip entire theme block
      i++;
      while (i < lines.length) {
        if (lines[i].match(/^###\s+/) || lines[i].match(/^##\s+/)) break;
        i++;
      }
      renumberOffset = 1;
      continue;
    }

    // Renumber if needed
    if (renumberOffset > 0) {
      const oldNum = parseInt(headerMatch[1], 10);
      const newNum = oldNum - renumberOffset;
      result.push(`### Theme ${newNum}: ${headerMatch[2]}`);
    } else {
      result.push(line);
    }
    i++;
  }

  return result.join("\n");
}
