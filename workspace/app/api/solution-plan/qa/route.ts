import { NextResponse } from "next/server";
import { readDealFile } from "@/lib/filesystem";
import { parseSolutionPlan } from "@/lib/parsers/solution-plan";
import type { QACheckResult, QACheckStatus, QAReport } from "@/lib/data";

export const dynamic = "force-dynamic";

const SP_FILE = "_psa-output/07-solution-plan.md";

function check(
  id: string,
  category: QACheckResult["category"],
  label: string,
  status: QACheckStatus,
  details: string,
): QACheckResult {
  return { id, category, check: label, status, details };
}

function hasDigits(s: string): boolean {
  return /\d/.test(s);
}

export async function GET() {
  const checks: QACheckResult[] = [];

  // ── Read solution plan ────────────────────────────────────────
  const spRaw = await readDealFile(SP_FILE);
  if (!spRaw || spRaw.trim().length < 50) {
    return NextResponse.json<QAReport>({
      timestamp: new Date().toISOString(),
      overallStatus: "fail",
      checks: [
        check("QA-C00", "completeness", "Solution Plan exists", "fail", "07-solution-plan.md is empty or missing"),
      ],
      summary: { pass: 0, warn: 0, fail: 1, total: 1 },
    });
  }

  const sp = parseSolutionPlan(spRaw);

  // ── Completeness (5) ──────────────────────────────────────────

  // QA-C01: All 14 SP sections have content
  const emptySections: string[] = [];
  if (!sp.executiveSummary.narrative.trim()) emptySections.push("1: Executive Summary");
  if (sp.scopeStatement.inScope.length === 0 && sp.scopeStatement.outOfScope.length === 0) emptySections.push("2: Scope Statement");
  if (!sp.architectureRef.summary.trim()) emptySections.push("3: Architecture Overview");
  if (!sp.deliveryApproach.narrative.trim()) emptySections.push("4: Delivery Approach");
  if (!sp.wbsRef.summary.trim()) emptySections.push("5: WBS");
  if (!sp.estimationRef.summary.trim()) emptySections.push("6: Estimation Summary");
  if (!sp.staffingRef.summary.trim()) emptySections.push("7: Staffing Plan");
  if (sp.timelineMilestones.milestones.length === 0) emptySections.push("8: Timeline");
  if (
    sp.assumptions.estimation.length === 0 &&
    sp.assumptions.delivery.length === 0 &&
    sp.assumptions.technical.length === 0 &&
    sp.assumptions.general.length === 0
  )
    emptySections.push("9: Assumptions");
  if (sp.dependencies.length === 0) emptySections.push("10: Dependencies");
  if (sp.riskRegister.length === 0) emptySections.push("11: Risk Register");
  if (sp.raciMatrix.length === 0) emptySections.push("12: RACI Matrix");
  if (!sp.governanceModel.narrative.trim()) emptySections.push("13: Governance Model");
  if (
    sp.acceptanceCriteria.functional.length === 0 &&
    sp.acceptanceCriteria.goNoGo.length === 0
  )
    emptySections.push("14: Acceptance Criteria");

  checks.push(
    emptySections.length === 0
      ? check("QA-C01", "completeness", "All 14 SP sections have content", "pass", "All sections populated")
      : check("QA-C01", "completeness", "All 14 SP sections have content", "warn", `Empty sections: ${emptySections.join(", ")}`),
  );

  // QA-C02–C05: Phase output files exist
  const fileChecks: [string, string, string][] = [
    ["QA-C02", "_psa-output/02-requirements.md", "Requirements file"],
    ["QA-C03", "_psa-output/04-architecture.md", "Architecture file"],
    ["QA-C04", "_psa-output/05-estimation.md", "Estimation file"],
    ["QA-C05", "_psa-output/06-staffing.md", "Staffing file"],
  ];

  for (const [id, path, label] of fileChecks) {
    const raw = await readDealFile(path);
    checks.push(
      raw && raw.trim().length > 10
        ? check(id, "completeness", `${label} exists`, "pass", `${path} found`)
        : check(id, "completeness", `${label} exists`, "warn", `${path} missing or empty`),
    );
  }

  // ── Consistency (3) ───────────────────────────────────────────

  // QA-CN01: SP effort metric populated
  const effort = sp.executiveSummary.keyMetrics.totalEffort;
  checks.push(
    effort && hasDigits(effort)
      ? check("QA-CN01", "consistency", "SP effort metric populated", "pass", `Effort: ${effort}`)
      : check("QA-CN01", "consistency", "SP effort metric populated", "warn", "Total effort metric is empty or placeholder"),
  );

  // QA-CN02: SP team size populated
  const teamSize = sp.executiveSummary.keyMetrics.teamSize;
  checks.push(
    teamSize && hasDigits(teamSize)
      ? check("QA-CN02", "consistency", "SP team size populated", "pass", `Team size: ${teamSize}`)
      : check("QA-CN02", "consistency", "SP team size populated", "warn", "Team size metric is empty or placeholder"),
  );

  // QA-CN03: Milestones have dates
  const milestonesWithoutDates = sp.timelineMilestones.milestones.filter((m) => !m.targetDate.trim());
  checks.push(
    milestonesWithoutDates.length === 0
      ? check("QA-CN03", "consistency", "All milestones have target dates", "pass", `${sp.timelineMilestones.milestones.length} milestones with dates`)
      : check("QA-CN03", "consistency", "All milestones have target dates", "warn", `${milestonesWithoutDates.length} milestone(s) missing target dates`),
  );

  // ── Cross-Reference (3) ───────────────────────────────────────

  // QA-XR01: Risk owners appear in RACI roles
  const raciRoles = new Set<string>();
  for (const activity of sp.raciMatrix) {
    for (const role of Object.keys(activity.assignments)) {
      raciRoles.add(role.toLowerCase());
    }
  }
  const orphanOwners = sp.riskRegister
    .filter((r) => r.owner.trim())
    .filter((r) => {
      const ownerLower = r.owner.toLowerCase();
      return ![...raciRoles].some((role) => role.includes(ownerLower) || ownerLower.includes(role));
    });
  checks.push(
    orphanOwners.length === 0
      ? check("QA-XR01", "cross-reference", "Risk owners appear in RACI roles", "pass", "All risk owners found in RACI matrix")
      : check("QA-XR01", "cross-reference", "Risk owners appear in RACI roles", "warn", `Orphan risk owners: ${orphanOwners.map((r) => r.owner).join(", ")}`),
  );

  // QA-XR02: Scope has items
  checks.push(
    sp.scopeStatement.inScope.length >= 1
      ? check("QA-XR02", "cross-reference", "Scope statement has in-scope items", "pass", `${sp.scopeStatement.inScope.length} in-scope items`)
      : check("QA-XR02", "cross-reference", "Scope statement has in-scope items", "fail", "No in-scope items defined"),
  );

  // QA-XR03: Dependencies have owners
  const depsWithoutOwners = sp.dependencies.filter((d) => !d.owner.trim());
  checks.push(
    depsWithoutOwners.length === 0
      ? check("QA-XR03", "cross-reference", "All dependencies have owners", "pass", `${sp.dependencies.length} dependencies with owners`)
      : check("QA-XR03", "cross-reference", "All dependencies have owners", "warn", `${depsWithoutOwners.length} dependency(ies) missing owners`),
  );

  // ── Compliance (2) ────────────────────────────────────────────

  // QA-CP01: EU AI Act section present
  checks.push(
    sp.euAIAct.length >= 1
      ? check("QA-CP01", "compliance", "EU AI Act section present", "pass", `${sp.euAIAct.length} EU AI Act entries`)
      : check("QA-CP01", "compliance", "EU AI Act section present", "warn", "No EU AI Act entries found"),
  );

  // QA-CP02: Ethics Lead in RACI
  const hasEthicsRole = [...raciRoles].some((role) => role.includes("ethics"));
  checks.push(
    hasEthicsRole
      ? check("QA-CP02", "compliance", "Ethics Lead role in RACI", "pass", "Ethics role found in RACI matrix")
      : check("QA-CP02", "compliance", "Ethics Lead role in RACI", "warn", "No Ethics role found in RACI matrix"),
  );

  // ── Build report ──────────────────────────────────────────────
  const summary = {
    pass: checks.filter((c) => c.status === "pass").length,
    warn: checks.filter((c) => c.status === "warn").length,
    fail: checks.filter((c) => c.status === "fail").length,
    total: checks.length,
  };

  const overallStatus: QACheckStatus = summary.fail > 0 ? "fail" : summary.warn > 0 ? "warn" : "pass";

  return NextResponse.json<QAReport>({
    timestamp: new Date().toISOString(),
    overallStatus,
    checks,
    summary,
  });
}
