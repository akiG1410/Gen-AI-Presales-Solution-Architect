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
  DollarSign,
  Calculator,
  RefreshCw,
  CheckCircle2,
  AlertTriangle,
  XCircle,
} from "lucide-react";
import type {
  EstimationData,
  BudgetConstraint,
  BudgetFitStatus,
  PricingModelEntry,
} from "@/lib/data";

/* ------------------------------------------------------------------ */
/*  Constants                                                          */
/* ------------------------------------------------------------------ */

const FIT_COLORS: Record<BudgetFitStatus, { bg: string; text: string; bar: string; badge: string }> = {
  Green: {
    bg: "bg-green-50",
    text: "text-green-700",
    bar: "bg-green-500",
    badge: "bg-green-100 text-green-700 border-green-200",
  },
  Amber: {
    bg: "bg-amber-50",
    text: "text-amber-700",
    bar: "bg-amber-500",
    badge: "bg-amber-100 text-amber-700 border-amber-200",
  },
  Red: {
    bg: "bg-red-50",
    text: "text-red-700",
    bar: "bg-red-500",
    badge: "bg-red-100 text-red-700 border-red-200",
  },
};

const FIT_ICONS: Record<BudgetFitStatus, typeof CheckCircle2> = {
  Green: CheckCircle2,
  Amber: AlertTriangle,
  Red: XCircle,
};

const fmt = (n: number) => `$${n.toLocaleString("en-US")}`;

/* ------------------------------------------------------------------ */
/*  Props                                                              */
/* ------------------------------------------------------------------ */

interface BudgetPricingProps {
  onSave?: () => void;
  onPendingChange?: () => void;
}

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */

