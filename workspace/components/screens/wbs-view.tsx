"use client";

import { useState, useEffect } from "react";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
  SheetFooter,
} from "@/components/ui/sheet";
import { ChevronDown, ChevronRight, Pencil } from "lucide-react";
import type { EstimationData, WBSPhase } from "@/lib/data";

/* ------------------------------------------------------------------ */
/*  Phase colour palette (9 phases, cycling)                           */
/* ------------------------------------------------------------------ */

const PHASE_COLORS = [
  "bg-blue-500",
  "bg-emerald-500",
  "bg-violet-500",
  "bg-amber-500",
  "bg-rose-500",
  "bg-cyan-500",
  "bg-orange-500",
  "bg-pink-500",
  "bg-teal-500",
];

const PHASE_COLORS_LIGHT = [
  "bg-blue-100 border-blue-200 text-blue-700",
  "bg-emerald-100 border-emerald-200 text-emerald-700",
  "bg-violet-100 border-violet-200 text-violet-700",
  "bg-amber-100 border-amber-200 text-amber-700",
  "bg-rose-100 border-rose-200 text-rose-700",
  "bg-cyan-100 border-cyan-200 text-cyan-700",
  "bg-orange-100 border-orange-200 text-orange-700",
  "bg-pink-100 border-pink-200 text-pink-700",
  "bg-teal-100 border-teal-200 text-teal-700",
];

/* ------------------------------------------------------------------ */
/*  Main component                                                     */
/* ------------------------------------------------------------------ */

interface WBSViewProps {
  onSave?: () => void;
  onPendingChange?: () => void;
}

