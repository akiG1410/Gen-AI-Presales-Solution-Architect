import type {
  SolutionPlanData,
  CrossPhaseReference,
  ModifiedBy,
} from "@/lib/data";

/* ── helpers ──────────────────────────────────────────────────── */

function modComment(modifiedBy: ModifiedBy): string {
  return `<!-- Modified By: ${modifiedBy} -->`;
}

function refComment(phase: number): string {
  return `<!-- Reference: Phase ${phase} -->`;
}

/* ── per-section serializers ──────────────────────────────────── */

function serializeMetadata(data: SolutionPlanData): string {
  const m = data.metadata;
  const lines: string[] = [];
  lines.push(`# Solution Plan — ${m.client} — ${m.opportunity}`);
  lines.push("");
  lines.push(`**Client**: ${m.client}`);
  lines.push(`**Opportunity**: ${m.opportunity}`);
  lines.push(`**Version**: ${m.version}`);
  lines.push(`**Date**: ${m.date}`);
  lines.push(`**Authors**: ${m.authors}`);
  return lines.join("\n");
}

function serializeExecutiveSummary(data: SolutionPlanData): string {
  const es = data.executiveSummary;
  const lines: string[] = [];
  lines.push("## Section 1 — Executive Summary");
  lines.push(modComment(es.modifiedBy));
  lines.push("");
  // Narrative paragraphs
  const paragraphs = es.narrative.split("\n\n");
  for (const p of paragraphs) {
    lines.push(p);
    lines.push("");
  }
  // Key metrics
  lines.push("**Key Metrics**:");
  lines.push(`- **Engagement duration**: ${es.keyMetrics.duration}`);
  lines.push(`- **Total effort**: ${es.keyMetrics.totalEffort}`);
  lines.push(`- **Indicative cost range**: ${es.keyMetrics.costRange}`);
  lines.push(`- **Team size**: ${es.keyMetrics.teamSize}`);
  if (es.keySuccessFactors) {
    lines.push("");
    lines.push(`**Key Success Factors**: ${es.keySuccessFactors}`);
  }
  if (es.criticalDependencies) {
    lines.push("");
    lines.push(`**Critical Dependencies**: ${es.criticalDependencies}`);
  }
  return lines.join("\n");
}

function serializeScopeStatement(data: SolutionPlanData): string {
  const scope = data.scopeStatement;
  const lines: string[] = [];
  lines.push("## Section 2 — Scope Statement");
  lines.push(modComment(scope.modifiedBy));
  lines.push("");

  // In-Scope
  lines.push("### In-Scope");
  lines.push("");
  lines.push("| ID | Scope Item | Category | Details | Modified By |");
  lines.push("|----|-----------|----------|---------|-------------|");
  for (const item of scope.inScope) {
    lines.push(`| ${item.id} | ${item.item} | ${item.category} | ${item.details} | ${item.modifiedBy} |`);
  }
  lines.push("");

  // Out-of-Scope
  lines.push("### Out-of-Scope");
  lines.push("");
  lines.push("| ID | Exclusion | Rationale | Modified By |");
  lines.push("|----|----------|-----------|-------------|");
  for (const item of scope.outOfScope) {
    lines.push(`| ${item.id} | ${item.exclusion} | ${item.rationale} | ${item.modifiedBy} |`);
  }
  lines.push("");

  // TBC
  lines.push("### To Be Confirmed");
  lines.push("");
  lines.push("| ID | TBC Item | Dependency | Target Resolution | Modified By |");
  lines.push("|----|---------|------------|-------------------|-------------|");
  for (const item of scope.tbc) {
    lines.push(`| ${item.id} | ${item.item} | ${item.dependency} | ${item.targetResolution} | ${item.modifiedBy} |`);
  }
  return lines.join("\n");
}

function serializeCrossPhaseRef(ref: CrossPhaseReference): string {
  const lines: string[] = [];
  lines.push(`## Section ${ref.number} — ${ref.title}`);
  lines.push(refComment(ref.referencePhase));
  lines.push("");
  // Summary paragraphs
  const paragraphs = ref.summary.split("\n\n");
  for (const p of paragraphs) {
    lines.push(p);
    lines.push("");
  }
  // Reference blockquote
  lines.push(`> **Cross-Phase Reference**: ${ref.referenceLabel.replace(/^Cross-Phase Reference:\s*/, "")}`);
  return lines.join("\n");
}

function serializeDeliveryApproach(data: SolutionPlanData): string {
  const da = data.deliveryApproach;
  const lines: string[] = [];
  lines.push("## Section 4 — Delivery Approach & Methodology");
  lines.push(modComment(da.modifiedBy));
  lines.push("");
  const paragraphs = da.narrative.split("\n\n");
  for (const p of paragraphs) {
    lines.push(p);
    lines.push("");
  }
  // Remove trailing blank line
  if (lines[lines.length - 1] === "") lines.pop();
  return lines.join("\n");
}