export function BudgetPricing({ onSave, onPendingChange }: BudgetPricingProps) {
  const [data, setData] = useState<EstimationData | null>(null);
  const [loading, setLoading] = useState(true);

  // Budget form state
  const [budgetInput, setBudgetInput] = useState("");
  const [notesInput, setNotesInput] = useState("");
  const [analyzing, setAnalyzing] = useState(false);
  const [clearing, setClearing] = useState(false);
  const [savingNotes, setSavingNotes] = useState(false);

  // Pricing state
  const [recalculating, setRecalculating] = useState(false);
  const [selecting, setSelecting] = useState<string | null>(null);

  /* ---- Data Loading ---- */

  useEffect(() => {
    fetch("/api/estimation")
      .then((r) => r.json())
      .then((d: EstimationData) => {
        setData(d);
        if (d.budgetConstraint.clientBudget !== null) {
          setBudgetInput(String(d.budgetConstraint.clientBudget));
        }
        setNotesInput(d.budgetConstraint.notes || "");
      })
      .catch(() => toast.error("Failed to load estimation data"))
      .finally(() => setLoading(false));
  }, []);

  /* ---- Handlers ---- */

  const handleAnalyze = async () => {
    const val = parseFloat(budgetInput);
    if (isNaN(val) || val <= 0) {
      toast.error("Enter a valid budget amount");
      return;
    }
    setAnalyzing(true);
    try {
      const res = await fetch("/api/estimation/budget", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ clientBudget: val, notes: notesInput }),
      });
      const result = await res.json();
      if (!res.ok) throw new Error(result.error);
      // Refresh data
      const fresh = await fetch("/api/estimation").then((r) => r.json());
      setData(fresh);
      setNotesInput(fresh.budgetConstraint.notes || "");
      toast.success("Budget analysis complete");
      onSave?.();
    } catch {
      toast.error("Failed to analyze budget");
    } finally {
      setAnalyzing(false);
    }
  };

  const handleClear = async () => {
    setClearing(true);
    try {
      const res = await fetch("/api/estimation/budget", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ clientBudget: null, notes: "" }),
      });
      if (!res.ok) throw new Error();
      const fresh = await fetch("/api/estimation").then((r) => r.json());
      setData(fresh);
      setBudgetInput("");
      setNotesInput("");
      toast.success("Budget cleared");
      onSave?.();
    } catch {
      toast.error("Failed to clear budget");
    } finally {
      setClearing(false);
    }
  };

  const handleSaveNotes = async () => {
    if (!data?.budgetConstraint.clientBudget) return;
    setSavingNotes(true);
    try {
      const res = await fetch("/api/estimation/budget", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          clientBudget: data.budgetConstraint.clientBudget,
          notes: notesInput,
        }),
      });
      if (!res.ok) throw new Error();
      const fresh = await fetch("/api/estimation").then((r) => r.json());
      setData(fresh);
      toast.success("Notes saved");
      onSave?.();
    } catch {
      toast.error("Failed to save notes");
    } finally {
      setSavingNotes(false);
    }
  };

  const handleRecalculate = async () => {
    setRecalculating(true);
    try {
      const res = await fetch("/api/estimation/pricing/recalculate", {
        method: "POST",
      });
      if (!res.ok) throw new Error();
      const fresh = await fetch("/api/estimation").then((r) => r.json());
      setData(fresh);
      toast.success("Pricing models recalculated");
      onSave?.();
    } catch {
      toast.error("Failed to recalculate pricing");
    } finally {
      setRecalculating(false);
    }
  };

  const handleSelectModel = async (modelName: string) => {
    setSelecting(modelName);
    try {
      const res = await fetch("/api/estimation/pricing/select", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ selectedModel: modelName }),
      });
      if (!res.ok) throw new Error();
      const fresh = await fetch("/api/estimation").then((r) => r.json());
      setData(fresh);
      toast.success(`Selected ${modelName} pricing model`);
      onSave?.();
    } catch {
      toast.error("Failed to select pricing model");
    } finally {
      setSelecting(null);
    }
  };

  /* ---- Render ---- */

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20 text-sm text-muted-foreground">
        Loading budget &amp; pricing…
      </div>
    );
  }

  if (!data) {
    return (
      <div className="flex items-center justify-center py-20 text-sm text-destructive">
        Failed to load estimation data
      </div>
    );
  }

  const budget = data.budgetConstraint;
  const hasBudget = budget.clientBudget !== null && budget.budgetFit !== null;

  return (
    <div className="space-y-6" data-testid="budget-pricing-tab">
      {/* ─── Section 1: Budget Fit Analysis ─── */}
      <Card>
        <div className="p-4 pb-0">
          <h3 className="text-sm font-semibold text-foreground flex items-center gap-2">
            <DollarSign className="h-4 w-4" />
            Budget Fit Analysis
          </h3>
          <p className="text-xs text-muted-foreground mt-0.5">
            Compare estimated cost against client budget
          </p>
        </div>
        <CardContent className="pt-3 space-y-4">
          {/* Budget Input Row */}
          <div className="flex items-end gap-3" data-testid="budget-input-row">
            <div className="flex-1 max-w-xs">
              <Label htmlFor="budget-input" className="text-xs">
                Client Budget ($)
              </Label>
              <Input
                id="budget-input"
                type="number"
                placeholder="e.g. 350000"
                value={budgetInput}
                onChange={(e) => {
                  setBudgetInput(e.target.value);
                  onPendingChange?.();
                }}
                data-testid="budget-input"
              />
            </div>
            <Button
              type="button"
              size="sm"
              disabled={analyzing || !budgetInput}
              onClick={handleAnalyze}
              data-testid="budget-analyze-btn"
            >
              <Calculator className="h-3.5 w-3.5 mr-1.5" />
              {analyzing ? "Analyzing…" : "Analyze"}
            </Button>
            {hasBudget && (
              <Button
                type="button"
                size="sm"
                variant="outline"
                disabled={clearing}
                onClick={handleClear}
                data-testid="budget-clear-btn"
              >
                {clearing ? "Clearing…" : "Clear"}
              </Button>
            )}
          </div>

          {/* Budget Fit Gauge + Stats */}
          {hasBudget && budget.budgetFit && budget.fitRatio !== null && (
            <>
              {/* Gauge */}
              <div data-testid="budget-gauge">
                <div className="flex items-center justify-between text-xs text-muted-foreground mb-1">
                  <span>0%</span>
                  <span>Budget Fit: {budget.fitRatio}%</span>
                  <span>150%+</span>
                </div>
                <div className="relative h-4 rounded-full bg-muted overflow-hidden">
                  {/* Fill bar */}
                  <div
                    className={cn(
                      "absolute inset-y-0 left-0 rounded-full transition-all",
                      FIT_COLORS[budget.budgetFit].bar
                    )}
                    style={{ width: `${Math.min(budget.fitRatio / 1.5, 100)}%` }}
                    data-testid="budget-gauge-fill"
                  />
                  {/* 100% marker */}
                  <div
                    className="absolute inset-y-0 border-r-2 border-foreground/40"
                    style={{ left: `${(100 / 150) * 100}%` }}
                  />
                </div>
                <div
                  className="text-xs text-muted-foreground mt-0.5"
                  style={{ marginLeft: `${(100 / 150) * 100 - 2}%` }}
                >
                  100%
                </div>
              </div>

              {/* Stat Cards */}
              <div
                className="grid grid-cols-2 lg:grid-cols-4 gap-3"
                data-testid="budget-stats"
              >
                <StatCard
                  label="Client Budget"
                  value={fmt(budget.clientBudget!)}
                  testId="stat-client-budget"
                />
                <StatCard
                  label="Estimated Cost"
                  value={fmt(budget.estimatedCost!)}
                  testId="stat-estimated-cost"
                />
                <StatCard
                  label="Fit Ratio"
                  value={`${budget.fitRatio}%`}
                  testId="stat-fit-ratio"
                />
                <div
                  className={cn(
                    "rounded-lg border p-3",
                    FIT_COLORS[budget.budgetFit].bg
                  )}
                  data-testid="stat-budget-status"
                >
                  <p className="text-xs text-muted-foreground">Status</p>
                  <div className="flex items-center gap-1.5 mt-1">
                    {(() => {
                      const Icon = FIT_ICONS[budget.budgetFit];
                      return (
                        <Icon
                          className={cn(
                            "h-4 w-4",
                            FIT_COLORS[budget.budgetFit].text
                          )}
                        />
                      );
                    })()}
                    <Badge
                      variant="outline"
                      className={FIT_COLORS[budget.budgetFit].badge}
                    >
                      {budget.budgetFit}
                    </Badge>
                  </div>
                </div>
              </div>

              {/* Amber/Red hint */}
              {(budget.budgetFit === "Amber" || budget.budgetFit === "Red") && (
                <div
                  className={cn(
                    "rounded-lg border p-3 text-sm",
                    FIT_COLORS[budget.budgetFit].bg,
                    FIT_COLORS[budget.budgetFit].text
                  )}
                  data-testid="budget-hint"
                >
                  <p className="font-medium flex items-center gap-1.5">
                    <AlertTriangle className="h-4 w-4" />
                    Budget exceeds estimate by{" "}
                    {budget.fitRatio! - 100}%
                  </p>
                  <p className="text-xs mt-1 opacity-80">
                    Consider phased delivery, scope reduction, or an
                    outcome-based pricing model to align with client budget.
                  </p>
                </div>
              )}

              {/* Notes */}
              <div>
                <Label htmlFor="budget-notes" className="text-xs">
                  Notes
                </Label>
                <Textarea
                  id="budget-notes"
                  rows={2}
                  value={notesInput}
                  onChange={(e) => {
                    setNotesInput(e.target.value);
                    onPendingChange?.();
                  }}
                  placeholder="Budget notes…"
                  data-testid="budget-notes"
                />
                <div className="flex justify-end mt-2">
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    disabled={savingNotes}
                    onClick={handleSaveNotes}
                    data-testid="budget-save-notes-btn"
                  >
                    {savingNotes ? "Saving…" : "Save Notes"}
                  </Button>
                </div>
              </div>
            </>
          )}
        </CardContent>
      </Card>

      {/* ─── Section 2: Pricing Models ─── */}
      <Card>
        <div className="p-4 pb-0 flex items-center justify-between">
          <div>
            <h3 className="text-sm font-semibold text-foreground flex items-center gap-2">
              <Calculator className="h-4 w-4" />
              Pricing Models
            </h3>
            <p className="text-xs text-muted-foreground mt-0.5">
              Compare pricing strategies and select a model
            </p>
          </div>
          <Button
            type="button"
            size="sm"
            variant="outline"
            disabled={recalculating}
            onClick={handleRecalculate}
            data-testid="pricing-recalculate-btn"
          >
            <RefreshCw
              className={cn("h-3.5 w-3.5 mr-1.5", recalculating && "animate-spin")}
            />
            {recalculating ? "Recalculating…" : "Recalculate"}
          </Button>
        </div>
        <CardContent className="pt-3 space-y-4">
          {/* Model Cards */}
          {data.pricingModels.length > 0 && (
            <div
              className="grid grid-cols-1 lg:grid-cols-2 gap-3"
              data-testid="pricing-cards"
            >
              {data.pricingModels.map((model) => {
                const isSelected =
                  data.selectedPricingModel === model.model;
                return (
                  <PricingCard
                    key={model.id}
                    model={model}
                    isSelected={isSelected}
                    isSelecting={selecting === model.model}
                    onSelect={() => handleSelectModel(model.model)}
                  />
                );
              })}
            </div>
          )}

          {data.pricingModels.length === 0 && (
            <p className="text-sm text-muted-foreground text-center py-8">
              No pricing models available. Click Recalculate to generate.
            </p>
          )}

          {/* Comparison Table */}
          {data.pricingModels.length > 0 && (
            <div data-testid="pricing-comparison">
              <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">
                Comparison
              </h4>
              <div className="rounded-md border overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="text-xs">Model</TableHead>
                      <TableHead className="text-xs">Total Price</TableHead>
                      <TableHead className="text-xs">Payment</TableHead>
                      <TableHead className="text-xs">Risk</TableHead>
                      <TableHead className="text-xs">Recommended For</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {data.pricingModels.map((model) => {
                      const isSelected =
                        data.selectedPricingModel === model.model;
                      const tpKeys = [
                        "Total Price", "Total Price Range", "Estimated Total",
                        "Total Fixed Price", "Base Fee", "Total Estimated Range",
                      ];
                      const totalPrice =
                        tpKeys.reduce<string | undefined>((f, k) => f || model.fields[k], undefined) ||
                        "—";
                      const payment = model.fields["Payment"] || "—";
                      const risk = model.fields["Risk Allocation"] || "—";
                      return (
                        <TableRow
                          key={model.id}
                          className={cn(isSelected && "bg-blue-50/50")}
                          data-testid={`comparison-row-${model.shortName.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`}
                        >
                          <TableCell className="text-xs font-medium">
                            {model.shortName}
                            {isSelected && (
                              <Badge
                                variant="outline"
                                className="ml-1.5 text-[10px] bg-blue-100 text-blue-700 border-blue-200"
                              >
                                Selected
                              </Badge>
                            )}
                          </TableCell>
                          <TableCell className="text-xs font-semibold">
                            {totalPrice}
                          </TableCell>
                          <TableCell className="text-xs">{payment}</TableCell>
                          <TableCell className="text-xs">{risk}</TableCell>
                          <TableCell className="text-xs text-muted-foreground">
                            {model.whenToUse}
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Sub-components                                                     */
/* ------------------------------------------------------------------ */

function StatCard({
  label,
  value,
  testId,
}: {
  label: string;
  value: string;
  testId: string;
}) {
  return (
    <div className="rounded-lg border p-3" data-testid={testId}>
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="text-lg font-semibold mt-0.5">{value}</p>
    </div>
  );
}

function PricingCard({
  model,
  isSelected,
  isSelecting,
  onSelect,
}: {
  model: PricingModelEntry;
  isSelected: boolean;
  isSelecting: boolean;
  onSelect: () => void;
}) {
  // Extract total price for display — match common field name variants
  const totalPriceKeys = [
    "Total Price", "Total Price Range", "Estimated Total",
    "Total Fixed Price", "Base Fee", "Total Estimated Range",
  ];
  const totalPrice =
    totalPriceKeys.reduce<string | undefined>((found, key) => found || model.fields[key], undefined) ||
    "—";

  // Key fields to display (skip Model, Total PD, Blended Rate, and total price since shown separately)
  const skipKeys = new Set([
    "Model",
    "Total PD",
    "Blended Rate",
    ...totalPriceKeys,
  ]);
  const displayFields = Object.entries(model.fields).filter(
    ([k]) => !skipKeys.has(k)
  );

  return (
    <div
      className={cn(
        "rounded-lg border p-4 transition-colors",
        isSelected
          ? "border-2 border-blue-600 bg-blue-50/30"
          : "hover:border-muted-foreground/30"
      )}
      data-testid={`pricing-card-${model.shortName.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`}
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <span className="text-sm font-semibold">{model.model}</span>
          {isSelected && (
            <Badge
              variant="outline"
              className="bg-blue-100 text-blue-700 border-blue-200 text-[10px]"
              data-testid="selected-badge"
            >
              Selected ✓
            </Badge>
          )}
        </div>
        <Badge variant="secondary" className="text-[10px]">
          {model.shortName}
        </Badge>
      </div>

      {/* Total Price */}
      <p
        className="text-2xl font-bold text-foreground mb-3"
        data-testid="pricing-card-total"
      >
        {totalPrice}
      </p>

      {/* Key Fields */}
      <div className="space-y-1 mb-3">
        {displayFields.map(([key, val]) => (
          <div key={key} className="flex justify-between text-xs">
            <span className="text-muted-foreground">{key}</span>
            <span className="font-medium text-right ml-2">{val}</span>
          </div>
        ))}
      </div>

      {/* When to Use */}
      <p className="text-xs text-muted-foreground italic mb-3">
        {model.whenToUse}
      </p>

      {/* Select Button */}
      {!isSelected && (
        <Button
          type="button"
          size="sm"
          variant="outline"
          className="w-full"
          disabled={isSelecting}
          onClick={onSelect}
          data-testid={`select-${model.shortName.toLowerCase().replace(/[^a-z0-9]+/g, "-")}-btn`}
        >
          {isSelecting ? "Selecting…" : "Select Model"}
        </Button>
      )}
    </div>
  );
}
