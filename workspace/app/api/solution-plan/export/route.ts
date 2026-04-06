import { NextResponse } from "next/server";
import { readDealFile } from "@/lib/filesystem";
import { parseSolutionPlan } from "@/lib/parsers/solution-plan";
import {
  Document,
  Packer,
  Paragraph,
  TextRun,
  HeadingLevel,
  Table,
  TableRow,
  TableCell,
  WidthType,
  AlignmentType,
  TableOfContents,
  PageBreak,
  ShadingType,
  FileChild,
} from "docx";
import type {
  ScopeStatement,
  TimelineMilestones,
  SPAssumptions,
  SPDependency,
  RiskEntry,
  RACIActivity,
  AcceptanceCriteria,
  EUAIActEntry,
  CrossPhaseReference,
} from "@/lib/data";

export const dynamic = "force-dynamic";

const SP_FILE = "_psa-output/07-solution-plan.md";

// ── Helper: Make table ──────────────────────────────────────────

function makeTable(headers: string[], rows: string[][]): Table {
  return new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    rows: [
      new TableRow({
        tableHeader: true,
        children: headers.map(
          (h) =>
            new TableCell({
              children: [new Paragraph({ children: [new TextRun({ text: h, bold: true, size: 20, font: "Calibri" })] })],
              shading: { type: ShadingType.SOLID, color: "E2E8F0", fill: "E2E8F0" },
            }),
        ),
      }),
      ...rows.map(
        (row) =>
          new TableRow({
            children: row.map(
              (cell) =>
                new TableCell({
                  children: [new Paragraph({ children: [new TextRun({ text: cell || "—", size: 20, font: "Calibri" })] })],
                }),
            ),
          }),
      ),
    ],
  });
}

// ── Helper: Heading ─────────────────────────────────────────────

function heading(num: number, title: string): Paragraph {
  return new Paragraph({
    children: [new TextRun({ text: `${num}. ${title}`, bold: true, size: 28, font: "Calibri" })],
    heading: HeadingLevel.HEADING_1,
    spacing: { before: 360, after: 120 },
  });
}

function subHeading(title: string): Paragraph {
  return new Paragraph({
    children: [new TextRun({ text: title, bold: true, size: 24, font: "Calibri" })],
    heading: HeadingLevel.HEADING_2,
    spacing: { before: 240, after: 80 },
  });
}

function para(text: string, italic = false): Paragraph {
  return new Paragraph({
    children: [new TextRun({ text, size: 20, font: "Calibri", italics: italic })],
    spacing: { after: 80 },
  });
}

function emptyLine(): Paragraph {
  return new Paragraph({ children: [] });
}

// ── Section Builders ────────────────────────────────────────────

type DocChild = FileChild;

function buildNarrativeSection(num: number, title: string, text: string): DocChild[] {
  const paragraphs: DocChild[] = [heading(num, title)];
  for (const line of text.split("\n").filter((l) => l.trim())) {
    paragraphs.push(para(line.trim()));
  }
  return paragraphs;
}

function buildReferenceSection(num: number, title: string, ref: CrossPhaseReference): DocChild[] {
  return [
    heading(num, title),
    para(ref.summary || "See referenced phase output for details."),
    para(`Reference: Phase ${ref.referencePhase} — ${ref.referenceLabel}`, true),
    emptyLine(),
  ];
}

function buildScopeSection(scope: ScopeStatement): DocChild[] {
  const items: DocChild[] = [heading(2, "Scope Statement")];

  if (scope.inScope.length > 0) {
    items.push(subHeading("In Scope"));
    items.push(makeTable(["ID", "Item", "Category", "Details"], scope.inScope.map((s) => [s.id, s.item, s.category, s.details])));
    items.push(emptyLine());
  }

  if (scope.outOfScope.length > 0) {
    items.push(subHeading("Out of Scope"));
    items.push(makeTable(["ID", "Exclusion", "Rationale"], scope.outOfScope.map((s) => [s.id, s.exclusion, s.rationale])));
    items.push(emptyLine());
  }

  if (scope.tbc.length > 0) {
    items.push(subHeading("To Be Confirmed"));
    items.push(makeTable(["ID", "Item", "Dependency", "Target Resolution"], scope.tbc.map((s) => [s.id, s.item, s.dependency, s.targetResolution])));
    items.push(emptyLine());
  }

  return items;
}

function buildKeyMetrics(metrics: { duration: string; totalEffort: string; costRange: string; teamSize: string }): DocChild[] {
  return [
    subHeading("Key Metrics"),
    para(`Duration: ${metrics.duration}`),
    para(`Total Effort: ${metrics.totalEffort}`),
    para(`Cost Range: ${metrics.costRange}`),
    para(`Team Size: ${metrics.teamSize}`),
    emptyLine(),
  ];
}

