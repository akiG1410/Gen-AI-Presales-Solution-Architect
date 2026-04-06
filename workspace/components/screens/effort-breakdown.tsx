"use client";

import { useState, useEffect } from "react";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
  SheetFooter,
} from "@/components/ui/sheet";
import { Pencil } from "lucide-react";
import type {
  EstimationData,
  AdjustmentMultiplier,
  AdjustmentLevel,
  EffortEntry,
} from "@/lib/data";

/* ------------------------------------------------------------------ */
/*  Constants                                                          */
/* ------------------------------------------------------------------ */

const LEVELS: AdjustmentLevel[] = ["Low", "Nominal", "High", "Very High"];

const LEVEL_COLORS: Record<AdjustmentLevel, string> = {
  Low: "bg-green-100 text-green-700 border-green-200",
  Nominal: "bg-blue-100 text-blue-700 border-blue-200",
  High: "bg-amber-100 text-amber-700 border-amber-200",
  "Very High": "bg-red-100 text-red-700 border-red-200",
};

const LEVEL_MULTIPLIER_DEFAULTS: Record<AdjustmentLevel, number> = {
  Low: 0.8,
  Nominal: 1.0,
  High: 1.3,
  "Very High": 1.6,
};

/* ------------------------------------------------------------------ */
/*  Main component                                                     */
/* ------------------------------------------------------------------ */

interface EffortBreakdownProps {
  onSave?: () => void;
  onPendingChange?: () => void;
}

