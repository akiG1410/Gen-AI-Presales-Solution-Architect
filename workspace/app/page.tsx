"use client";

import { useState, useCallback } from "react";
import { AppSidebar } from "@/components/app-sidebar";
import { TopBar } from "@/components/top-bar";
import { TabNavigation, type TabId } from "@/components/tab-navigation";
import { RequirementsTable } from "@/components/screens/requirements-table";
import { ComplianceMatrix } from "@/components/screens/compliance-matrix";
import { WinThemesPanel } from "@/components/screens/win-themes-panel";
import { AssumptionsPanel } from "@/components/screens/assumptions-panel";
import { DocumentsPanel } from "@/components/screens/documents-panel";
import { SWOTPanel } from "@/components/screens/swot-panel";
import { CompetitiveMatrix } from "@/components/screens/competitive-matrix";
import { DealStrategy } from "@/components/screens/deal-strategy";
import { ChallengerPanel } from "@/components/screens/challenger-panel";
import { ComponentMappingTable } from "@/components/screens/component-mapping-table";
import { PatternDistribution } from "@/components/screens/pattern-distribution";
import { ArchitectureOverview } from "@/components/screens/architecture-overview";
import { TechnologySelections } from "@/components/screens/technology-selections";
import { EstimationOverview } from "@/components/screens/estimation-overview";
import { EffortBreakdown } from "@/components/screens/effort-breakdown";
import { WBSView } from "@/components/screens/wbs-view";
import { BudgetPricing } from "@/components/screens/budget-pricing";
import { StaffingMatrix } from "@/components/screens/staffing-matrix";
import { TeamDistribution } from "@/components/screens/team-distribution";
import { Commercials } from "@/components/screens/commercials";
import { SolutionPlan } from "@/components/screens/solution-plan";
import { RiskGovernance } from "@/components/screens/risk-governance";
import { ReviewExport } from "@/components/screens/review-export";
import { StaleBanner } from "@/components/stale-banner";
import { useSyncPoll } from "@/lib/hooks/use-sync-poll";

export default function PSAWorkspace() {
  const [activeTab, setActiveTab] = useState<TabId>("requirements");
  const [activePhase, setActivePhase] = useState(1);
  const [pendingChanges, setPendingChanges] = useState(0);
  const { syncStatus, hasNewData, acknowledgeNewData, rebaseline } = useSyncPoll(10000);

  const stalePhases = syncStatus?.stalePhases ?? [];
  const incrementPending = useCallback(() => setPendingChanges((n) => n + 1), []);
  const handleSave = useCallback(async () => {
    rebaseline();
    setPendingChanges(0);
  }, [rebaseline]);

  // FIX #25 — Navigate to requirement from Win Themes REQ badge
  const [highlightReqId, setHighlightReqId] = useState<string | null>(null);
  const handleNavigateToRequirement = useCallback((reqId: string) => {
    setActiveTab("requirements");
    setHighlightReqId(reqId);
  }, []);
  const clearHighlight = useCallback(() => setHighlightReqId(null), []);

  const handlePhaseChange = useCallback((phase: number) => {
    setActivePhase(phase);
    setActiveTab(phase === 7 ? "solution-plan" : phase === 6 ? "staffing-matrix" : phase === 5 ? "estimation-overview" : phase === 4 ? "architecture-overview" : phase === 3 ? "component-mapping" : phase === 2 ? "swot" : "requirements");
  }, []);

  return (
    <div className="h-screen flex flex-col bg-background">
      {hasNewData && (
        <StaleBanner
          onRefresh={() => window.location.reload()}
          onDismiss={acknowledgeNewData}
        />
      )}

      <div className="flex flex-1 min-h-0">
        {/* Left Sidebar */}
        <AppSidebar stalePhases={stalePhases} activePhase={activePhase} onPhaseChange={handlePhaseChange} />

        {/* Main Content Area */}
        <div className="flex-1 flex flex-col min-w-0">
          {/* Top Bar */}
          <TopBar pendingChanges={pendingChanges} onSave={handleSave} />

          {/* Tab Navigation */}
          <TabNavigation activeTab={activeTab} onTabChange={setActiveTab} activePhase={activePhase} />

          {/* Screen Content */}
          <main className="flex-1 overflow-hidden bg-muted/30">
            {activeTab === "requirements" && (
              <RequirementsTable
                onSave={rebaseline}
                onPendingChange={incrementPending}
                highlightReqId={highlightReqId}
                onClearHighlight={clearHighlight}
              />
            )}
            {activeTab === "compliance" && <ComplianceMatrix onSave={rebaseline} onPendingChange={incrementPending} />}
            {activeTab === "win-themes" && (
              <WinThemesPanel
                onSave={rebaseline}
                onPendingChange={incrementPending}
                onNavigateToRequirement={handleNavigateToRequirement}
              />
            )}
            {activeTab === "assumptions" && <AssumptionsPanel onSave={rebaseline} onPendingChange={incrementPending} />}
            {activeTab === "documents" && <DocumentsPanel onPendingChange={incrementPending} />}
            {activeTab === "swot" && <SWOTPanel onSave={rebaseline} onPendingChange={incrementPending} />}
            {activeTab === "competitive" && <CompetitiveMatrix onSave={rebaseline} onPendingChange={incrementPending} />}
            {activeTab === "deal-strategy" && <DealStrategy onSave={rebaseline} onPendingChange={incrementPending} />}
            {activeTab === "challenger" && <ChallengerPanel onSave={rebaseline} onPendingChange={incrementPending} />}
            {activeTab === "component-mapping" && <ComponentMappingTable onSave={rebaseline} onPendingChange={incrementPending} />}
            {activeTab === "pattern-distribution" && <PatternDistribution />}
            {activeTab === "architecture-overview" && <ArchitectureOverview onSave={rebaseline} onPendingChange={incrementPending} />}
            {activeTab === "technology-selections" && <TechnologySelections onSave={rebaseline} onPendingChange={incrementPending} />}
            {activeTab === "estimation-overview" && <EstimationOverview onSave={rebaseline} onPendingChange={incrementPending} />}
            {activeTab === "effort-breakdown" && <EffortBreakdown onSave={rebaseline} onPendingChange={incrementPending} />}
            {activeTab === "wbs-view" && <WBSView onSave={rebaseline} onPendingChange={incrementPending} />}
            {activeTab === "budget-pricing" && <BudgetPricing onSave={rebaseline} onPendingChange={incrementPending} />}
            {activeTab === "staffing-matrix" && <StaffingMatrix onSave={rebaseline} onPendingChange={incrementPending} />}
            {activeTab === "team-distribution" && <TeamDistribution onSave={rebaseline} onPendingChange={incrementPending} />}
            {activeTab === "commercials" && <Commercials onSave={rebaseline} onPendingChange={incrementPending} />}
            {activeTab === "solution-plan" && <SolutionPlan onSave={rebaseline} onPendingChange={incrementPending} onPhaseNavigate={handlePhaseChange} />}
            {activeTab === "risk-governance" && <RiskGovernance onSave={rebaseline} onPendingChange={incrementPending} />}
            {activeTab === "review-export" && <ReviewExport onSave={rebaseline} onPendingChange={incrementPending} />}
          </main>
        </div>
      </div>
    </div>
  );
}