export function WBSView({ onSave, onPendingChange }: WBSViewProps) {
  const [data, setData] = useState<EstimationData | null>(null);
  const [loading, setLoading] = useState(true);
  const [collapsed, setCollapsed] = useState<Set<string>>(new Set());

  // Edit sheet state
  const [editingPhase, setEditingPhase] = useState<WBSPhase | null>(null);
  const [allocationDraft, setAllocationDraft] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetch("/api/estimation")
      .then((r) => r.json())
      .then((d: EstimationData) => setData(d))
      .catch(() => toast.error("Failed to load estimation data"))
      .finally(() => setLoading(false));
  }, []);

  const toggleCollapse = (id: string) => {
    setCollapsed((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleSave = async () => {
    if (!editingPhase) return;
    const val = Number(allocationDraft);
    if (isNaN(val) || val < 0 || val > 100) {
      toast.error("Allocation must be between 0 and 100");
      return;
    }
    setSaving(true);
    try {
      const res = await fetch(`/api/estimation/wbs/${editingPhase.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ allocationPercent: val }),
      });
      if (res.ok) {
        const result = await res.json();
        setData(result.data);
        setEditingPhase(null);
        toast.success(
          `Updated ${editingPhase.name} allocation to ${val}%`
        );
        onSave?.();
        onPendingChange?.();
      } else {
        toast.error("Failed to save changes");
      }
    } catch {
      toast.error("Failed to save changes");
    } finally {
      setSaving(false);
    }
  };

  /* ---------------------------------------------------------------- */
  /*  Render                                                           */
  /* ---------------------------------------------------------------- */

  return (
    <div className="flex flex-col h-full">
      {/* Metadata Bar */}
      {data?.metadata && (
        <div className="p-4 border-b border-border bg-white">
          <div className="flex items-center gap-3 flex-wrap">
            <Badge variant="outline" className="text-xs">
              {data.wbsPhases.length} Phases
            </Badge>
            <Badge variant="outline" className="text-xs">
              {data.metadata.totalEffort}
            </Badge>
            <span className="text-xs text-muted-foreground ml-auto">
              {data.metadata.engagement} &middot; {data.metadata.date}
            </span>
          </div>
        </div>
      )}

      {/* Scrollable content */}
      <div className="flex-1 overflow-auto p-4 space-y-6">
        {loading ? (
          <div className="flex items-center justify-center h-32 text-sm text-muted-foreground">
            Loading WBS data...
          </div>
        ) : !data ? (
          <div className="flex items-center justify-center h-32 text-sm text-muted-foreground">
            No data found in 05-estimation.md
          </div>
        ) : (
          <>
            {/* ─── Stacked Bar Chart (pure CSS flex) ─── */}
            <Card>
              <div className="p-4 pb-0">
                <h3 className="text-sm font-semibold text-foreground">
                  Allocation Overview
                </h3>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Work breakdown by phase — click a phase card to expand tasks
                </p>
              </div>
              <CardContent className="pt-3">
                {/* Bar */}
                <div className="flex h-8 rounded-md overflow-hidden border">
                  {data.wbsPhases.map((phase, i) => (
                    <div
                      key={phase.id}
                      className={cn(
                        "flex items-center justify-center text-white text-[10px] font-semibold transition-all",
                        PHASE_COLORS[i % PHASE_COLORS.length]
                      )}
                      style={{ width: `${phase.allocationPercent}%` }}
                      title={`${phase.name}: ${phase.allocationPercent}%`}
                    >
                      {phase.allocationPercent >= 5
                        ? `${phase.allocationPercent}%`
                        : ""}
                    </div>
                  ))}
                </div>

                {/* Legend */}
                <div className="flex flex-wrap gap-x-4 gap-y-1 mt-3">
                  {data.wbsPhases.map((phase, i) => (
                    <div
                      key={phase.id}
                      className="flex items-center gap-1.5 text-xs text-muted-foreground"
                    >
                      <span
                        className={cn(
                          "w-2.5 h-2.5 rounded-sm flex-shrink-0",
                          PHASE_COLORS[i % PHASE_COLORS.length]
                        )}
                      />
                      <span className="truncate max-w-[140px]">
                        {phase.name}
                      </span>
                      <span className="tabular-nums font-medium text-foreground">
                        {phase.allocationPercent}%
                      </span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* ─── Phase Cards (collapsible) ─── */}
            <div className="space-y-2">
              {data.wbsPhases.map((phase, i) => {
                const isCollapsed = collapsed.has(phase.id);
                return (
                  <Card key={phase.id}>
                    <div
                      className="flex items-center gap-3 p-3 cursor-pointer select-none group"
                      onClick={() => toggleCollapse(phase.id)}
                      role="button"
                    >
                      {isCollapsed ? (
                        <ChevronRight className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                      ) : (
                        <ChevronDown className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                      )}
                      <span
                        className={cn(
                          "w-2.5 h-2.5 rounded-sm flex-shrink-0",
                          PHASE_COLORS[i % PHASE_COLORS.length]
                        )}
                      />
                      <span className="text-sm font-medium flex-1">
                        Phase {phase.phaseNumber}: {phase.name}
                      </span>
                      <Badge
                        variant="outline"
                        className={cn(
                          "text-[10px] font-semibold tabular-nums",
                          PHASE_COLORS_LIGHT[i % PHASE_COLORS_LIGHT.length]
                        )}
                      >
                        {phase.allocationPercent}%
                      </Badge>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        className="h-7 w-7 p-0 opacity-0 group-hover:opacity-100 transition-opacity"
                        onClick={(e) => {
                          e.stopPropagation();
                          setEditingPhase(phase);
                          setAllocationDraft(
                            String(phase.allocationPercent)
                          );
                        }}
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </Button>
                    </div>

                    {!isCollapsed && (
                      <CardContent className="pt-0 pb-3 pl-12 pr-4">
                        <ul className="space-y-1">
                          {phase.tasks.map((task, ti) => (
                            <li
                              key={ti}
                              className="text-xs text-muted-foreground flex items-start gap-2"
                            >
                              <span className="text-muted-foreground/50 mt-0.5">
                                •
                              </span>
                              {task}
                            </li>
                          ))}
                        </ul>
                      </CardContent>
                    )}
                  </Card>
                );
              })}
            </div>
          </>
        )}
      </div>

      {/* ─── Allocation Edit Sheet ─── */}
      <Sheet
        open={editingPhase !== null}
        onOpenChange={(open) => !open && setEditingPhase(null)}
      >
        <SheetContent className="w-[400px] sm:w-[540px]">
          <SheetHeader>
            <SheetTitle>Edit Phase Allocation</SheetTitle>
            <SheetDescription>
              {editingPhase?.name} — adjust the allocation percentage. Other
              phases will be proportionally normalized to sum to 100%. Changes
              are saved to disk and tracked in the audit log.
            </SheetDescription>
          </SheetHeader>
          {editingPhase && (
            <div className="mt-6 space-y-4">
              <div className="rounded-md bg-muted/30 p-3 text-xs space-y-1">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Phase</span>
                  <span className="font-medium">
                    Phase {editingPhase.phaseNumber}: {editingPhase.name}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">
                    Current Allocation
                  </span>
                  <span className="font-mono tabular-nums">
                    {editingPhase.allocationPercent}%
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Tasks</span>
                  <span>{editingPhase.tasks.length} tasks</span>
                </div>
              </div>

              <div>
                <Label htmlFor="allocation" className="text-xs font-medium">
                  New Allocation (%)
                </Label>
                <Input
                  id="allocation"
                  type="number"
                  min={0}
                  max={100}
                  className="mt-1.5 text-sm"
                  value={allocationDraft}
                  onChange={(e) => setAllocationDraft(e.target.value)}
                />
                <p className="text-[11px] text-muted-foreground mt-1">
                  Remaining phases will scale proportionally to fill 100%.
                </p>
              </div>
            </div>
          )}
          <SheetFooter className="mt-6">
            <Button
              type="button"
              variant="outline"
              onClick={() => setEditingPhase(null)}
            >
              Cancel
            </Button>
            <Button type="button" disabled={saving} onClick={handleSave}>
              {saving ? "Saving..." : "Save"}
            </Button>
          </SheetFooter>
        </SheetContent>
      </Sheet>
    </div>
  );
}
