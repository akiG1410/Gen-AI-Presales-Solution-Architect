"use client";

import { useState, useEffect, useCallback } from "react";
import { toast } from "sonner";
import { SectionRiskRegister } from "./solution-plan/section-risk-register";
import { SectionRACIMatrix } from "./solution-plan/section-raci-matrix";
import type { SolutionPlanData } from "@/lib/data";

interface RiskGovernanceProps {
  onSave?: () => void;
  onPendingChange?: () => void;
}

export function RiskGovernance({ onSave, onPendingChange }: RiskGovernanceProps) {
  const [data, setData] = useState<SolutionPlanData | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchData = useCallback(() => {
    fetch("/api/solution-plan")
      .then((r) => r.json())
      .then((d: SolutionPlanData) => setData(d))
      .catch(() => toast.error("Failed to load risk & governance data"))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const refetch = useCallback(() => {
    fetchData();
    onSave?.();
  }, [fetchData, onSave]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <p className="text-sm text-muted-foreground">Loading risk & governance data…</p>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="flex items-center justify-center h-full">
        <p className="text-sm text-muted-foreground">No data found.</p>
      </div>
    );
  }

  return (
    <div className="h-full overflow-y-auto" data-testid="risk-governance-view">
      <div className="p-6 space-y-8 max-w-6xl">
        {/* Risk Register Section */}
        <section>
          <div className="mb-4">
            <h2 className="text-lg font-semibold">Risk Register</h2>
            <p className="text-sm text-muted-foreground">
              Track, score, and mitigate project risks. Click a risk to edit or use the heat map to visualize exposure.
            </p>
          </div>
          <SectionRiskRegister
            risks={data.riskRegister}
            onRefetch={refetch}
            onPendingChange={onPendingChange}
          />
        </section>

        {/* RACI Matrix Section */}
        <section>
          <div className="mb-4">
            <h2 className="text-lg font-semibold">RACI Matrix</h2>
            <p className="text-sm text-muted-foreground">
              Define responsibility assignments across roles. Click a cell to cycle through R, A, C, I values.
            </p>
          </div>
          <SectionRACIMatrix
            raci={data.raciMatrix}
            onRefetch={refetch}
            onPendingChange={onPendingChange}
          />
        </section>
      </div>
    </div>
  );
}