function buildMilestonesSection(tm: TimelineMilestones): DocChild[] {
  const items: DocChild[] = [heading(8, "Timeline & Milestones")];
  if (tm.milestones.length > 0) {
    items.push(
      makeTable(
        ["ID", "Milestone", "Target Date", "Dependencies", "Status"],
        tm.milestones.map((m) => [m.id, m.milestone, m.targetDate, m.dependencies, m.status]),
      ),
    );
  }
  if (tm.criticalPath.trim()) {
    items.push(emptyLine());
    items.push(subHeading("Critical Path"));
    items.push(para(tm.criticalPath));
  }
  items.push(emptyLine());
  return items;
}

function buildAssumptionsSection(assumptions: SPAssumptions): DocChild[] {
  const items: DocChild[] = [heading(9, "Assumptions")];

  const categories: [string, typeof assumptions.estimation][] = [
    ["Estimation Assumptions", assumptions.estimation],
    ["Delivery Assumptions", assumptions.delivery],
    ["Technical Assumptions", assumptions.technical],
    ["General Assumptions", assumptions.general],
  ];

  for (const [title, list] of categories) {
    if (list.length > 0) {
      items.push(subHeading(title));
      items.push(makeTable(["ID", "Assumption", "Confidence"], list.map((a) => [a.id, a.assumption, a.confidence])));
      items.push(emptyLine());
    }
  }

  return items;
}

function buildDependenciesSection(deps: SPDependency[]): DocChild[] {
  const items: DocChild[] = [heading(10, "Dependencies")];
  if (deps.length > 0) {
    items.push(
      makeTable(
        ["ID", "Dependency", "Type", "Owner", "Due Date", "Status"],
        deps.map((d) => [d.id, d.dependency, d.type, d.owner, d.dueDate, d.status]),
      ),
    );
  }
  items.push(emptyLine());
  return items;
}

function buildRiskSection(risks: RiskEntry[]): DocChild[] {
  const items: DocChild[] = [heading(11, "Risk Register")];
  if (risks.length > 0) {
    items.push(
      makeTable(
        ["ID", "Risk", "Category", "P", "I", "Score", "Mitigation", "Owner", "Status"],
        risks.map((r) => [r.id, r.description, r.category, String(r.probability), String(r.impact), String(r.score), r.mitigation, r.owner, r.status]),
      ),
    );
  }
  items.push(emptyLine());
  return items;
}

function buildRACISection(raci: RACIActivity[]): DocChild[] {
  const items: DocChild[] = [heading(12, "RACI Matrix")];
  if (raci.length === 0) return items;

  // Collect all unique roles
  const allRoles = new Set<string>();
  for (const activity of raci) {
    for (const role of Object.keys(activity.assignments)) {
      allRoles.add(role);
    }
  }
  const roles = [...allRoles];

  // Group by phase
  const phases = new Map<string, RACIActivity[]>();
  for (const activity of raci) {
    const group = phases.get(activity.phase) ?? [];
    group.push(activity);
    phases.set(activity.phase, group);
  }

  for (const [phase, activities] of phases) {
    items.push(subHeading(phase));
    items.push(
      makeTable(
        ["Activity", ...roles],
        activities.map((a) => [a.activity, ...roles.map((r) => a.assignments[r] || "")]),
      ),
    );
    items.push(emptyLine());
  }

  return items;
}

function buildAcceptanceSection(ac: AcceptanceCriteria): DocChild[] {
  const items: DocChild[] = [heading(14, "Acceptance Criteria")];

  if (ac.functional.length > 0) {
    items.push(subHeading("Functional Acceptance"));
    items.push(makeTable(["ID", "Use Case", "Test Scenario", "Threshold"], ac.functional.map((f) => [f.id, f.useCase, f.testScenario, f.threshold])));
    items.push(emptyLine());
  }

  if (ac.performanceThresholds.length > 0) {
    items.push(subHeading("Performance Thresholds"));
    items.push(makeTable(["Metric", "Target"], ac.performanceThresholds.map((p) => [p.metric, p.target])));
    items.push(emptyLine());
  }

  if (ac.nfrValidation.length > 0) {
    items.push(subHeading("NFR Validation"));
    items.push(makeTable(["Metric", "Target"], ac.nfrValidation.map((n) => [n.metric, n.target])));
    items.push(emptyLine());
  }

  if (ac.uatProcess.trim()) {
    items.push(subHeading("UAT Process"));
    items.push(para(ac.uatProcess));
    items.push(emptyLine());
  }

  if (ac.goNoGo.length > 0) {
    items.push(subHeading("Go/No-Go Criteria"));
    items.push(makeTable(["ID", "Criterion", "Category"], ac.goNoGo.map((g) => [g.id, g.criterion, g.category])));
    items.push(emptyLine());
  }

  if (ac.hypercareExit.length > 0) {
    items.push(subHeading("Hypercare Exit Criteria"));
    items.push(makeTable(["ID", "Criterion"], ac.hypercareExit.map((h) => [h.id, h.criterion])));
    items.push(emptyLine());
  }

  return items;
}

