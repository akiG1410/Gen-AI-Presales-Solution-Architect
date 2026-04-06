export interface EngagementContext {
  // Header fields (bold key-value pairs at top of file)
  client: string;
  industry: string;
  opportunity: string;
  date: string;
  sa: string;
  // Section content (raw text extracted from ## headings)
  clientProfile: string;
  businessPain: string;
  useCases: string;
  technicalEnvironment: string;
  commercialTerms: string;
  complianceRequirements: string;
  constraints: string;
}

export function parseEngagementContext(content: string): EngagementContext {
  return {
    client: extractBoldField(content, "Client"),
    industry: extractBoldField(content, "Industry"),
    opportunity: extractBoldField(content, "Opportunity"),
    date: extractBoldField(content, "Date"),
    sa: extractBoldField(content, "SA"),
    clientProfile: extractSection(content, "Client Profile"),
    businessPain: extractSection(content, "Business Pain"),
    useCases: extractSection(content, "Use Cases"),
    technicalEnvironment: extractSection(content, "Technical Environment"),
    commercialTerms: extractSection(content, "Commercial Terms"),
    complianceRequirements: extractSection(content, "Compliance Requirements"),
    constraints: extractSection(content, "Constraints"),
  };
}

/** Parses `**Key**: value` lines from the document header */
function extractBoldField(content: string, key: string): string {
  const regex = new RegExp(`\\*\\*${escapeRegex(key)}\\*\\*:\\s*(.+)`, "i");
  return content.match(regex)?.[1]?.trim() ?? "";
}

/**
 * Extracts the content of a ## Section heading.
 * Handles optional parenthetical suffixes like "Business Pain (Quantified)".
 */
function extractSection(content: string, sectionName: string): string {
  const regex = new RegExp(
    `## ${escapeRegex(sectionName)}[^\\n]*\\n([\\s\\S]*?)(?=\\n## |$)`,
    "i"
  );
  const raw = content.match(regex)?.[1]?.trim() ?? "";
  // Strip placeholder text like "_(To be populated...)"
  return raw.replace(/^\(.*\)$/m, "").replace(/^_\(.*\)_$/m, "").trim();
}

function escapeRegex(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
