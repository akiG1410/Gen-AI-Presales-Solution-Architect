import type {
  StaffingData,
  StaffingMetadata,
  StaffingRole,
  OffshoreDistribution,
  RampUpEntry,
  ClientResource,
  NamedPosition,
  RateCardEntry,
  CostLineItem,
  CostSummary,
  LocationType,
  NamedStatus,
  ModifiedBy,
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

function parseNum(s: string): number {
  const n = parseFloat(s);
  return isNaN(n) ? 0 : n;
}

function normalizeModifiedBy(raw: string): ModifiedBy {
  const trimmed = raw.trim();
  if (trimmed === "SA") return "SA";
  return "Agent";
}

function detectHeaderFormat(sectionLines: string[]): { hasIdCol: boolean; hasModifiedByCol: boolean } {
  for (const line of sectionLines) {
    const trimmed = line.trim();
    if (!trimmed.startsWith("|")) continue;
    const cells = splitRow(trimmed);
    if (isSeparatorRow(cells)) break;
    return {
      hasIdCol: cells[0]?.toLowerCase() === "id",
      hasModifiedByCol: cells[cells.length - 1]?.toLowerCase().includes("modified"),
    };
  }
  return { hasIdCol: false, hasModifiedByCol: false };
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

function parseMetadata(lines: string[]): StaffingMetadata {
  const metadata: StaffingMetadata = {
    engagement: "",
    date: "",
    sa: "",
    status: "",
    projectSize: "",
    totalFte: 0,
    peakTeamSize: 0,
    duration: "",
  };

  for (const line of lines) {
    const field = parseBoldField(line.trim());
    if (!field) continue;
    switch (field.key) {
      case "Engagement":
        metadata.engagement = field.value;
        break;
      case "Date":
        metadata.date = field.value;
        break;
      case "SA":
        metadata.sa = field.value;
        break;
      case "Status":
        metadata.status = field.value;
        break;
      case "Project Size":
        metadata.projectSize = field.value;
        break;
      case "Total FTE":
        metadata.totalFte = parseNum(field.value);
        break;
      case "Peak Team Size":
        metadata.peakTeamSize = parseNum(field.value);
        break;
      case "Duration":
        metadata.duration = field.value;
        break;
    }
  }

  return metadata;
}

function parseTeamComposition(sectionLines: string[]): {
  roles: StaffingRole[];
  totalRow: { smallBenchmark: string; mediumBenchmark: string; largeBenchmark: string; thisDeal: number };
} {
  const roles: StaffingRole[] = [];
  let totalRow = { smallBenchmark: "", mediumBenchmark: "", largeBenchmark: "", thisDeal: 0 };

  const { hasIdCol, hasModifiedByCol } = detectHeaderFormat(sectionLines);
  const o = hasIdCol ? 1 : 0;
  let headerPassed = false;
  let counter = 0;

  for (const line of sectionLines) {
    const trimmed = line.trim();
    if (!trimmed.startsWith("|")) continue;

    const cells = splitRow(trimmed);
    if (isSeparatorRow(cells)) {
      headerPassed = true;
      continue;
    }
    if (!headerPassed) continue;

    // Check if this is the total row
    if (cells[o]?.includes("**Total**")) {
      totalRow = {
        smallBenchmark: cells[1 + o]?.replace(/\*\*/g, "") || "",
        mediumBenchmark: cells[2 + o]?.replace(/\*\*/g, "") || "",
        largeBenchmark: cells[3 + o]?.replace(/\*\*/g, "") || "",
        thisDeal: parseNum(cells[4 + o]?.replace(/\*\*/g, "") || "0"),
      };
      continue;
    }

    if (!cells[o]) continue;

    counter++;
    roles.push({
      id: hasIdCol ? cells[0] : `STAFF-${String(counter).padStart(2, "0")}`,
      role: cells[0 + o] || "",
      smallBenchmark: cells[1 + o] || "",
      mediumBenchmark: cells[2 + o] || "",
      largeBenchmark: cells[3 + o] || "",
      thisDeal: parseNum(cells[4 + o] || "0"),
      location: (cells[5 + o] || "Offshore") as LocationType,
      named: (cells[6 + o] || "TBD") as NamedStatus,
      modifiedBy: hasModifiedByCol
        ? normalizeModifiedBy(cells[7 + o] ?? "Agent")
        : ("Agent" as ModifiedBy),
    });
  }

  return { roles, totalRow };
}

function parseOffshoreDistribution(sectionLines: string[]): {
  distribution: OffshoreDistribution[];
  mustOnshoreRoles: string[];
  typicallyOffshoreRoles: string[];
} {
  const distribution: OffshoreDistribution[] = [];
  let mustOnshoreRoles: string[] = [];
  let typicallyOffshoreRoles: string[] = [];

  const { hasIdCol, hasModifiedByCol } = detectHeaderFormat(sectionLines);
  const o = hasIdCol ? 1 : 0;
  let headerPassed = false;
  let counter = 0;

  for (const line of sectionLines) {
    const trimmed = line.trim();

    // Parse must-onshore and typically-offshore lines
    if (trimmed.startsWith("**Must-Onshore Roles**:")) {
      const value = trimmed.replace("**Must-Onshore Roles**:", "").trim();
      mustOnshoreRoles = value.split(",").map((s) => s.trim()).filter(Boolean);
      continue;
    }
    if (trimmed.startsWith("**Typically Offshore Roles**:")) {
      const value = trimmed.replace("**Typically Offshore Roles**:", "").trim();
      typicallyOffshoreRoles = value.split(",").map((s) => s.trim()).filter(Boolean);
      continue;
    }

    if (!trimmed.startsWith("|")) continue;

    const cells = splitRow(trimmed);
    if (isSeparatorRow(cells)) {
      headerPassed = true;
      continue;
    }
    if (!headerPassed) continue;
    if (!cells[o]) continue;

    counter++;
    distribution.push({
      id: hasIdCol ? cells[0] : `OFF-${String(counter).padStart(2, "0")}`,
      phase: cells[0 + o] || "",
      onshorePercent: parseNum(cells[1 + o] || "0"),
      offshorePercent: parseNum(cells[2 + o] || "0"),
      rationale: cells[3 + o] || "",
      modifiedBy: hasModifiedByCol
        ? normalizeModifiedBy(cells[4 + o] ?? "Agent")
        : ("Agent" as ModifiedBy),
    });
  }

  return { distribution, mustOnshoreRoles, typicallyOffshoreRoles };
}

function parseRampUp(sectionLines: string[]): RampUpEntry[] {
  const entries: RampUpEntry[] = [];
  const { hasIdCol, hasModifiedByCol } = detectHeaderFormat(sectionLines);
  const o = hasIdCol ? 1 : 0;
  let headerPassed = false;
  let counter = 0;

  for (const line of sectionLines) {
    const trimmed = line.trim();
    if (!trimmed.startsWith("|")) continue;

    const cells = splitRow(trimmed);
    if (isSeparatorRow(cells)) {
      headerPassed = true;
      continue;
    }
    if (!headerPassed) continue;
    if (!cells[o]) continue;

    counter++;
    entries.push({
      id: hasIdCol ? cells[0] : `RAMP-${String(counter).padStart(2, "0")}`,
      phase: cells[0 + o] || "",
      capacityPercent: parseNum(cells[1 + o] || "0"),
      teamSize: parseNum(cells[2 + o] || "0"),
      durationWeeks: cells[3 + o] || "",
      keyRoles: cells[4 + o] || "",
      modifiedBy: hasModifiedByCol
        ? normalizeModifiedBy(cells[5 + o] ?? "Agent")
        : ("Agent" as ModifiedBy),
    });
  }

  return entries;
}

function parseClientResources(sectionLines: string[]): ClientResource[] {
  const resources: ClientResource[] = [];
  let headerPassed = false;

  for (const line of sectionLines) {
    const trimmed = line.trim();
    if (!trimmed.startsWith("|")) continue;

    const cells = splitRow(trimmed);
    if (isSeparatorRow(cells)) {
      headerPassed = true;
      continue;
    }
    if (!headerPassed) continue;
    if (!cells[0]) continue;

    resources.push({
      role: cells[0],
      commitment: cells[1] || "",
      purpose: cells[2] || "",
    });
  }

  return resources;
}

function parseNamedPositions(sectionLines: string[]): NamedPosition[] {
  const positions: NamedPosition[] = [];
  const { hasIdCol, hasModifiedByCol } = detectHeaderFormat(sectionLines);
  const o = hasIdCol ? 1 : 0;
  let headerPassed = false;
  let counter = 0;

  for (const line of sectionLines) {
    const trimmed = line.trim();
    if (!trimmed.startsWith("|")) continue;

    const cells = splitRow(trimmed);
    if (isSeparatorRow(cells)) {
      headerPassed = true;
      continue;
    }
    if (!headerPassed) continue;
    if (!cells[o]) continue;

    counter++;
    positions.push({
      id: hasIdCol ? cells[0] : `NP-${String(counter).padStart(2, "0")}`,
      position: cells[0 + o] || "",
      status: (cells[1 + o] || "TBD") as NamedStatus,
      name: cells[2 + o] || "",
      notes: cells[3 + o] || "",
      modifiedBy: hasModifiedByCol
        ? normalizeModifiedBy(cells[4 + o] ?? "Agent")
        : ("Agent" as ModifiedBy),
    });
  }

  return positions;
}

function parseRateCard(sectionLines: string[]): { rateCard: RateCardEntry[]; blendedMethodology: string } {
  const rateCard: RateCardEntry[] = [];
  let blendedMethodology = "";
  const { hasIdCol, hasModifiedByCol } = detectHeaderFormat(sectionLines);
  const o = hasIdCol ? 1 : 0;
  let headerPassed = false;
  let counter = 0;

  for (const line of sectionLines) {
    const trimmed = line.trim();

    const field = parseBoldField(trimmed);
    if (field && field.key === "Blended Rate Methodology") {
      blendedMethodology = field.value;
      continue;
    }

    if (!trimmed.startsWith("|")) continue;

    const cells = splitRow(trimmed);
    if (isSeparatorRow(cells)) {
      headerPassed = true;
      continue;
    }
    if (!headerPassed) continue;
    if (!cells[o]) continue;

    counter++;
    rateCard.push({
      id: hasIdCol ? cells[0] : `RC-${String(counter).padStart(2, "0")}`,
      role: cells[0 + o] || "",
      onshoreRate: parseNum(cells[1 + o] || "0"),
      offshoreRate: parseNum(cells[2 + o] || "0"),
      blendedRate: parseNum(cells[3 + o] || "0"),
      modifiedBy: hasModifiedByCol
        ? normalizeModifiedBy(cells[4 + o] ?? "Agent")
        : ("Agent" as ModifiedBy),
    });
  }

  return { rateCard, blendedMethodology };
}

function parseCostSummary(sectionLines: string[]): CostSummary {
  let totalLaborCost = 0;
  let totalPersonDays = 0;
  let blendedRateAvg = 0;
  let duration = "";
  let marginPercent = 0;
  let totalDealValue = 0;
  let costNotes = "";
  const lineItems: CostLineItem[] = [];
  const { hasIdCol, hasModifiedByCol } = detectHeaderFormat(sectionLines);
  const o = hasIdCol ? 1 : 0;
  let headerPassed = false;
  let counter = 0;

  for (const line of sectionLines) {
    const trimmed = line.trim();

    const field = parseBoldField(trimmed);
    if (field) {
      switch (field.key) {
        case "Total Labor Cost":
          totalLaborCost = parseNum(field.value.replace(/[$,]/g, ""));
          break;
        case "Total Person-Days":
          totalPersonDays = parseNum(field.value.replace(/,/g, ""));
          break;
        case "Blended Rate (Avg)":
          blendedRateAvg = parseNum(field.value.replace(/[$,/day]/g, ""));
          break;
        case "Duration":
          duration = field.value;
          break;
        case "Margin":
          marginPercent = parseNum(field.value.replace(/%/g, ""));
          break;
        case "Total Deal Value":
          totalDealValue = parseNum(field.value.replace(/[$,]/g, ""));
          break;
        case "Cost Notes":
          costNotes = field.value;
          break;
      }
      continue;
    }

    if (!trimmed.startsWith("|")) continue;

    const cells = splitRow(trimmed);
    if (isSeparatorRow(cells)) {
      headerPassed = true;
      continue;
    }
    if (!headerPassed) continue;
    // Skip total row and empty rows
    if (!cells[o] || cells[o]?.includes("**Total**")) continue;

    counter++;
    lineItems.push({
      id: hasIdCol ? cells[0] : `COST-${String(counter).padStart(2, "0")}`,
      role: cells[0 + o] || "",
      fte: parseNum(cells[1 + o] || "0"),
      durationDays: parseNum(cells[2 + o] || "0"),
      blendedRate: parseNum((cells[3 + o] || "0").replace(/[$,]/g, "")),
      roleCost: parseNum((cells[4 + o] || "0").replace(/[$,]/g, "")),
      modifiedBy: hasModifiedByCol
        ? normalizeModifiedBy(cells[5 + o] ?? "Agent")
        : ("Agent" as ModifiedBy),
    });
  }

  return {
    totalLaborCost,
    totalPersonDays,
    blendedRateAvg,
    duration,
    marginPercent,
    totalDealValue,
    lineItems,
    costNotes,
  };
}

export function parseStaffing(content: string): StaffingData {
  const lines = content.split("\n");

  // Extract metadata from lines before the first ## section
  const metadataLines: string[] = [];
  for (const line of lines) {
    if (line.trim().startsWith("## ")) break;
    metadataLines.push(line);
  }
  const metadata = parseMetadata(metadataLines);

  // Split into sections
  const sections = splitSections(lines);

  // Team Composition
  const teamSection = sections.get("Team Composition") || [];
  const { roles, totalRow } = parseTeamComposition(teamSection);

  // Onshore / Offshore Distribution
  const distSection = sections.get("Onshore / Offshore Distribution") || [];
  const { distribution, mustOnshoreRoles, typicallyOffshoreRoles } = parseOffshoreDistribution(distSection);

  // Ramp-Up Schedule
  const rampSection = sections.get("Ramp-Up Schedule") || [];
  const rampUp = parseRampUp(rampSection);

  // Client-Side Resources
  const clientSection = sections.get("Client-Side Resources") || [];
  const clientResources = parseClientResources(clientSection);

  // Named Positions
  const namedSection = sections.get("Named Positions") || [];
  const namedPositions = parseNamedPositions(namedSection);

  // Rate Card (Block 6B — backward compatible)
  const rateCardSection = sections.get("Rate Card") || [];
  const { rateCard } = parseRateCard(rateCardSection);

  // Cost Summary (Block 6B — backward compatible)
  const costSection = sections.get("Cost Summary") || [];
  const costSummary = costSection.length > 0 ? parseCostSummary(costSection) : null;

  return {
    metadata,
    roles,
    totalRow,
    offshoreDistribution: distribution,
    mustOnshoreRoles,
    typicallyOffshoreRoles,
    rampUp,
    clientResources,
    namedPositions,
    rateCard,
    costSummary,
  };
}