function serializeTimelineMilestones(data: SolutionPlanData): string {
  const tm = data.timelineMilestones;
  const lines: string[] = [];
  lines.push("## Section 8 — Timeline & Milestones");
  lines.push(modComment(tm.modifiedBy));
  lines.push("");
  lines.push("| ID | Milestone | Target Date | Dependencies | Status | Modified By |");
  lines.push("|----|----------|-------------|--------------|--------|-------------|");
  for (const ms of tm.milestones) {
    lines.push(`| ${ms.id} | ${ms.milestone} | ${ms.targetDate} | ${ms.dependencies} | ${ms.status} | ${ms.modifiedBy} |`);
  }
  lines.push("");
  lines.push(`**Critical Path**: ${tm.criticalPath}`);
  return lines.join("\n");
}

function serializeAssumptions(data: SolutionPlanData): string {
  const a = data.assumptions;
  const lines: string[] = [];
  lines.push("## Section 9 — Assumptions");
  lines.push(modComment(a.modifiedBy));
  lines.push("");

  const categories: [string, typeof a.estimation][] = [
    ["Estimation Assumptions", a.estimation],
    ["Delivery Assumptions", a.delivery],
    ["Technical Assumptions", a.technical],
    ["General Assumptions", a.general],
  ];

  for (const [title, items] of categories) {
    lines.push(`### ${title}`);
    lines.push("");
    lines.push("| ID | Assumption | Confidence | Modified By |");
    lines.push("|----|-----------|------------|-------------|");
    for (const item of items) {
      lines.push(`| ${item.id} | ${item.assumption} | ${item.confidence} | ${item.modifiedBy} |`);
    }
    lines.push("");
  }

  // Remove trailing blank line
  if (lines[lines.length - 1] === "") lines.pop();
  return lines.join("\n");
}

function serializeDependencies(data: SolutionPlanData): string {
  const lines: string[] = [];
  const modifiedBy = data.dependencies.length > 0
    ? extractSectionModifiedBy(data, 10)
    : "Agent";
  lines.push("## Section 10 — Dependencies");
  lines.push(modComment(modifiedBy));
  lines.push("");
  lines.push("| ID | Dependency | Type | Owner | Due Date | Status | Modified By |");
  lines.push("|----|-----------|------|-------|----------|--------|-------------|");
  for (const d of data.dependencies) {
    lines.push(`| ${d.id} | ${d.dependency} | ${d.type} | ${d.owner} | ${d.dueDate} | ${d.status} | ${d.modifiedBy} |`);
  }
  return lines.join("\n");
}

function serializeRiskRegister(data: SolutionPlanData): string {
  const lines: string[] = [];
  const modifiedBy = extractSectionModifiedBy(data, 11);
  lines.push("## Section 11 — Risk Register");
  lines.push(modComment(modifiedBy));
  lines.push("");
  lines.push("| ID | Risk Description | Category | Probability | Impact | Score | Mitigation Strategy | Owner | Status | Modified By |");
  lines.push("|----|-----------------|----------|-------------|--------|-------|-------------------|-------|--------|-------------|");
  for (const r of data.riskRegister) {
    lines.push(`| ${r.id} | ${r.description} | ${r.category} | ${r.probability} | ${r.impact} | ${r.score} | ${r.mitigation} | ${r.owner} | ${r.status} | ${r.modifiedBy} |`);
  }
  return lines.join("\n");
}

function serializeRACIMatrix(data: SolutionPlanData): string {
  const lines: string[] = [];
  const modifiedBy = extractSectionModifiedBy(data, 12);
  lines.push("## Section 12 — RACI Matrix");
  lines.push(modComment(modifiedBy));
  lines.push("");
  lines.push("**Legend**: R = Responsible | A = Accountable | C = Consulted | I = Informed");
  lines.push("");

  // Group activities by phase
  const phaseOrder = ["Discovery", "Design", "Development", "Testing", "Deployment", "Hypercare"];
  const byPhase = new Map<string, typeof data.raciMatrix>();
  for (const a of data.raciMatrix) {
    const list = byPhase.get(a.phase) || [];
    list.push(a);
    byPhase.set(a.phase, list);
  }

  // Get role names from first activity
  const roleNames = data.raciMatrix.length > 0
    ? Object.keys(data.raciMatrix[0].assignments)
    : ["PM", "SA", "AI/ML Eng", "Data Eng", "Prompt Eng", "QA", "MLOps", "BA/PO", "Ethics Lead", "Client PO"];

  for (const phase of phaseOrder) {
    const activities = byPhase.get(phase);
    if (!activities || activities.length === 0) continue;

    lines.push(`### ${phase} Phase`);
    lines.push("");
    // Header
    const header = ["Activity", ...roleNames, "Modified By"];
    lines.push("| " + header.join(" | ") + " |");
    // Separator
    lines.push("|" + header.map(() => "----").join("|") + "|");
    // Data rows
    for (const a of activities) {
      const cells = [a.activity];
      for (const role of roleNames) {
        cells.push(a.assignments[role] || "");
      }
      cells.push(a.modifiedBy);
      lines.push("| " + cells.join(" | ") + " |");
    }
    lines.push("");
  }

  // Remove trailing blank line
  if (lines[lines.length - 1] === "") lines.pop();
  return lines.join("\n");
}