export function EffortBreakdown({
  onSave,
  onPendingChange,
}: EffortBreakdownProps) {
  const [data, setData] = useState<EstimationData | null>(null);
  const [loading, setLoading] = useState(true);

  // Multiplier rationale edit sheet
  const [editingMultiplier, setEditingMultiplier] =
    useState<AdjustmentMultiplier | null>(null);
  const [multiplierDraft, setMultiplierDraft] = useState({ rationale: "" });
  const [savingMultiplier, setSavingMultiplier] = useState(false);

  // Effort entry edit sheet
  const [editingEffort, setEditingEffort] = useState<EffortEntry | null>(null);
  const [effortDraft, setEffortDraft] = useState({
    saOverridePD: "" as string,
    notes: "",
  });
  const [savingEffort, setSavingEffort] = useState(false);

  useEffect(() => {
    fetch("/api/estimation")
      .then((r) => r.json())
      .then((d: EstimationData) => setData(d))
      .catch(() => toast.error("Failed to load estimation data"))
      .finally(() => setLoading(false));
  }, []);

  /* ---------------------------------------------------------------- */
  /*  Multiplier level click — optimistic update + async PUT           */
  /* ---------------------------------------------------------------- */

  const handleLevelClick = async (
    multiplier: AdjustmentMultiplier,
    newLevel: AdjustmentLevel
  ) => {
    if (!data || newLevel === multiplier.level) return;

    const newMultiplierValue = LEVEL_MULTIPLIER_DEFAULTS[newLevel];

    // Optimistic: update local state immediately
    const updatedMultipliers = data.adjustmentMultipliers.map((m) =>
      m.id === multiplier.id
        ? { ...m, level: newLevel, multiplier: newMultiplierValue, modifiedBy: "SA" as const }
        : m
    );

    // Recompute adjustment product optimistically
    const adjustmentProduct =
      Math.round(
        updatedMultipliers.reduce((prod, m) => prod * m.multiplier, 1) * 100
      ) / 100;
    const compositeMultiplier =
      Math.round(
        data.baseComplexityMultiplier * adjustmentProduct * 100
      ) / 100;

    setData({
      ...data,
      adjustmentMultipliers: updatedMultipliers,
      compositeMultiplier: {
        complexityMultiplier: data.baseComplexityMultiplier,
        adjustmentProduct,
        compositeMultiplier,
      },
    });
    onPendingChange?.();

    // Async PUT
    try {
      const res = await fetch(`/api/estimation/multipliers/${multiplier.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          level: newLevel,
          multiplier: newMultiplierValue,
          rationale: multiplier.rationale,
        }),
      });
      if (res.ok) {
        const result = await res.json();
        setData(result.data);
        toast.success(`Updated ${multiplier.factor} to ${newLevel}`);
        onSave?.();
      } else {
        toast.error("Failed to save multiplier change");
        // Revert — refetch
        const refetch = await fetch("/api/estimation");
        if (refetch.ok) setData(await refetch.json());
      }
    } catch {
      toast.error("Failed to save multiplier change");
      const refetch = await fetch("/api/estimation");
      if (refetch.ok) setData(await refetch.json());
    }
  };

  /* ---------------------------------------------------------------- */
  /*  Multiplier rationale save                                        */
  /* ---------------------------------------------------------------- */

  const handleSaveMultiplierRationale = async () => {
    if (!editingMultiplier) return;
    setSavingMultiplier(true);
    try {
      const res = await fetch(
        `/api/estimation/multipliers/${editingMultiplier.id}`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            level: editingMultiplier.level,
            multiplier: editingMultiplier.multiplier,
            rationale: multiplierDraft.rationale,
          }),
        }
      );
      if (res.ok) {
        const result = await res.json();
        setData(result.data);
        setEditingMultiplier(null);
        toast.success(`Updated ${editingMultiplier.factor} rationale`);
        onSave?.();
        onPendingChange?.();
      } else {
        toast.error("Failed to save changes");
      }
    } catch {
      toast.error("Failed to save changes");
    } finally {
      setSavingMultiplier(false);
    }
  };

  /* ---------------------------------------------------------------- */
  /*  Effort entry save                                                */
  /* ---------------------------------------------------------------- */

  const handleSaveEffort = async () => {
    if (!editingEffort) return;
    setSavingEffort(true);
    try {
      const override =
        effortDraft.saOverridePD.trim() === ""
          ? null
          : Number(effortDraft.saOverridePD);
      const res = await fetch(`/api/estimation/effort/${editingEffort.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          saOverridePD: override,
          notes: effortDraft.notes,
        }),
      });
      if (res.ok) {
        const result = await res.json();
        setData(result.data);
        setEditingEffort(null);
        toast.success(`Updated ${editingEffort.taskCategory}`);
        onSave?.();
        onPendingChange?.();
      } else {
        toast.error("Failed to save changes");
      }
    } catch {
      toast.error("Failed to save changes");
    } finally {
      setSavingEffort(false);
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
              {data.metadata.totalEffort}
            </Badge>
            <Badge
              variant="outline"
              className={cn(
                "text-xs",
                data.metadata.status === "Draft"
                  ? "bg-amber-50 text-amber-700 border-amber-200"
                  : "bg-green-50 text-green-700 border-green-200"
              )}
            >
              {data.metadata.status}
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
            Loading estimation data...
          </div>
        ) : !data ? (
          <div className="flex items-center justify-center h-32 text-sm text-muted-foreground">
            No data found in 05-estimation.md
          </div>
        ) : (
          <>
            {/* ─── Section 1: Adjustment Multipliers Panel ─── */}
            <Card>
              <div className="p-4 pb-0">
                <h3 className="text-sm font-semibold text-foreground">
                  Adjustment Multipliers
                </h3>
                <p className="text-xs text-muted-foreground mt-0.5">
                  6 factors influencing effort — click a level to change, edit
                  icon for rationale
                </p>
              </div>
              <CardContent className="pt-3">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                  {data.adjustmentMultipliers.map((m) => (
                    <div
                      key={m.id}
                      className="rounded-lg border p-3 space-y-2 group relative"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold text-foreground">
                          {m.factor}
                        </span>
                        <div className="flex items-center gap-1.5">
                          <span className="text-xs font-mono tabular-nums text-muted-foreground">
                            {m.multiplier}×
                          </span>
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            className="h-6 w-6 p-0 opacity-0 group-hover:opacity-100 transition-opacity"
                            onClick={() => {
                              setEditingMultiplier(m);
                              setMultiplierDraft({ rationale: m.rationale });
                            }}
                          >
                            <Pencil className="w-3 h-3" />
                          </Button>
                        </div>
                      </div>

                      {/* Segmented level buttons */}
                      <div className="flex gap-1">
                        {LEVELS.map((level) => (
                          <button
                            key={level}
                            type="button"
                            onClick={() => handleLevelClick(m, level)}
                            className={cn(
                              "flex-1 text-[10px] font-medium py-1 px-1 rounded transition-colors border",
                              m.level === level
                                ? LEVEL_COLORS[level]
                                : "bg-muted/30 text-muted-foreground border-transparent hover:bg-muted/60"
                            )}
                          >
                            {level === "Very High" ? "V.High" : level}
                          </button>
                        ))}
                      </div>

                      {/* Rationale preview */}
                      <p className="text-[11px] text-muted-foreground leading-tight line-clamp-2">
                        {m.rationale}
                      </p>

                      {/* Source badge */}
                      <Badge
                        variant="outline"
                        className={cn(
                          "text-[10px]",
                          m.modifiedBy === "SA"
                            ? "bg-blue-50 text-blue-700 border-blue-200"
                            : "bg-gray-50 text-gray-500 border-gray-200"
                        )}
                      >
                        {m.modifiedBy}
                      </Badge>
                    </div>
                  ))}
                </div>

                {/* Adjustment product summary */}
                <div className="mt-3 rounded-md bg-muted/30 p-3 flex items-center justify-between">
                  <span className="text-xs text-muted-foreground">
                    Adjustment Product
                  </span>
                  <span className="text-sm font-semibold tabular-nums">
                    {data.compositeMultiplier.adjustmentProduct}×
                  </span>
                </div>
              </CardContent>
            </Card>

            {/* ─── Section 2: Effort Breakdown Table ─── */}
            <Card>
              <div className="p-4 pb-0">
                <h3 className="text-sm font-semibold text-foreground">
                  Effort Breakdown
                </h3>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Task-level effort estimates — click edit to set SA override
                </p>
              </div>
              <CardContent className="pt-3">
                <div className="rounded-md border">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className="text-xs">Task Category</TableHead>
                        <TableHead className="text-xs text-right w-[80px]">
                          Min PD
                        </TableHead>
                        <TableHead className="text-xs text-right w-[80px]">
                          Max PD
                        </TableHead>
                        <TableHead className="text-xs text-right w-[100px]">
                          SA Override
                        </TableHead>
                        <TableHead className="text-xs w-[60px]">Phase %</TableHead>
                        <TableHead className="text-xs">Notes</TableHead>
                        <TableHead className="text-xs w-[60px] text-center">
                          Source
                        </TableHead>
                        <TableHead className="text-xs w-[40px]" />
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {data.effortEntries.map((e) => (
                        <TableRow key={e.id} className="group">
                          <TableCell className="text-xs font-medium">
                            {e.taskCategory}
                          </TableCell>
                          <TableCell className="text-xs text-right tabular-nums">
                            {e.minPD}
                          </TableCell>
                          <TableCell className="text-xs text-right tabular-nums">
                            {e.maxPD}
                          </TableCell>
                          <TableCell className="text-xs text-right tabular-nums">
                            {e.saOverridePD !== null ? (
                              <span className="flex items-center justify-end gap-1.5">
                                {e.saOverridePD}
                                <Badge
                                  variant="outline"
                                  className="text-[10px] bg-blue-50 text-blue-700 border-blue-200"
                                >
                                  SA
                                </Badge>
                              </span>
                            ) : (
                              <span className="text-muted-foreground">—</span>
                            )}
                          </TableCell>
                          <TableCell className="text-xs text-muted-foreground">
                            {e.phasePercent}
                          </TableCell>
                          <TableCell className="text-xs text-muted-foreground max-w-[200px] truncate">
                            {e.notes}
                          </TableCell>
                          <TableCell className="text-center">
                            <Badge
                              variant="outline"
                              className={cn(
                                "text-[10px]",
                                e.modifiedBy === "SA"
                                  ? "bg-blue-50 text-blue-700 border-blue-200"
                                  : "bg-gray-50 text-gray-500 border-gray-200"
                              )}
                            >
                              {e.modifiedBy}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              className="h-7 w-7 p-0 opacity-0 group-hover:opacity-100 transition-opacity"
                              onClick={() => {
                                setEditingEffort(e);
                                setEffortDraft({
                                  saOverridePD:
                                    e.saOverridePD !== null
                                      ? String(e.saOverridePD)
                                      : "",
                                  notes: e.notes,
                                });
                              }}
                            >
                              <Pencil className="w-3.5 h-3.5" />
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}

                      {/* Summary rows */}
                      <TableRow className="bg-muted/30">
                        <TableCell className="text-xs font-semibold">
                          Base Range
                        </TableCell>
                        <TableCell className="text-xs text-right font-semibold tabular-nums">
                          {data.effortTotals.baseMin}
                        </TableCell>
                        <TableCell className="text-xs text-right font-semibold tabular-nums">
                          {data.effortTotals.baseMax}
                        </TableCell>
                        <TableCell colSpan={5} />
                      </TableRow>
                      <TableRow className="bg-muted/30">
                        <TableCell className="text-xs font-semibold">
                          SA Adjusted Total
                        </TableCell>
                        <TableCell colSpan={2} />
                        <TableCell className="text-xs text-right font-semibold tabular-nums">
                          {data.effortTotals.saAdjustedTotal}
                        </TableCell>
                        <TableCell colSpan={4} />
                      </TableRow>
                      <TableRow className="bg-muted/30">
                        <TableCell className="text-xs font-semibold">
                          Contingency ({data.effortTotals.contingencyPercent}%)
                        </TableCell>
                        <TableCell colSpan={2} />
                        <TableCell className="text-xs text-right font-semibold tabular-nums">
                          +{data.effortTotals.contingencyPD}
                        </TableCell>
                        <TableCell colSpan={4} />
                      </TableRow>
                      <TableRow className="bg-muted/50 border-t-2">
                        <TableCell className="text-xs font-bold">
                          Grand Total
                        </TableCell>
                        <TableCell colSpan={2} />
                        <TableCell className="text-xs text-right font-bold tabular-nums">
                          {data.effortTotals.grandTotal} PD
                        </TableCell>
                        <TableCell colSpan={4} />
                      </TableRow>
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>
          </>
        )}
      </div>

      {/* ─── Multiplier Rationale Edit Sheet ─── */}
      <Sheet
        open={editingMultiplier !== null}
        onOpenChange={(open) => !open && setEditingMultiplier(null)}
      >
        <SheetContent className="w-[400px] sm:w-[540px]">
          <SheetHeader>
            <SheetTitle>Edit Multiplier Rationale</SheetTitle>
            <SheetDescription>
              {editingMultiplier?.factor} — update the rationale for this
              adjustment factor. Changes are saved to disk and tracked in the
              audit log.
            </SheetDescription>
          </SheetHeader>
          {editingMultiplier && (
            <div className="mt-6 space-y-4">
              <div className="rounded-md bg-muted/30 p-3 text-xs space-y-1">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Level</span>
                  <Badge
                    variant="outline"
                    className={cn(
                      "text-[10px]",
                      LEVEL_COLORS[editingMultiplier.level]
                    )}
                  >
                    {editingMultiplier.level}
                  </Badge>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Multiplier</span>
                  <span className="font-mono tabular-nums">
                    {editingMultiplier.multiplier}×
                  </span>
                </div>
              </div>
              <div>
                <Label htmlFor="multiplier-rationale" className="text-xs font-medium">
                  Rationale
                </Label>
                <Textarea
                  id="multiplier-rationale"
                  className="mt-1.5 text-sm"
                  rows={4}
                  value={multiplierDraft.rationale}
                  onChange={(e) =>
                    setMultiplierDraft({ rationale: e.target.value })
                  }
                />
              </div>
            </div>
          )}
          <SheetFooter className="mt-6">
            <Button
              type="button"
              variant="outline"
              onClick={() => setEditingMultiplier(null)}
            >
              Cancel
            </Button>
            <Button
              type="button"
              disabled={savingMultiplier}
              onClick={handleSaveMultiplierRationale}
            >
              {savingMultiplier ? "Saving..." : "Save"}
            </Button>
          </SheetFooter>
        </SheetContent>
      </Sheet>

      {/* ─── Effort Entry Edit Sheet ─── */}
      <Sheet
        open={editingEffort !== null}
        onOpenChange={(open) => !open && setEditingEffort(null)}
      >
        <SheetContent className="w-[400px] sm:w-[540px]">
          <SheetHeader>
            <SheetTitle>Edit Effort Entry</SheetTitle>
            <SheetDescription>
              {editingEffort?.taskCategory} — set an SA override and update
              notes. Changes are saved to disk and tracked in the audit log.
            </SheetDescription>
          </SheetHeader>
          {editingEffort && (
            <div className="mt-6 space-y-4">
              {/* Read-only context */}
              <div className="rounded-md bg-muted/30 p-3 text-xs space-y-1">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Agent Range</span>
                  <span className="font-mono tabular-nums">
                    {editingEffort.minPD} – {editingEffort.maxPD} PD
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Midpoint</span>
                  <span className="font-mono tabular-nums">
                    {Math.round(
                      (editingEffort.minPD + editingEffort.maxPD) / 2
                    )}{" "}
                    PD
                  </span>
                </div>
              </div>

              <div>
                <Label htmlFor="sa-override" className="text-xs font-medium">
                  SA Override (PD)
                </Label>
                <Input
                  id="sa-override"
                  type="number"
                  className="mt-1.5 text-sm"
                  placeholder="Leave empty to use midpoint"
                  value={effortDraft.saOverridePD}
                  onChange={(e) =>
                    setEffortDraft((prev) => ({
                      ...prev,
                      saOverridePD: e.target.value,
                    }))
                  }
                />
                <p className="text-[11px] text-muted-foreground mt-1">
                  Leave blank to clear the override and use the agent midpoint.
                </p>
              </div>

              <div>
                <Label htmlFor="effort-notes" className="text-xs font-medium">
                  Notes
                </Label>
                <Textarea
                  id="effort-notes"
                  className="mt-1.5 text-sm"
                  rows={3}
                  value={effortDraft.notes}
                  onChange={(e) =>
                    setEffortDraft((prev) => ({
                      ...prev,
                      notes: e.target.value,
                    }))
                  }
                />
              </div>
            </div>
          )}
          <SheetFooter className="mt-6">
            <Button
              type="button"
              variant="outline"
              onClick={() => setEditingEffort(null)}
            >
              Cancel
            </Button>
            <Button
              type="button"
              disabled={savingEffort}
              onClick={handleSaveEffort}
            >
              {savingEffort ? "Saving..." : "Save"}
            </Button>
          </SheetFooter>
        </SheetContent>
      </Sheet>
    </div>
  );
}
