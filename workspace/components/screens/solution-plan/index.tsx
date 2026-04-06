"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { ChevronDown, ChevronRight } from "lucide-react";
import type { SolutionPlanData, SPSection, SectionType } from "@/lib/data";

import { SectionNarrative } from "./section-narrative";
import { SectionScope } from "./section-scope";
import { SectionReference } from "./section-reference";
import { SectionMilestones } from "./section-milestones";
import { SectionAssumptions } from "./section-assumptions";
import { SectionDependencies } from "./section-dependencies";
import { SectionRiskRegister } from "./section-risk-register";
import { SectionRACIMatrix } from "./section-raci-matrix";
import { SectionAcceptance } from "./section-acceptance";
import { SectionEUAIAct } from "./section-euaiact";

interface SolutionPlanProps {
  onSave?: () => void;
  onPendingChange?: () => void;
  onPhaseNavigate?: (phase: number) => void;
}

const TYPE_BADGE_STYLES: Record<SectionType | "placeholder", { label: string; className: string }> = {
  narrative: { label: "Editable", className: "bg-blue-50 text-blue-700 border-blue-200" },
  structured: { label: "Editable", className: "bg-blue-50 text-blue-700 border-blue-200" },
  reference: { label: "Reference", className: "bg-gray-100 text-gray-500 border-gray-200" },
  matrix: { label: "Editable", className: "bg-blue-50 text-blue-700 border-blue-200" },
  placeholder: { label: "Editable", className: "bg-blue-50 text-blue-700 border-blue-200" },
};

// Section number → data accessor key
type DataKey =
  | "executiveSummary"
  | "scopeStatement"
  | "architectureRef"
  | "deliveryApproach"
  | "wbsRef"
  | "estimationRef"
  | "staffingRef"
  | "timelineMilestones"
  | "assumptions"
  | "dependencies"
  | "riskRegister"
  | "raciMatrix"
  | "governanceModel"
  | "acceptanceCriteria";

const SECTION_MAP: Record<number, { dataKey: DataKey; render: string }> = {
  1: { dataKey: "executiveSummary", render: "narrative" },
  2: { dataKey: "scopeStatement", render: "scope" },
  3: { dataKey: "architectureRef", render: "reference" },
  4: { dataKey: "deliveryApproach", render: "narrative" },
  5: { dataKey: "wbsRef", render: "reference" },
  6: { dataKey: "estimationRef", render: "reference" },
  7: { dataKey: "staffingRef", render: "reference" },
  8: { dataKey: "timelineMilestones", render: "milestones" },
  9: { dataKey: "assumptions", render: "assumptions" },
  10: { dataKey: "dependencies", render: "dependencies" },
  11: { dataKey: "riskRegister", render: "riskRegister" },
  12: { dataKey: "raciMatrix", render: "raciMatrix" },
  13: { dataKey: "governanceModel", render: "narrative" },
  14: { dataKey: "acceptanceCriteria", render: "acceptance" },
};

