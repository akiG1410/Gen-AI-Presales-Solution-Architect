"use client";

import { cn } from "@/lib/utils";

// Phase 1 tabs
export type Phase1TabId = "requirements" | "compliance" | "win-themes" | "assumptions" | "documents";
// Phase 2 tabs
export type Phase2TabId = "swot" | "competitive" | "deal-strategy" | "challenger";
// Phase 3 tabs
export type Phase3TabId = "component-mapping" | "pattern-distribution";
// Phase 4 tabs
export type Phase4TabId = "architecture-overview" | "technology-selections";
// Phase 5 tabs
export type Phase5TabId = "estimation-overview" | "effort-breakdown" | "wbs-view" | "budget-pricing";
// Phase 6 tabs
export type Phase6TabId = "staffing-matrix" | "team-distribution" | "commercials";
// Phase 7 tabs
export type Phase7TabId = "solution-plan" | "risk-governance" | "review-export";
// Union
export type TabId = Phase1TabId | Phase2TabId | Phase3TabId | Phase4TabId | Phase5TabId | Phase6TabId | Phase7TabId;

interface Tab {
  id: TabId;
  label: string;
}

const phase1Tabs: Tab[] = [
  { id: "requirements", label: "Requirements" },
  { id: "compliance", label: "Compliance Matrix" },
  { id: "win-themes", label: "Win Themes" },
  { id: "assumptions", label: "Assumptions" },
  { id: "documents", label: "Documents" },
];

const phase2Tabs: Tab[] = [
  { id: "swot", label: "SWOT Analysis" },
  { id: "competitive", label: "Competitive Matrix" },
  { id: "deal-strategy", label: "Deal Strategy" },
  { id: "challenger", label: "Challenger Narrative" },
];

const phase3Tabs: Tab[] = [
  { id: "component-mapping", label: "Component Mapping" },
  { id: "pattern-distribution", label: "Pattern Distribution" },
];

const phase4Tabs: Tab[] = [
  { id: "architecture-overview", label: "Architecture Overview" },
  { id: "technology-selections", label: "Technology Selections" },
];

const phase5Tabs: Tab[] = [
  { id: "estimation-overview", label: "Estimation Overview" },
  { id: "effort-breakdown", label: "Effort Breakdown" },
  { id: "wbs-view", label: "WBS View" },
  { id: "budget-pricing", label: "Budget & Pricing" },
];

const phase6Tabs: Tab[] = [
  { id: "staffing-matrix", label: "Staffing Matrix" },
  { id: "team-distribution", label: "Team Distribution" },
  { id: "commercials", label: "Commercials" },
];

const phase7Tabs: Tab[] = [
  { id: "solution-plan", label: "Solution Plan" },
  { id: "risk-governance", label: "Risk & Governance" },
  { id: "review-export", label: "Review & Export" },
];

interface TabNavigationProps {
  activeTab: TabId;
  onTabChange: (tab: TabId) => void;
  activePhase?: number;
  className?: string;
}

export function TabNavigation({ activeTab, onTabChange, activePhase = 1, className }: TabNavigationProps) {
  const tabs = activePhase === 7 ? phase7Tabs : activePhase === 6 ? phase6Tabs : activePhase === 5 ? phase5Tabs : activePhase === 4 ? phase4Tabs : activePhase === 3 ? phase3Tabs : activePhase === 2 ? phase2Tabs : phase1Tabs;

  return (
    <div className={cn("border-b border-border bg-white", className)}>
      <nav className="flex gap-0 px-4">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => onTabChange(tab.id)}
            className={cn(
              "px-4 py-3 text-sm font-medium border-b-2 transition-colors",
              activeTab === tab.id
                ? "border-[#2563EB] text-[#2563EB]"
                : "border-transparent text-muted-foreground hover:text-foreground hover:border-border"
            )}
          >
            {tab.label}
          </button>
        ))}
      </nav>
    </div>
  );
}
