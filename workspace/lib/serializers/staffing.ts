import type { StaffingData } from "@/lib/data";

export function serializeStaffing(data: StaffingData): string {
  const lines: string[] = [];
  const m = data.metadata;

  // Title — extract company name from engagement (before " — ")
  const dashIdx = m.engagement.indexOf(" \u2014 ");
  const companyName = dashIdx >= 0 ? m.engagement.substring(0, dashIdx) : m.engagement;
  lines.push(`# Staffing Plan \u2014 ${companyName}`);
  lines.push("");

  // Metadata
  lines.push(`**Engagement**: ${m.engagement}`);
  lines.push(`**Date**: ${m.date}`);
  lines.push(`**SA**: ${m.sa}`);
  lines.push(`**Status**: ${m.status}`);
  lines.push(`**Project Size**: ${m.projectSize}`);
  lines.push(`**Total FTE**: ${m.totalFte}`);
  lines.push(`**Peak Team Size**: ${m.peakTeamSize}`);
  lines.push(`**Duration**: ${m.duration}`);
  lines.push("");
  lines.push("---");
  lines.push("");

  // Team Composition
  lines.push("## Team Composition");
  lines.push("");
  lines.push("| ID | Role | Small (1\u20132 UC) | Medium (3\u20135 UC) | Large (6+ UC) | This Deal | Location | Named | Modified By |");
  lines.push("|----|------|---------------|-----------------|---------------|-----------|----------|-------|-------------|");
  for (const r of data.roles) {
    lines.push(`| ${r.id} | ${r.role} | ${r.smallBenchmark} | ${r.mediumBenchmark} | ${r.largeBenchmark} | ${r.thisDeal} | ${r.location} | ${r.named} | ${r.modifiedBy} |`);
  }
  // Total row
  const t = data.totalRow;
  lines.push(`| | **Total** | **${t.smallBenchmark}** | **${t.mediumBenchmark}** | **${t.largeBenchmark}** | **${t.thisDeal}** | | | |`);
  lines.push("");
  lines.push("---");
  lines.push("");

  // Onshore / Offshore Distribution
  lines.push("## Onshore / Offshore Distribution");
  lines.push("");
  lines.push("| ID | Phase | Onshore % | Offshore % | Rationale | Modified By |");
  lines.push("|----|-------|-----------|------------|-----------|-------------|");
  for (const d of data.offshoreDistribution) {
    lines.push(`| ${d.id} | ${d.phase} | ${d.onshorePercent} | ${d.offshorePercent} | ${d.rationale} | ${d.modifiedBy} |`);
  }
  lines.push("");
  lines.push(`**Must-Onshore Roles**: ${data.mustOnshoreRoles.join(", ")}`);
  lines.push(`**Typically Offshore Roles**: ${data.typicallyOffshoreRoles.join(", ")}`);
  lines.push("");
  lines.push("---");
  lines.push("");

  // Ramp-Up Schedule
  lines.push("## Ramp-Up Schedule");
  lines.push("");
  lines.push("| ID | Phase | Capacity % | Team Size | Duration (weeks) | Key Roles | Modified By |");
  lines.push("|----|-------|------------|-----------|-------------------|-----------|-------------|");
  for (const r of data.rampUp) {
    lines.push(`| ${r.id} | ${r.phase} | ${r.capacityPercent} | ${r.teamSize} | ${r.durationWeeks} | ${r.keyRoles} | ${r.modifiedBy} |`);
  }
  lines.push("");
  lines.push("---");
  lines.push("");

  // Client-Side Resources
  lines.push("## Client-Side Resources");
  lines.push("");
  lines.push("| Role | Commitment | Purpose |");
  lines.push("|------|-----------|---------|");
  for (const c of data.clientResources) {
    lines.push(`| ${c.role} | ${c.commitment} | ${c.purpose} |`);
  }
  lines.push("");
  lines.push("---");
  lines.push("");

  // Named Positions
  lines.push("## Named Positions");
  lines.push("");
  lines.push("| ID | Position | Status | Name | Notes | Modified By |");
  lines.push("|----|----------|--------|------|-------|-------------|");
  for (const np of data.namedPositions) {
    lines.push(`| ${np.id} | ${np.position} | ${np.status} | ${np.name} | ${np.notes} | ${np.modifiedBy} |`);
  }
  lines.push("");

  // Rate Card (Block 6B)
  if (data.rateCard && data.rateCard.length > 0) {
    lines.push("---");
    lines.push("");
    lines.push("## Rate Card");
    lines.push("");
    lines.push("| ID | Role | Onshore ($/day) | Offshore ($/day) | Blended ($/day) | Modified By |");
    lines.push("|----|------|-----------------|------------------|-----------------|-------------|");
    for (const rc of data.rateCard) {
      lines.push(`| ${rc.id} | ${rc.role} | ${rc.onshoreRate} | ${rc.offshoreRate} | ${rc.blendedRate} | ${rc.modifiedBy} |`);
    }
    lines.push("");
    lines.push("**Blended Rate Methodology**: Blended rate is calculated per role as: (Onshore Rate × Weighted Onshore %) + (Offshore Rate × Weighted Offshore %). For must-onshore roles, blended = onshore rate. For typically-offshore roles, blended uses the average onshore/offshore distribution across all phases.");
    lines.push("");
  }

  // Cost Summary (Block 6B)
  if (data.costSummary) {
    const cs = data.costSummary;
    lines.push("---");
    lines.push("");
    lines.push("## Cost Summary");
    lines.push("");
    lines.push(`**Total Labor Cost**: $${cs.totalLaborCost.toLocaleString("en-US")}`);
    lines.push(`**Total Person-Days**: ${cs.totalPersonDays.toLocaleString("en-US")}`);
    lines.push(`**Blended Rate (Avg)**: $${cs.blendedRateAvg}/day`);
    lines.push(`**Duration**: ${cs.duration}`);
    lines.push(`**Margin**: ${cs.marginPercent}%`);
    lines.push(`**Total Deal Value**: $${cs.totalDealValue.toLocaleString("en-US")}`);
    lines.push("");
    lines.push("| ID | Role | FTE | Duration (days) | Blended Rate | Role Cost | Modified By |");
    lines.push("|----|------|-----|-----------------|--------------|-----------|-------------|");
    for (const li of cs.lineItems) {
      lines.push(`| ${li.id} | ${li.role} | ${li.fte} | ${li.durationDays} | $${li.blendedRate.toLocaleString("en-US")} | $${li.roleCost.toLocaleString("en-US")} | ${li.modifiedBy} |`);
    }
    // Total row
    const totalFte = cs.lineItems.reduce((sum, li) => sum + li.fte, 0);
    const totalCost = cs.lineItems.reduce((sum, li) => sum + li.roleCost, 0);
    lines.push(`| | **Total** | **${totalFte}** | | **$${cs.blendedRateAvg}** | **$${totalCost.toLocaleString("en-US")}** | |`);
    lines.push("");
    lines.push(`**Cost Notes**: ${cs.costNotes}`);
    lines.push("");
  }

  return lines.join("\n");
}
