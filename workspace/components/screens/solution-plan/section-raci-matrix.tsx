"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import type { RACIActivity, RACIValue } from "@/lib/data";

interface SectionRACIMatrixProps {
  raci: RACIActivity[];
  onRefetch: () => void;
  onPendingChange?: () => void;
}

const RACI_CYCLE: RACIValue[] = ["R", "A", "C", "I", ""];

const RACI_COLORS: Record<string, string> = {
  R: "bg-blue-100 text-blue-700 border-blue-300",
  A: "bg-red-100 text-red-700 border-red-300",
  C: "bg-amber-100 text-amber-700 border-amber-300",
  I: "bg-gray-100 text-gray-500 border-gray-300",
  "": "bg-white text-muted-foreground border-gray-200",
};

const ROLES = [
  "PM",
  "SA",
  "AI/ML Eng",
  "Data Eng",
  "Prompt Eng",
  "QA",
  "MLOps",
  "BA/PO",
  "Ethics Lead",
  "Client PO",
];

export function SectionRACIMatrix({ raci, onRefetch, onPendingChange }: SectionRACIMatrixProps) {
  const [updating, setUpdating] = useState<string | null>(null);

  // Group activities by phase
  const phases: { phase: string; activities: RACIActivity[] }[] = [];
  const phaseMap = new Map<string, RACIActivity[]>();
  for (const entry of raci) {
    if (!phaseMap.has(entry.phase)) {
      phaseMap.set(entry.phase, []);
      phases.push({ phase: entry.phase, activities: phaseMap.get(entry.phase)! });
    }
    phaseMap.get(entry.phase)!.push(entry);
  }

  async function cycleValue(entry: RACIActivity, role: string) {
    const current = entry.assignments[role] ?? "";
    const currentIdx = RACI_CYCLE.indexOf(current as RACIValue);
    const next = RACI_CYCLE[(currentIdx + 1) % RACI_CYCLE.length];
    const cellKey = `${entry.phase}-${entry.activity}-${role}`;

    setUpdating(cellKey);
    try {
      const res = await fetch("/api/solution-plan/raci", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phase: entry.phase, activity: entry.activity, role, value: next }),
      });
      if (!res.ok) {
        const data = await res.json();
        if (data.error === "Only one Accountable per activity") {
          toast.error(`Only one Accountable allowed — currently ${data.existingA}`);
        } else {
          toast.error(data.error || "Failed to update");
        }
        return;
      }
      onRefetch();
      onPendingChange?.();
    } catch {
      toast.error("Failed to update RACI cell");
    } finally {
      setUpdating(null);
    }
  }

  if (raci.length === 0) {
    return <p className="text-sm text-muted-foreground">No RACI entries.</p>;
  }

  return (
    <div className="space-y-3">
      <h4 className="text-sm font-medium text-foreground">RACI Matrix</h4>
      <div className="overflow-x-auto border rounded-lg" data-testid="raci-grid">
        <table className="w-full text-sm border-collapse">
          <thead>
            <tr className="border-b bg-muted/30">
              <th className="text-left p-2 text-xs font-medium text-muted-foreground sticky left-0 bg-muted/30 min-w-[200px]">
                Activity
              </th>
              {ROLES.map((role) => (
                <th key={role} className="text-center p-1.5 text-[10px] font-medium text-muted-foreground whitespace-nowrap min-w-[60px]">
                  {role}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {phases.map(({ phase, activities }) => (
              <>
                {/* Phase header row */}
                <tr key={`phase-${phase}`} className="bg-slate-100">
                  <td colSpan={ROLES.length + 1} className="p-2 text-xs font-semibold text-slate-700">
                    {phase}
                  </td>
                </tr>
                {activities.map((entry) => (
                  <tr key={`${entry.phase}-${entry.activity}`} className="border-b last:border-0">
                    <td className="p-2 text-xs sticky left-0 bg-white">
                      {entry.activity}
                      {entry.modifiedBy === "SA" && (
                        <span className="inline-block ml-1.5 h-2 w-2 rounded-full bg-amber-400" title="SA-modified" />
                      )}
                    </td>
                    {ROLES.map((role) => {
                      const val = entry.assignments[role] ?? "";
                      const cellKey = `${entry.phase}-${entry.activity}-${role}`;
                      const isUpdating = updating === cellKey;

                      return (
                        <td key={role} className="p-1 text-center">
                          <button
                            type="button"
                            data-testid={`raci-cell-${entry.phase}-${entry.activity}-${role}`}
                            className={cn(
                              "w-10 h-8 rounded border text-xs font-bold cursor-pointer transition-all",
                              "hover:ring-2 hover:ring-blue-300 hover:ring-offset-1",
                              isUpdating && "opacity-50 pointer-events-none",
                              RACI_COLORS[val] || RACI_COLORS[""]
                            )}
                            onClick={() => cycleValue(entry, role)}
                            disabled={isUpdating}
                          >
                            {val || "—"}
                          </button>
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </>
            ))}
          </tbody>
        </table>
      </div>
      <p className="text-[10px] text-muted-foreground">
        Click a cell to cycle: R → A → C → I → empty. Only one Accountable (A) per activity.
      </p>
    </div>
  );
}
