"use client";

import { useState, useEffect } from "react";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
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
import { ComplexityRadar } from "@/components/charts/complexity-radar";
import type {
  EstimationData,
  ComplexityScore,
} from "@/lib/data";

/* ------------------------------------------------------------------ */
/*  Score → colour helpers                                             */
/* ------------------------------------------------------------------ */

const SCORE_COLORS: Record<number, string> = {
  1: "bg-green-100 text-green-700 border-green-200",
  2: "bg-blue-100 text-blue-700 border-blue-200",
  3: "bg-amber-100 text-amber-700 border-amber-200",
  4: "bg-red-100 text-red-700 border-red-200",
};

function ScoreBadge({ score }: { score: number }) {
  return (
    <Badge
      variant="outline"
      className={cn("text-xs font-semibold tabular-nums", SCORE_COLORS[score] ?? "")}
    >
      {score}
    </Badge>
  );
}

function TierBadge({ tier }: { tier: string }) {
  const styles: Record<string, string> = {
    Simple: "bg-green-100 text-green-700 border-green-200",
    Medium: "bg-blue-100 text-blue-700 border-blue-200",
    Complex: "bg-amber-100 text-amber-700 border-amber-200",
    "Very Complex": "bg-red-100 text-red-700 border-red-200",
  };
  return (
    <Badge variant="outline" className={cn("text-xs", styles[tier] ?? "")}>
      {tier}
    </Badge>
  );
}

/* ------------------------------------------------------------------ */
/*  Hardcoded anchor definitions for 2×2 score selector                */
/* ------------------------------------------------------------------ */

const DIMENSION_ANCHORS: Record<string, Record<number, string>> = {
  "Data Sources": {
    1: "1–2 clean, structured sources",
    2: "3–5 sources, mostly structured",
    3: "5–8 sources, mixed formats, some legacy",
    4: "8+ sources, unstructured, legacy mainframe",
  },
  "Model Approach": {
    1: "Single off-the-shelf model, no tuning",
    2: "Single model with prompt engineering",
    3: "Multi-model pipeline, some fine-tuning",
    4: "Custom models, multi-agent, extensive tuning",
  },
  Integration: {
    1: "Standalone app, no integrations",
    2: "1–2 API integrations",
    3: "3–5 systems, SSO + RBAC required",
    4: "Enterprise-wide, mainframe + real-time",
  },
  Compliance: {
    1: "No regulatory requirements",
    2: "Basic data privacy (GDPR-like)",
    3: "Industry-specific (HIPAA, SOX)",
    4: "Multiple frameworks + audit trail required",
  },
  Evaluation: {
    1: "Basic accuracy checks",
    2: "Standard test suites",
    3: "Red-teaming + bias testing",
    4: "Continuous eval, adversarial, domain-specific",
  },
  "User Impact": {
    1: "< 50 internal users",
    2: "50–500 users, single department",
    3: "500–5,000 users, cross-department",
    4: "5,000+ users or external-facing",
  },
  Autonomy: {
    1: "Fully human-driven, AI as assistant",
    2: "AI suggests, human approves all",
    3: "AI acts on routine, human on exceptions",
    4: "Fully autonomous with oversight",
  },
};

/* ------------------------------------------------------------------ */
/*  Main component                                                     */
/* ------------------------------------------------------------------ */

interface EstimationOverviewProps {
  onSave?: () => void;
  onPendingChange?: () => void;
}

