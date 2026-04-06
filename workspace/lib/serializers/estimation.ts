import type { EstimationData } from "@/lib/data";

function fmtNum(n: number, decimals: number = 0): string {
  return decimals > 0 ? n.toFixed(decimals) : String(n);
}

export function serializeEstimation(data: EstimationData): string {
  const lines: string[] = [];
  const m = data.metadata;

  // Title — extract company name from engagement (before " — ")
  const dashIdx = m.engagement.indexOf(" \u2014 ");
  const companyName = dashIdx >= 0 ? m.engagement.substring(0, dashIdx) : m.engagement;
  lines.push(`# Estimation & Effort \u2014 ${companyName}`);
  lines.push("");

  // Metadata
  lines.push(`**Engagement**: ${m.engagement}`);
  lines.push(`**Date**: ${m.date}`);
  lines.push(`**SA**: ${m.sa}`);
  lines.push(`**Status**: ${m.status}`);
  lines.push(`**Complexity Tier**: ${m.complexityTier}`);
  lines.push(`**Total Effort**: ${m.totalEffort}`);
  lines.push("");
  lines.push("---");
  lines.push("");

  // Quick Reference
  lines.push("## Quick Reference");
  lines.push("");
  lines.push("| Scope | Duration | Effort (PD) | Budget Range | This Deal |");
  lines.push("|-------|----------|-------------|--------------|-----------|");
  for (const row of data.quickRef) {
    const deal = row.thisDeal ? " \u2713 " : " ";
    lines.push(`| ${row.scope} | ${row.duration} | ${row.effortRange} | ${row.budgetRange} |${deal}|`);
  }
  lines.push("");
  lines.push("---");
  lines.push("");

  // Complexity Scoring
  lines.push("## Complexity Scoring");
  lines.push("");
  lines.push("| Dimension | Score | Tier | Rationale | Modified By |");
  lines.push("|-----------|-------|------|-----------|-------------|");
  for (const s of data.complexityScores) {
    lines.push(`| ${s.dimension} | ${s.score} | ${s.tier} | ${s.rationale} | ${s.modifiedBy} |`);
  }
  lines.push("");
  lines.push(`**Average Score**: ${fmtNum(data.averageScore, 1)}`);
  lines.push(`**Overall Tier**: ${data.overallTier}`);
  lines.push(`**Base Complexity Multiplier**: ${fmtNum(data.baseComplexityMultiplier, 1)}\u00d7`);
  lines.push("");
  lines.push("---");
  lines.push("");

  // Adjustment Multipliers
  lines.push("## Adjustment Multipliers");
  lines.push("");
  lines.push("| Factor | Level | Multiplier | Rationale | Modified By |");
  lines.push("|--------|-------|------------|-----------|-------------|");
  for (const a of data.adjustmentMultipliers) {
    lines.push(`| ${a.factor} | ${a.level} | ${fmtNum(a.multiplier, 1)} | ${a.rationale} | ${a.modifiedBy} |`);
  }
  lines.push("");
  lines.push(`**Adjustment Product**: ${data.compositeMultiplier.adjustmentProduct}`);
  lines.push(`**Composite Multiplier**: ${data.compositeMultiplier.compositeMultiplier}`);
  lines.push("");
  lines.push("---");
  lines.push("");

  // Effort Breakdown
  lines.push("## Effort Breakdown");
  lines.push("");
  lines.push("| ID | Task Category | Min PD | Max PD | SA Override PD | Phase % | Notes | Modified By |");
  lines.push("|----|---------------|--------|--------|----------------|---------|-------|-------------|");
  for (const e of data.effortEntries) {
    const overrideCell = e.saOverridePD !== null ? ` ${e.saOverridePD} ` : " ";
    lines.push(`| ${e.id} | ${e.taskCategory} | ${e.minPD} | ${e.maxPD} |${overrideCell}| ${e.phasePercent} | ${e.notes} | ${e.modifiedBy} |`);
  }
  lines.push("");
  const t = data.effortTotals;
  lines.push(`**Base Effort Total**: ${t.baseMin}\u2013${t.baseMax} PD`);
  lines.push(`**SA Adjusted Total**: ${t.saAdjustedTotal} PD`);
  lines.push(`**Contingency**: ${t.contingencyPercent}%`);
  lines.push(`**Contingency PD**: ${t.contingencyPD} PD`);
  lines.push(`**Grand Total**: ${t.grandTotal} PD`);
  lines.push("");
  lines.push("---");
  lines.push("");

  // WBS
  lines.push("## WBS");
  lines.push("");
  for (const phase of data.wbsPhases) {
    lines.push(`### Phase ${phase.phaseNumber}: ${phase.name} (${phase.allocationPercent}%)`);
    for (const task of phase.tasks) {
      lines.push(`- ${task}`);
    }
    lines.push("");
  }
  lines.push("---");
  lines.push("");

  // Estimation Assumptions
  lines.push("## Estimation Assumptions");
  lines.push("");
  lines.push("| Assumption | Value | Impact if Wrong |");
  lines.push("|------------|-------|-----------------|");
  for (const a of data.assumptions) {
    lines.push(`| ${a.assumption} | ${a.value} | ${a.impactIfWrong} |`);
  }
  lines.push("");
  lines.push("---");
  lines.push("");

  // Duration Conversion
  lines.push("## Duration Conversion");
  lines.push("");
  const d = data.durationConversion;
  lines.push(`**Total Effort**: ${d.totalEffort} PD`);
  lines.push(`**Team Size**: ${d.teamSize}`);
  lines.push(`**Focus Factor**: ${d.focusFactor}`);
  lines.push(`**Duration Days**: ${d.durationDays}`);
  lines.push(`**Duration Weeks**: ${d.durationWeeks}`);
  lines.push(`**Duration Months**: ${d.durationMonths}`);
  lines.push("");

  // Budget Constraint (only if budget is set)
  if (data.budgetConstraint && data.budgetConstraint.clientBudget !== null) {
    lines.push("---");
    lines.push("");
    lines.push("## Budget Constraint");
    lines.push("");
    const bc = data.budgetConstraint;
    lines.push(`**Client Budget**: $${bc.clientBudget!.toLocaleString("en-US")}`);
    lines.push(`**Budget Fit**: ${bc.budgetFit ?? "Green"}`);
    lines.push(`**Estimated Cost**: $${(bc.estimatedCost ?? 0).toLocaleString("en-US")}`);
    lines.push(`**Fit Ratio**: ${bc.fitRatio ?? 0}%`);
    lines.push(`**Notes**: ${bc.notes}`);
    lines.push("");
  }

  // Pricing Models (only if models exist)
  if (data.pricingModels && data.pricingModels.length > 0) {
    lines.push("---");
    lines.push("");
    lines.push("## Pricing Models");
    lines.push("");

    for (const pm of data.pricingModels) {
      // Header: use "ShortName (Model)" if shortName is an abbreviation, else just model name
      const headerLabel = pm.model.includes(pm.shortName)
        ? pm.model
        : `${pm.shortName} (${pm.model})`;
      lines.push(`### ${headerLabel}`);
      lines.push("");
      lines.push("| Item | Value |");
      lines.push("|------|-------|");
      for (const [key, value] of Object.entries(pm.fields)) {
        lines.push(`| ${key} | ${value} |`);
      }
      lines.push(`| When to Use | ${pm.whenToUse} |`);
      lines.push("");
    }

    if (data.selectedPricingModel) {
      lines.push(`**Selected Model**: ${data.selectedPricingModel}`);
    }
  }

  return lines.join("\n");
}