function serializeGovernance(data: SolutionPlanData): string {
  const gm = data.governanceModel;
  const lines: string[] = [];
  lines.push("## Section 13 — Governance Model");
  lines.push(modComment(gm.modifiedBy));
  lines.push("");
  const paragraphs = gm.narrative.split("\n\n");
  for (const p of paragraphs) {
    lines.push(p);
    lines.push("");
  }
  // Remove trailing blank line
  if (lines[lines.length - 1] === "") lines.pop();
  return lines.join("\n");
}

function serializeAcceptanceCriteria(data: SolutionPlanData): string {
  const ac = data.acceptanceCriteria;
  const lines: string[] = [];
  lines.push("## Section 14 — Acceptance Criteria");
  lines.push(modComment(ac.modifiedBy));
  lines.push("");

  // Functional
  lines.push("### Functional Acceptance");
  lines.push("");
  lines.push("| ID | Use Case | Test Scenario | Threshold | Modified By |");
  lines.push("|----|---------|---------------|-----------|-------------|");
  for (const f of ac.functional) {
    lines.push(`| ${f.id} | ${f.useCase} | ${f.testScenario} | ${f.threshold} | ${f.modifiedBy} |`);
  }
  lines.push("");

  // Performance
  lines.push("### Model Performance Thresholds");
  lines.push("");
  lines.push("| Metric | Target | Modified By |");
  lines.push("|--------|--------|-------------|");
  for (const p of ac.performanceThresholds) {
    lines.push(`| ${p.metric} | ${p.target} | ${p.modifiedBy} |`);
  }
  lines.push("");

  // NFR
  lines.push("### NFR Validation");
  lines.push("");
  lines.push("| Metric | Target | Modified By |");
  lines.push("|--------|--------|-------------|");
  for (const n of ac.nfrValidation) {
    lines.push(`| ${n.metric} | ${n.target} | ${n.modifiedBy} |`);
  }
  lines.push("");

  // UAT Process
  lines.push("### UAT Process");
  lines.push("");
  lines.push(ac.uatProcess);
  lines.push("");

  // Go/No-Go
  lines.push("### Go/No-Go Criteria");
  lines.push("");
  lines.push("| ID | Criterion | Category | Modified By |");
  lines.push("|----|----------|----------|-------------|");
  for (const g of ac.goNoGo) {
    lines.push(`| ${g.id} | ${g.criterion} | ${g.category} | ${g.modifiedBy} |`);
  }
  lines.push("");

  // Hypercare Exit
  lines.push("### Hypercare Exit Criteria");
  lines.push("");
  lines.push("| ID | Criterion | Modified By |");
  lines.push("|----|----------|-------------|");
  for (const h of ac.hypercareExit) {
    lines.push(`| ${h.id} | ${h.criterion} | ${h.modifiedBy} |`);
  }
  return lines.join("\n");
}

function serializeEUAIAct(data: SolutionPlanData): string {
  const lines: string[] = [];
  const modifiedBy = data.euAIAct.length > 0
    ? data.euAIAct[0].modifiedBy
    : "Agent";
  lines.push("## EU AI Act Compliance Integration");
  lines.push(modComment(modifiedBy));
  lines.push("");
  lines.push("| SP Section | EU AI Act Touchpoint | Status | Modified By |");
  lines.push("|------------|---------------------|--------|-------------|");
  for (const e of data.euAIAct) {
    lines.push(`| ${e.spSection} | ${e.touchpoint} | ${e.status} | ${e.modifiedBy} |`);
  }
  return lines.join("\n");
}

/* ── helper to get section-level modifiedBy from catalog ──────── */

function extractSectionModifiedBy(data: SolutionPlanData, sectionNum: number): ModifiedBy {
  const section = data.sections.find((s) => s.number === sectionNum);
  if (section && section.modifiedBy !== "Reference") return section.modifiedBy;
  return "Agent";
}

/* ── main export ──────────────────────────────────────────────── */

export function serializeSolutionPlan(data: SolutionPlanData): string {
  const parts: string[] = [];

  parts.push(serializeMetadata(data));
  parts.push(serializeExecutiveSummary(data));
  parts.push(serializeScopeStatement(data));
  parts.push(serializeCrossPhaseRef(data.architectureRef));
  parts.push(serializeDeliveryApproach(data));
  parts.push(serializeCrossPhaseRef(data.wbsRef));
  parts.push(serializeCrossPhaseRef(data.estimationRef));
  parts.push(serializeCrossPhaseRef(data.staffingRef));
  parts.push(serializeTimelineMilestones(data));
  parts.push(serializeAssumptions(data));
  parts.push(serializeDependencies(data));
  parts.push(serializeRiskRegister(data));
  parts.push(serializeRACIMatrix(data));
  parts.push(serializeGovernance(data));
  parts.push(serializeAcceptanceCriteria(data));
  parts.push(serializeEUAIAct(data));

  return parts.join("\n\n---\n\n") + "\n";
}