export function EstimationOverview({
  onSave,
  onPendingChange,
}: EstimationOverviewProps) {
  const [data, setData] = useState<EstimationData | null>(null);
  const [loading, setLoading] = useState(true);

  // Sheet editing state
  const [editingScore, setEditingScore] = useState<ComplexityScore | null>(null);
  const [editDraft, setEditDraft] = useState({ score: 1, rationale: "" });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetch("/api/estimation")
      .then((r) => r.json())
      .then((d: EstimationData) => setData(d))
      .catch(() => toast.error("Failed to load estimation data"))
      .finally(() => setLoading(false));
  }, []);

  const handleOpenEdit = (cs: ComplexityScore) => {
    setEditingScore(cs);
    setEditDraft({ score: cs.score, rationale: cs.rationale });
  };

  const handleSave = async () => {
    if (!editingScore) return;
    setSaving(true);
    try {
      const tierMap: Record<number, string> = {
        1: "Simple",
        2: "Medium",
        3: "Complex",
        4: "Very Complex",
      };
      const res = await fetch(`/api/estimation/complexity/${editingScore.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          score: editDraft.score,
          tier: tierMap[editDraft.score],
          rationale: editDraft.rationale,
        }),
      });
      if (res.ok) {
        const result = await res.json();
        setData(result.data);
        setEditingScore(null);
        toast.success(`Updated ${editingScore.dimension} complexity score`);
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
            <TierBadge tier={data.metadata.complexityTier} />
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
            {/* ─── Section 1: Quick Reference ─── */}
            <Card>
              <div className="p-4 pb-0">
                <h3 className="text-sm font-semibold text-foreground">
                  Quick Reference
                </h3>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Engagement sizing benchmarks
                </p>
              </div>
              <CardContent className="pt-3">
                <div className="rounded-md border">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className="text-xs">Scope</TableHead>
                        <TableHead className="text-xs">Duration</TableHead>
                        <TableHead className="text-xs">Effort (PD)</TableHead>
                        <TableHead className="text-xs">Budget</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {data.quickRef.map((row, i) => (
                        <TableRow
                          key={i}
                          className={cn(
                            row.thisDeal &&
                              "bg-green-50 font-medium"
                          )}
                        >
                          <TableCell className="text-xs">
                            {row.scope}
                            {row.thisDeal && (
                              <Badge
                                variant="outline"
                                className="ml-2 text-[10px] bg-green-100 text-green-700 border-green-200"
                              >
                                This Deal
                              </Badge>
                            )}
                          </TableCell>
                          <TableCell className="text-xs">{row.duration}</TableCell>
                          <TableCell className="text-xs">{row.effortRange}</TableCell>
                          <TableCell className="text-xs">{row.budgetRange}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>

            {/* ─── Section 2: Complexity Radar ─── */}
            <Card>
              <div className="p-4 pb-0">
                <h3 className="text-sm font-semibold text-foreground">
                  Complexity Profile
                </h3>
                <p className="text-xs text-muted-foreground mt-0.5">
                  7-dimension radar visualization
                </p>
              </div>
              <CardContent className="pt-3">
                <div className="flex flex-col lg:flex-row items-center lg:items-start gap-6">
                  <div className="w-full max-w-[400px]" data-testid="complexity-radar">
                    <ComplexityRadar scores={data.complexityScores} />
                  </div>
                  <div className="flex-1 space-y-3">
                    <div className="rounded-lg border p-4">
                      <p className="text-xs text-muted-foreground">Overall Tier</p>
                      <div className="mt-1 flex items-center gap-2">
                        <TierBadge tier={data.overallTier} />
                        <span className="text-sm font-medium">
                          Avg Score: {data.averageScore.toFixed(1)}
                        </span>
                      </div>
                    </div>
                    <div className="rounded-lg border p-4">
                      <p className="text-xs text-muted-foreground">Base Multiplier</p>
                      <p className="text-2xl font-bold tabular-nums mt-1">
                        {data.baseComplexityMultiplier}×
                      </p>
                    </div>
                    <div className="rounded-lg border p-4">
                      <p className="text-xs text-muted-foreground">Composite Multiplier</p>
                      <p className="text-2xl font-bold tabular-nums mt-1">
                        {data.compositeMultiplier.compositeMultiplier}×
                      </p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* ─── Section 3: Complexity Scoring ─── */}
            <Card>
              <div className="p-4 pb-0">
                <h3 className="text-sm font-semibold text-foreground">
                  Complexity Scoring
                </h3>
                <p className="text-xs text-muted-foreground mt-0.5">
                  7-dimension assessment — click the edit icon to adjust
                </p>
              </div>
              <CardContent className="pt-3">
                <div className="rounded-md border">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className="text-xs w-[180px]">Dimension</TableHead>
                        <TableHead className="text-xs text-center w-[60px]">Score</TableHead>
                        <TableHead className="text-xs w-[100px]">Tier</TableHead>
                        <TableHead className="text-xs">Rationale</TableHead>
                        <TableHead className="text-xs w-[60px] text-center">Source</TableHead>
                        <TableHead className="text-xs w-[40px]" />
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {data.complexityScores.map((cs) => (
                        <TableRow key={cs.id} className="group">
                          <TableCell className="text-xs font-medium">
                            {cs.dimension}
                          </TableCell>
                          <TableCell className="text-center">
                            <ScoreBadge score={cs.score} />
                          </TableCell>
                          <TableCell>
                            <TierBadge tier={cs.tier} />
                          </TableCell>
                          <TableCell className="text-xs text-muted-foreground max-w-[300px] truncate">
                            {cs.rationale}
                          </TableCell>
                          <TableCell className="text-center">
                            <Badge
                              variant="outline"
                              className={cn(
                                "text-[10px]",
                                cs.modifiedBy === "SA"
                                  ? "bg-blue-50 text-blue-700 border-blue-200"
                                  : "bg-gray-50 text-gray-500 border-gray-200"
                              )}
                            >
                              {cs.modifiedBy}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              className="h-7 w-7 p-0 opacity-0 group-hover:opacity-100 transition-opacity"
                              onClick={() => handleOpenEdit(cs)}
                            >
                              <Pencil className="w-3.5 h-3.5" />
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                      {/* Average summary row */}
                      <TableRow className="bg-muted/30 font-medium">
                        <TableCell className="text-xs font-semibold">
                          Average
                        </TableCell>
                        <TableCell className="text-center">
                          <Badge
                            variant="outline"
                            className="text-xs font-semibold tabular-nums"
                          >
                            {data.averageScore.toFixed(1)}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <TierBadge tier={data.overallTier} />
                        </TableCell>
                        <TableCell
                          colSpan={3}
                          className="text-xs text-muted-foreground"
                        >
                          Base complexity multiplier: {data.baseComplexityMultiplier}×
                        </TableCell>
                      </TableRow>
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>

            {/* ─── Section 4: Composite Formula Display ─── */}
            <Card>
              <div className="p-4 pb-0">
                <h3 className="text-sm font-semibold text-foreground">
                  Composite Multiplier
                </h3>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Complexity × Adjustment Product = Composite
                </p>
              </div>
              <CardContent className="pt-3">
                <div className="flex items-center gap-2 mb-4 text-sm text-muted-foreground font-mono">
                  <span>{data.compositeMultiplier.complexityMultiplier}×</span>
                  <span className="text-foreground">×</span>
                  <span>{data.compositeMultiplier.adjustmentProduct}×</span>
                  <span className="text-foreground">=</span>
                  <span className="font-semibold text-foreground">
                    {data.compositeMultiplier.compositeMultiplier}×
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-4">
                  <div className="rounded-lg border p-4 text-center">
                    <p className="text-2xl font-bold tabular-nums">
                      {data.compositeMultiplier.complexityMultiplier}×
                    </p>
                    <p className="text-xs text-muted-foreground mt-1">
                      Complexity Multiplier
                    </p>
                  </div>
                  <div className="rounded-lg border p-4 text-center">
                    <p className="text-2xl font-bold tabular-nums">
                      {data.compositeMultiplier.adjustmentProduct}×
                    </p>
                    <p className="text-xs text-muted-foreground mt-1">
                      Adjustment Product
                    </p>
                  </div>
                  <div className="rounded-lg border p-4 text-center bg-muted/30">
                    <p className="text-2xl font-bold tabular-nums">
                      {data.compositeMultiplier.compositeMultiplier}×
                    </p>
                    <p className="text-xs text-muted-foreground mt-1">
                      Composite Multiplier
                    </p>
                  </div>
                </div>

                <div className="mt-4 rounded-md bg-muted/30 p-3 text-xs text-muted-foreground">
                  Total Effort: <span className="font-semibold text-foreground">{data.effortTotals.grandTotal} PD</span>
                  {" "}({data.effortTotals.saAdjustedTotal} base + {data.effortTotals.contingencyPD} contingency @ {data.effortTotals.contingencyPercent}%)
                </div>
              </CardContent>
            </Card>
          </>
        )}
      </div>

      {/* ─── Complexity Edit Sheet ─── */}
      <Sheet
        open={editingScore !== null}
        onOpenChange={(open) => !open && setEditingScore(null)}
      >
        <SheetContent className="w-[400px] sm:w-[540px]">
          <SheetHeader>
            <SheetTitle>Edit Complexity Score</SheetTitle>
            <SheetDescription>
              {editingScore?.dimension} — select a score and update the rationale.
              Changes are saved to disk and tracked in the audit log.
            </SheetDescription>
          </SheetHeader>
          {editingScore && (
            <div className="mt-6 space-y-5">
              {/* 2×2 score selector grid */}
              <div>
                <Label className="text-xs font-medium mb-2 block">
                  Score (1–4)
                </Label>
                <div className="grid grid-cols-2 gap-2">
                  {([1, 2, 3, 4] as const).map((s) => {
                    const anchors = DIMENSION_ANCHORS[editingScore.dimension];
                    const anchor = anchors?.[s] ?? "";
                    const tierLabels: Record<number, string> = {
                      1: "Simple",
                      2: "Medium",
                      3: "Complex",
                      4: "Very Complex",
                    };
                    return (
                      <button
                        key={s}
                        type="button"
                        onClick={() =>
                          setEditDraft((prev) => ({ ...prev, score: s }))
                        }
                        className={cn(
                          "rounded-lg border p-3 text-left transition-colors",
                          editDraft.score === s
                            ? "border-blue-500 bg-blue-50 ring-1 ring-blue-500"
                            : "border-border hover:bg-muted/50"
                        )}
                      >
                        <div className="flex items-center gap-2 mb-1">
                          <ScoreBadge score={s} />
                          <span className="text-xs font-medium">
                            {tierLabels[s]}
                          </span>
                        </div>
                        <p className="text-[11px] text-muted-foreground leading-tight">
                          {anchor}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Rationale */}
              <div>
                <Label htmlFor="rationale" className="text-xs font-medium">
                  Rationale
                </Label>
                <Textarea
                  id="rationale"
                  className="mt-1.5 text-sm"
                  rows={4}
                  value={editDraft.rationale}
                  onChange={(e) =>
                    setEditDraft((prev) => ({
                      ...prev,
                      rationale: e.target.value,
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
              onClick={() => setEditingScore(null)}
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
