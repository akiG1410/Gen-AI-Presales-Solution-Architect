import type { WinTheme } from "@/lib/data";

export function parseWinThemes(content: string): WinTheme[] {
  // Find ## Win Themes section
  const winThemesMatch = content.match(/^##\s+Win Themes\s*$/m);
  if (!winThemesMatch || winThemesMatch.index === undefined) return [];

  const startIndex = winThemesMatch.index + winThemesMatch[0].length;

  // Find end: next ## heading or end of string
  const afterSection = content.slice(startIndex);
  const nextH2Match = afterSection.match(/^##\s+/m);
  const endIndex = nextH2Match?.index !== undefined
    ? startIndex + nextH2Match.index
    : content.length;

  const section = content.slice(startIndex, endIndex);

  // Split by ### Theme N: headers
  const parts = section.split(/^###\s+Theme\s+\d+:\s*/m);

  const themes: WinTheme[] = [];

  parts.slice(1).forEach((block, index) => {
    const lines = block.split("\n");
    const title = lines[0].trim();

    // Collect Resonate / Differentiate / Substantiate as separate fields
    const rds: Record<string, string> = {};
    const descParts: string[] = [];
    for (const line of lines.slice(1)) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith("---") || trimmed.startsWith("#")) break;
      const fieldMatch = trimmed.match(/^\*\*(Resonate|Differentiate|Substantiate)\*\*:\s*(.+)$/);
      if (fieldMatch) {
        const key = fieldMatch[1].toLowerCase();
        rds[key] = fieldMatch[2];
        descParts.push(`${fieldMatch[1]}: ${fieldMatch[2]}`);
      }
    }

    // Extract any REQ-XXX references embedded in the block
    const reqMatches = block.match(/REQ-\d+/g) ?? [];
    const linkedRequirements = [...new Set(reqMatches)];

    if (title) {
      themes.push({
        id: `WT-${String(index + 1).padStart(3, "0")}`,
        title,
        description: descParts.join(" — "),
        linkedRequirements,
        resonate: rds.resonate,
        differentiate: rds.differentiate,
        substantiate: rds.substantiate,
      });
    }
  });

  return themes;
}