function buildEUAIActSection(entries: EUAIActEntry[]): DocChild[] {
  if (entries.length === 0) return [];
  const items: DocChild[] = [
    new Paragraph({
      children: [new TextRun({ text: "EU AI Act Compliance", bold: true, size: 28, font: "Calibri" })],
      heading: HeadingLevel.HEADING_1,
      spacing: { before: 360, after: 120 },
    }),
  ];
  items.push(makeTable(["SP Section", "Touchpoint", "Status"], entries.map((e) => [e.spSection, e.touchpoint, e.status])));
  items.push(emptyLine());
  return items;
}

// ── Main Route ──────────────────────────────────────────────────

export async function GET() {
  const raw = await readDealFile(SP_FILE);
  if (!raw || raw.trim().length < 50) {
    return NextResponse.json({ ok: false, error: "Solution plan is empty or missing" }, { status: 400 });
  }

  const sp = parseSolutionPlan(raw);

  const children: DocChild[] = [
    // Title page
    new Paragraph({
      children: [new TextRun({ text: "Solution Plan", bold: true, size: 52, font: "Calibri" })],
      heading: HeadingLevel.TITLE,
      alignment: AlignmentType.CENTER,
      spacing: { before: 1200, after: 200 },
    }),
    new Paragraph({
      children: [new TextRun({ text: sp.metadata.client, size: 36, font: "Calibri" })],
      alignment: AlignmentType.CENTER,
      spacing: { after: 120 },
    }),
    new Paragraph({
      children: [new TextRun({ text: sp.metadata.opportunity, size: 28, font: "Calibri", italics: true })],
      alignment: AlignmentType.CENTER,
      spacing: { after: 240 },
    }),
    new Paragraph({
      children: [new TextRun({ text: `Version ${sp.metadata.version}  |  ${sp.metadata.date}`, size: 22, font: "Calibri" })],
      alignment: AlignmentType.CENTER,
      spacing: { after: 80 },
    }),
    new Paragraph({
      children: [new TextRun({ text: `Authors: ${sp.metadata.authors}`, size: 22, font: "Calibri" })],
      alignment: AlignmentType.CENTER,
      spacing: { after: 400 },
    }),
    new Paragraph({ children: [new PageBreak()] }),

    // TOC
    new TableOfContents("Table of Contents", {
      hyperlink: true,
      headingStyleRange: "1-3",
    }),
    new Paragraph({ children: [new PageBreak()] }),

    // Section 1: Executive Summary
    ...buildNarrativeSection(1, "Executive Summary", sp.executiveSummary.narrative),
    ...buildKeyMetrics(sp.executiveSummary.keyMetrics),

    // Section 2: Scope Statement
    ...buildScopeSection(sp.scopeStatement),

    // Section 3: Architecture Reference
    ...buildReferenceSection(3, "Solution Architecture Overview", sp.architectureRef),

    // Section 4: Delivery Approach
    ...buildNarrativeSection(4, "Delivery Approach & Methodology", sp.deliveryApproach.narrative),

    // Section 5: WBS Reference
    ...buildReferenceSection(5, "Work Breakdown Structure", sp.wbsRef),

    // Section 6: Estimation Reference
    ...buildReferenceSection(6, "Estimation Summary", sp.estimationRef),

    // Section 7: Staffing Reference
    ...buildReferenceSection(7, "Staffing Plan", sp.staffingRef),

    // Section 8: Timeline & Milestones
    ...buildMilestonesSection(sp.timelineMilestones),

    // Section 9: Assumptions
    ...buildAssumptionsSection(sp.assumptions),

    // Section 10: Dependencies
    ...buildDependenciesSection(sp.dependencies),

    // Section 11: Risk Register
    ...buildRiskSection(sp.riskRegister),

    // Section 12: RACI Matrix
    ...buildRACISection(sp.raciMatrix),

    // Section 13: Governance Model
    ...buildNarrativeSection(13, "Governance Model", sp.governanceModel.narrative),

    // Section 14: Acceptance Criteria
    ...buildAcceptanceSection(sp.acceptanceCriteria),

    // EU AI Act
    ...buildEUAIActSection(sp.euAIAct),
  ];

  const doc = new Document({
    title: `Solution Plan — ${sp.metadata.client}`,
    description: sp.metadata.opportunity,
    features: { updateFields: true },
    sections: [{ properties: {}, children }],
  });

  const buffer = await Packer.toBuffer(doc);

  const clientSlug = sp.metadata.client.replace(/[^a-zA-Z0-9]+/g, "-").replace(/-+$/, "");
  const filename = `Solution-Plan-${clientSlug}-${sp.metadata.date}.docx`;

  return new NextResponse(buffer, {
    headers: {
      "Content-Type": "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      "Content-Disposition": `attachment; filename="${filename}"`,
    },
  });
}