export function SolutionPlan({ onSave, onPendingChange, onPhaseNavigate }: SolutionPlanProps) {
  const [data, setData] = useState<SolutionPlanData | null>(null);
  const [loading, setLoading] = useState(true);
  const [expandedSections, setExpandedSections] = useState<Set<number>>(new Set([1]));
  const [activeSection, setActiveSection] = useState(1);

  const sectionRefs = useRef(new Map<number, HTMLDivElement>());
  const contentRef = useRef<HTMLDivElement>(null);

  const fetchData = useCallback(() => {
    fetch("/api/solution-plan")
      .then((r) => r.json())
      .then((d: SolutionPlanData) => setData(d))
      .catch(() => toast.error("Failed to load solution plan"))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const refetch = useCallback(() => {
    fetchData();
    onSave?.();
  }, [fetchData, onSave]);

  // IntersectionObserver for TOC
  useEffect(() => {
    if (!data) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const num = parseInt(entry.target.id.replace("sp-section-", ""), 10);
            if (!isNaN(num)) setActiveSection(num);
          }
        }
      },
      {
        root: contentRef.current,
        rootMargin: "-20px 0px -60% 0px",
        threshold: 0,
      }
    );

    for (const [, el] of sectionRefs.current) {
      if (el) observer.observe(el);
    }

    return () => observer.disconnect();
  }, [data]);

  function toggleSection(num: number) {
    setExpandedSections((prev) => {
      const next = new Set(prev);
      if (next.has(num)) next.delete(num);
      else next.add(num);
      return next;
    });
  }

  function scrollToSection(num: number) {
    const el = sectionRefs.current.get(num);
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
    // Auto-expand if collapsed
    if (!expandedSections.has(num)) {
      setExpandedSections((prev) => new Set(prev).add(num));
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <p className="text-sm text-muted-foreground">Loading solution plan…</p>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="flex items-center justify-center h-full">
        <p className="text-sm text-muted-foreground">No solution plan data found.</p>
      </div>
    );
  }

  const sections = data.sections;
  const hasEUAIAct = data.euAIAct.length > 0;

  return (
    <div className="flex h-full">
      {/* Mini TOC */}
      <nav className="w-60 shrink-0 border-r border-border bg-white overflow-y-auto" data-testid="sp-toc">
        <div className="p-3">
          <h3 className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-2">Contents</h3>
          <ul className="space-y-0.5">
            {sections.map((sec) => (
              <li key={sec.number}>
                <button
                  type="button"
                  data-testid={`sp-toc-item-${sec.number}`}
                  onClick={() => scrollToSection(sec.number)}
                  className={cn(
                    "w-full text-left px-2 py-1.5 rounded text-xs transition-colors flex items-center gap-2",
                    activeSection === sec.number
                      ? "bg-blue-50 text-blue-700 border-l-2 border-blue-600 font-medium"
                      : "text-muted-foreground hover:bg-muted/50 border-l-2 border-transparent"
                  )}
                >
                  <span className="font-mono text-[10px] w-5 shrink-0 text-center">{sec.number}</span>
                  <span className="truncate">{sec.title}</span>
                  {sec.modifiedBy === "SA" && (
                    <span className="inline-block h-1.5 w-1.5 rounded-full bg-amber-400 shrink-0" />
                  )}
                </button>
              </li>
            ))}
            {hasEUAIAct && (
              <li>
                <button
                  type="button"
                  data-testid="sp-toc-item-99"
                  onClick={() => {
                    const el = sectionRefs.current.get(99);
                    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
                  }}
                  className={cn(
                    "w-full text-left px-2 py-1.5 rounded text-xs transition-colors flex items-center gap-2",
                    activeSection === 99
                      ? "bg-blue-50 text-blue-700 border-l-2 border-blue-600 font-medium"
                      : "text-muted-foreground hover:bg-muted/50 border-l-2 border-transparent"
                  )}
                >
                  <span className="font-mono text-[10px] w-5 shrink-0 text-center">AI</span>
                  <span className="truncate">EU AI Act Compliance</span>
                </button>
              </li>
            )}
          </ul>
        </div>
      </nav>

      {/* Section Content */}
      <div ref={contentRef} className="flex-1 overflow-y-auto">
        <div className="p-6 space-y-3 max-w-5xl">
          {/* Metadata header */}
          <div className="mb-4">
            <h2 className="text-lg font-semibold">{data.metadata.client}</h2>
            <p className="text-sm text-muted-foreground">{data.metadata.opportunity} — v{data.metadata.version}</p>
          </div>

          {/* Sections */}
          {sections.map((sec) => {
            const expanded = expandedSections.has(sec.number);
            const config = SECTION_MAP[sec.number];
            const badgeInfo = TYPE_BADGE_STYLES[sec.type] ?? TYPE_BADGE_STYLES.placeholder;

            return (
              <div
                key={sec.number}
                id={`sp-section-${sec.number}`}
                ref={(el) => { if (el) sectionRefs.current.set(sec.number, el); }}
              >
                <Card>
                  <div
                    className="flex items-center justify-between px-4 py-3 cursor-pointer hover:bg-muted/30 transition-colors"
                    onClick={() => toggleSection(sec.number)}
                  >
                    <div className="flex items-center gap-2">
                      {expanded ? <ChevronDown className="w-4 h-4 text-muted-foreground" /> : <ChevronRight className="w-4 h-4 text-muted-foreground" />}
                      <span className="text-xs font-mono text-muted-foreground">S{sec.number}</span>
                      <span className="text-sm font-medium">{sec.title}</span>
                      <Badge variant="outline" className={cn("text-[10px]", badgeInfo.className)}>
                        {badgeInfo.label}
                      </Badge>
                      {sec.modifiedBy === "SA" && (
                        <span className="inline-block h-2 w-2 rounded-full bg-amber-400" title="SA-modified" />
                      )}
                    </div>
                  </div>
                  {expanded && (
                    <>
                      <Separator />
                      <CardContent className="p-4">
                        {config && renderSection(sec, config, data, refetch, onPendingChange, onPhaseNavigate)}
                      </CardContent>
                    </>
                  )}
                </Card>
              </div>
            );
          })}

          {/* EU AI Act */}
          {hasEUAIAct && (
            <div
              id="sp-section-99"
              ref={(el) => { if (el) sectionRefs.current.set(99, el); }}
            >
              <Card>
                <div
                  className="flex items-center justify-between px-4 py-3 cursor-pointer hover:bg-muted/30 transition-colors"
                  onClick={() => toggleSection(99)}
                >
                  <div className="flex items-center gap-2">
                    {expandedSections.has(99) ? <ChevronDown className="w-4 h-4 text-muted-foreground" /> : <ChevronRight className="w-4 h-4 text-muted-foreground" />}
                    <span className="text-xs font-mono text-muted-foreground">AI</span>
                    <span className="text-sm font-medium">EU AI Act Compliance Mapping</span>
                    <Badge variant="outline" className="text-[10px] bg-gray-100 text-gray-500 border-gray-200">Read-Only</Badge>
                  </div>
                </div>
                {expandedSections.has(99) && (
                  <>
                    <Separator />
                    <CardContent className="p-4">
                      <SectionEUAIAct entries={data.euAIAct} />
                    </CardContent>
                  </>
                )}
              </Card>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function renderSection(
  sec: SPSection,
  config: { dataKey: DataKey; render: string },
  data: SolutionPlanData,
  onRefetch: () => void,
  onPendingChange?: () => void,
  onPhaseNavigate?: (phase: number) => void,
) {
  const sectionData = data[config.dataKey];

  switch (config.render) {
    case "narrative":
      return (
        <SectionNarrative
          sectionNumber={sec.number as 1 | 4 | 13}
          data={sectionData as SolutionPlanData["executiveSummary"]}
          onRefetch={onRefetch}
          onPendingChange={onPendingChange}
        />
      );
    case "scope":
      return (
        <SectionScope
          scope={data.scopeStatement}
          onRefetch={onRefetch}
          onPendingChange={onPendingChange}
        />
      );
    case "reference":
      return (
        <SectionReference
          reference={sectionData as SolutionPlanData["architectureRef"]}
          onPhaseNavigate={onPhaseNavigate}
        />
      );
    case "milestones":
      return (
        <SectionMilestones
          milestones={data.timelineMilestones}
          onRefetch={onRefetch}
          onPendingChange={onPendingChange}
        />
      );
    case "assumptions":
      return (
        <SectionAssumptions
          assumptions={data.assumptions}
          onRefetch={onRefetch}
          onPendingChange={onPendingChange}
        />
      );
    case "dependencies":
      return (
        <SectionDependencies
          dependencies={data.dependencies}
          onRefetch={onRefetch}
          onPendingChange={onPendingChange}
        />
      );
    case "riskRegister":
      return (
        <SectionRiskRegister
          risks={data.riskRegister}
          onRefetch={onRefetch}
          onPendingChange={onPendingChange}
        />
      );
    case "raciMatrix":
      return (
        <SectionRACIMatrix
          raci={data.raciMatrix}
          onRefetch={onRefetch}
          onPendingChange={onPendingChange}
        />
      );
    case "acceptance":
      return (
        <SectionAcceptance
          acceptance={data.acceptanceCriteria}
          onRefetch={onRefetch}
          onPendingChange={onPendingChange}
        />
      );
    default:
      return <p className="text-sm text-muted-foreground">Unknown section type.</p>;
  }
}
