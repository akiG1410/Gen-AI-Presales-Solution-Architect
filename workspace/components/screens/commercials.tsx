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
import {
  Pencil,
  ChevronDown,
  ChevronRight,
  DollarSign,
  Calculator,
  BarChart3,
  CheckCircle2,
  AlertTriangle,
  XCircle,
} from "lucide-react";
import type {
  CommercialsData,
  RateCardEntry,
  BudgetFitStatus,
} from "@/lib/data";

/* ------------------------------------------------------------------ */
/*  Constants                                                          */
/* ------------------------------------------------------------------ */

const currency = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0,
});

const FIT_COLORS: Record<BudgetFitStatus, { bg: string; text: string; badge: string }> = {
  Green: {
    bg: "bg-green-50",
    text: "text-green-700",
    badge: "bg-green-100 text-green-700 border-green-200",
  },
  Amber: {
    bg: "bg-amber-50",
    text: "text-amber-700",
    badge: "bg-amber-100 text-amber-700 border-amber-200",
  },
  Red: {
    bg: "bg-red-50",
    text: "text-red-700",
    badge: "bg-red-100 text-red-700 border-red-200",
  },
};

const FIT_ICONS: Record<BudgetFitStatus, typeof CheckCircle2> = {
  Green: CheckCircle2,
  Amber: AlertTriangle,
  Red: XCircle,
};

const MUST_ONSHORE_ROLES = new Set([
  "Solution Architect",
  "Project Manager",
  "Business Analyst / Product Owner",
  "AI Ethics / Governance Lead",
  "Senior AI/ML Engineer",
]);

/* ------------------------------------------------------------------ */
/*  Props                                                              */
/* ------------------------------------------------------------------ */

interface CommercialsProps {
  onSave?: () => void;
  onPendingChange?: () => void;
}

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */

export function Commercials({ onSave, onPendingChange }: CommercialsProps) {
  const [data, setData] = useState<CommercialsData | null>(null);
  const [loading, setLoading] = useState(true);

  // Section collapse state
  const [rateCardOpen, setRateCardOpen] = useState(true);
  const [costOpen, setCostOpen] = useState(true);
  const [dashboardOpen, setDashboardOpen] = useState(true);

  // Rate card edit state
  const [editingRate, setEditingRate] = useState<RateCardEntry | null>(null);
  const [rateDraft, setRateDraft] = useState({ onshoreRate: 0, offshoreRate: 0 });
  const [saving, setSaving] = useState(false);

  const fetchData = () => {
    fetch("/api/commercials")
      .then((r) => r.json())
      .then((d: CommercialsData) => setData(d))
      .catch(() => toast.error("Failed to load commercials data"))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchData();
  }, []);

  /* ---- Rate Card Edit Handlers ---- */

  const handleOpenRateEdit = (entry: RateCardEntry) => {
    setEditingRate(entry);
    setRateDraft({ onshoreRate: entry.onshoreRate, offshoreRate: entry.offshoreRate });
  };

  const handleSaveRate = async () => {
    if (!editingRate) return;
    setSaving(true);
    try {
      const res = await fetch(`/api/staffing/rate-card/${editingRate.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(rateDraft),
      });
      if (res.ok) {
        setEditingRate(null);
        toast.success(`Updated ${editingRate.role} rates`);
        fetchData();
        onSave?.();
        onPendingChange?.();
      } else {
        toast.error("Failed to save rate changes");
      }
    } catch {
      toast.error("Failed to save rate changes");
    } finally {
      setSaving(false);
    }
  };

  /* ---- Render ---- */

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20 text-sm text-muted-foreground">
        Loading commercials data…
      </div>
    );
  }

  if (!data) {
    return (
      <div className="flex items-center justify-center py-20 text-sm text-destructive">
        Failed to load commercials data
      </div>
    );
  }

  const cost = data.costSummary;
  const budget = data.budgetConstraint;
  const hasBudget = budget !== null && budget.clientBudget !== null && budget.budgetFit !== null;

  return (
    <div className="flex flex-col h-full" data-testid="commercials-tab">
      <div className="flex-1 overflow-auto p-4 space-y-6">

        {/* ─── Section 1: Rate Card ─── */}
        <Card>
          <div className="p-4 pb-0">
            <button
              type="button"
              className="flex items-center gap-2 w-full text-left"
              onClick={() => setRateCardOpen(!rateCardOpen)}
              data-testid="rate-card-toggle"
            >
              {rateCardOpen ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
              <h3 className="text-sm font-semibold text-foreground flex items-center gap-2">
                <DollarSign className="h-4 w-4" />
                Rate Card
              </h3>
            </button>
            <p className="text-xs text-muted-foreground mt-0.5 ml-6">
              Daily rates by role — onshore, offshore, and blended
            </p>
          </div>
          {rateCardOpen && (
            <CardContent className="pt-3 space-y-3">
              <div className="rounded-md border" data-testid="rate-card-table">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="text-xs">Role</TableHead>
                      <TableHead className="text-xs text-right">Onshore ($/day)</TableHead>
                      <TableHead className="text-xs text-right">Offshore ($/day)</TableHead>
                      <TableHead className="text-xs text-right">Blended ($/day)</TableHead>
                      <TableHead className="text-xs w-[40px]"></TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {data.rateCard.map((rc) => (
                      <TableRow key={rc.id} className="group" data-testid={`rate-row-${rc.id}`}>
                        <TableCell className="text-xs font-medium">
                          <div className="flex items-center gap-1.5">
                            {rc.role}
                            {rc.modifiedBy === "SA" && (
                              <span className="inline-block h-2 w-2 rounded-full bg-amber-400" title="SA-modified" />
                            )}
                            {MUST_ONSHORE_ROLES.has(rc.role) && (
                              <Badge variant="outline" className="text-[10px] bg-blue-50 text-blue-700 border-blue-200 ml-1">
                                Must-Onshore
                              </Badge>
                            )}
                          </div>
                        </TableCell>
                        <TableCell className="text-xs text-right">{currency.format(rc.onshoreRate)}</TableCell>
                        <TableCell className="text-xs text-right">{currency.format(rc.offshoreRate)}</TableCell>
                        <TableCell className="text-xs text-right font-semibold">{currency.format(rc.blendedRate)}</TableCell>
                        <TableCell>
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            className="h-6 w-6 opacity-0 group-hover:opacity-100 transition-opacity"
                            onClick={() => handleOpenRateEdit(rc)}
                            data-testid={`edit-rate-${rc.id}`}
                          >
                            <Pencil className="h-3 w-3" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
              <p className="text-xs text-muted-foreground italic">
                Blended rate = onshore rate for must-onshore roles; weighted average of onshore/offshore % for typically-offshore roles.
              </p>
            </CardContent>
          )}
        </Card>

        {/* ─── Section 2: Cost Breakdown ─── */}
        <Card>
          <div className="p-4 pb-0">
            <button
              type="button"
              className="flex items-center gap-2 w-full text-left"
              onClick={() => setCostOpen(!costOpen)}
              data-testid="cost-breakdown-toggle"
            >
              {costOpen ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
              <h3 className="text-sm font-semibold text-foreground flex items-center gap-2">
                <Calculator className="h-4 w-4" />
                Cost Breakdown
              </h3>
            </button>
            <p className="text-xs text-muted-foreground mt-0.5 ml-6">
              Labor costs, margins, and deal value
            </p>
          </div>
          {costOpen && cost && (
            <CardContent className="pt-3 space-y-4">
              {/* Summary Cards */}
              <div className="grid grid-cols-2 lg:grid-cols-5 gap-3" data-testid="cost-summary-cards">
                <SummaryCard label="Total Labor Cost" value={currency.format(cost.totalLaborCost)} testId="card-labor-cost" />
                <SummaryCard label="Deal Value" value={currency.format(cost.totalDealValue)} testId="card-deal-value" />
                <SummaryCard label="Margin" value={`${cost.marginPercent}%`} testId="card-margin" />
                <SummaryCard label="Person-Days" value={cost.totalPersonDays.toLocaleString()} testId="card-person-days" />
                <SummaryCard label="Duration" value={cost.duration} testId="card-duration" />
              </div>

              {/* Cost Table */}
              <div className="rounded-md border" data-testid="cost-table">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="text-xs">Role</TableHead>
                      <TableHead className="text-xs text-right">FTE</TableHead>
                      <TableHead className="text-xs text-right">Duration (days)</TableHead>
                      <TableHead className="text-xs text-right">Blended Rate</TableHead>
                      <TableHead className="text-xs text-right">Role Cost</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {cost.lineItems.map((li) => (
                      <TableRow key={li.id} data-testid={`cost-row-${li.id}`}>
                        <TableCell className="text-xs font-medium">
                          <div className="flex items-center gap-1.5">
                            {li.role}
                            {li.modifiedBy === "SA" && (
                              <span className="inline-block h-2 w-2 rounded-full bg-amber-400" title="SA-modified" />
                            )}
                          </div>
                        </TableCell>
                        <TableCell className="text-xs text-right">{li.fte}</TableCell>
                        <TableCell className="text-xs text-right">{li.durationDays}</TableCell>
                        <TableCell className="text-xs text-right">{currency.format(li.blendedRate)}</TableCell>
                        <TableCell className="text-xs text-right font-semibold">{currency.format(li.roleCost)}</TableCell>
                      </TableRow>
                    ))}
                    {/* Total row */}
                    <TableRow className="bg-muted/50 font-semibold">
                      <TableCell className="text-xs font-bold">Total</TableCell>
                      <TableCell className="text-xs text-right font-bold">
                        {cost.lineItems.reduce((s, li) => s + li.fte, 0)}
                      </TableCell>
                      <TableCell className="text-xs text-right"></TableCell>
                      <TableCell className="text-xs text-right font-bold">
                        {currency.format(cost.blendedRateAvg)}
                      </TableCell>
                      <TableCell className="text-xs text-right font-bold">
                        {currency.format(cost.totalLaborCost)}
                      </TableCell>
                    </TableRow>
                  </TableBody>
                </Table>
              </div>

              <p className="text-xs text-muted-foreground italic" data-testid="auto-calc-note">
                Costs auto-calculate from FTE × Duration × Blended Rate. Editing rates or staffing FTEs cascades here automatically.
              </p>
            </CardContent>
          )}
          {costOpen && !cost && (
            <CardContent className="pt-3">
              <p className="text-sm text-muted-foreground text-center py-8">
                Cost summary not available — run Block 6B first.
              </p>
            </CardContent>
          )}
        </Card>

        {/* ─── Section 3: Commercials Dashboard ─── */}
        <Card>
          <div className="p-4 pb-0">
            <button
              type="button"
              className="flex items-center gap-2 w-full text-left"
              onClick={() => setDashboardOpen(!dashboardOpen)}
              data-testid="dashboard-toggle"
            >
              {dashboardOpen ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
              <h3 className="text-sm font-semibold text-foreground flex items-center gap-2">
                <BarChart3 className="h-4 w-4" />
                Commercials Dashboard
              </h3>
            </button>
            <p className="text-xs text-muted-foreground mt-0.5 ml-6">
              Cross-phase metrics from Estimation (Phase 5) and Staffing (Phase 6)
            </p>
          </div>
          {dashboardOpen && (
            <CardContent className="pt-3 space-y-4">
              {/* Key Metrics */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3" data-testid="dashboard-metrics">
                <MetricCard
                  label="Estimation PD"
                  value={data.estimationTotalPD !== null ? `${data.estimationTotalPD} PD` : "—"}
                  source="Phase 5"
                  testId="metric-estimation-pd"
                />
                <MetricCard
                  label="Staffing PD"
                  value={cost ? `${cost.totalPersonDays} PD` : "—"}
                  source="Phase 6"
                  testId="metric-staffing-pd"
                />
                <MetricCard
                  label="Total FTE"
                  value={`${data.staffingMetadata.totalFte}`}
                  source="Phase 6"
                  testId="metric-total-fte"
                />
                <MetricCard
                  label="Duration"
                  value={data.estimationDuration
                    ? `${data.estimationDuration.durationWeeks} weeks`
                    : data.staffingMetadata.duration}
                  source={data.estimationDuration ? "Phase 5" : "Phase 6"}
                  testId="metric-duration"
                />
              </div>

              {/* Budget Fit Gauge */}
              {hasBudget && budget && budget.budgetFit && budget.fitRatio !== null && (
                <div data-testid="budget-fit-section">
                  <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">
                    Budget Fit
                  </h4>
                  <div className={cn("rounded-lg border p-4", FIT_COLORS[budget.budgetFit].bg)}>
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        {(() => {
                          const Icon = FIT_ICONS[budget.budgetFit];
                          return <Icon className={cn("h-4 w-4", FIT_COLORS[budget.budgetFit].text)} />;
                        })()}
                        <Badge variant="outline" className={FIT_COLORS[budget.budgetFit].badge} data-testid="budget-fit-badge">
                          {budget.budgetFit}
                        </Badge>
                      </div>
                      <span className="text-sm font-semibold">{budget.fitRatio}%</span>
                    </div>
                    <div className="relative h-3 rounded-full bg-white/60 overflow-hidden">
                      <div
                        className={cn("absolute inset-y-0 left-0 rounded-full", FIT_COLORS[budget.budgetFit].bg === "bg-green-50" ? "bg-green-500" : budget.budgetFit === "Amber" ? "bg-amber-500" : "bg-red-500")}
                        style={{ width: `${Math.min(budget.fitRatio / 1.5, 100)}%` }}
                      />
                      <div
                        className="absolute inset-y-0 border-r-2 border-foreground/40"
                        style={{ left: `${(100 / 150) * 100}%` }}
                      />
                    </div>
                    <div className="flex justify-between text-xs text-muted-foreground mt-1">
                      <span>Budget: {currency.format(budget.clientBudget!)}</span>
                      <span>Estimated: {currency.format(budget.estimatedCost!)}</span>
                    </div>
                    <Badge variant="outline" className="text-[10px] mt-2">Phase 5</Badge>
                  </div>
                </div>
              )}

              {/* Pricing Models */}
              {data.pricingModels && data.pricingModels.length > 0 && (
                <div data-testid="pricing-models-section">
                  <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">
                    Pricing Models
                  </h4>
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
                    {data.pricingModels.map((model) => {
                      const isSelected = data.selectedPricingModel === model.model;
                      const totalPrice = model.fields["Total Price"] || model.fields["Total Price Range"] || "—";
                      return (
                        <div
                          key={model.id}
                          className={cn(
                            "rounded-lg border p-3 transition-colors",
                            isSelected ? "border-2 border-blue-600 bg-blue-50/30" : ""
                          )}
                          data-testid={`pricing-card-${model.shortName.toLowerCase().replace(/\s+/g, "-")}`}
                        >
                          <div className="flex items-center justify-between mb-1">
                            <span className="text-sm font-semibold">{model.shortName}</span>
                            <div className="flex items-center gap-1.5">
                              {isSelected && (
                                <Badge variant="outline" className="bg-blue-100 text-blue-700 border-blue-200 text-[10px]" data-testid="selected-pricing-badge">
                                  Selected
                                </Badge>
                              )}
                              <Badge variant="outline" className="text-[10px]">Phase 5</Badge>
                            </div>
                          </div>
                          <p className="text-lg font-bold">{totalPrice}</p>
                          <p className="text-xs text-muted-foreground mt-1">{model.whenToUse}</p>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* No Phase 5 data message */}
              {!data.estimationTotalPD && !data.pricingModels && !budget && (
                <p className="text-sm text-muted-foreground text-center py-4" data-testid="no-phase5-data">
                  Phase 5 (Estimation) data not available. Run Phase 5 to see cross-phase metrics.
                </p>
              )}
            </CardContent>
          )}
        </Card>
      </div>

      {/* ─── Rate Card Edit Sheet ─── */}
      <Sheet open={!!editingRate} onOpenChange={(open) => !open && setEditingRate(null)}>
        <SheetContent>
          <SheetHeader>
            <SheetTitle>Edit Rate Card</SheetTitle>
            <SheetDescription>
              Adjust rates for {editingRate?.role}
              {editingRate && MUST_ONSHORE_ROLES.has(editingRate.role) && (
                <Badge variant="outline" className="ml-2 text-[10px] bg-blue-50 text-blue-700 border-blue-200">
                  Must-Onshore
                </Badge>
              )}
            </SheetDescription>
          </SheetHeader>
          <div className="p-4 space-y-4">
            <div>
              <Label className="text-xs">Onshore Rate ($/day)</Label>
              <Input
                type="number"
                min="0"
                value={rateDraft.onshoreRate}
                onChange={(e) => setRateDraft((d) => ({ ...d, onshoreRate: parseInt(e.target.value) || 0 }))}
                data-testid="rate-edit-onshore"
              />
            </div>
            <div>
              <Label className="text-xs">Offshore Rate ($/day)</Label>
              <Input
                type="number"
                min="0"
                value={rateDraft.offshoreRate}
                onChange={(e) => setRateDraft((d) => ({ ...d, offshoreRate: parseInt(e.target.value) || 0 }))}
                data-testid="rate-edit-offshore"
              />
            </div>
            <p className="text-xs text-muted-foreground">
              Blended rate is auto-calculated on save based on onshore/offshore distribution.
            </p>
          </div>
          <SheetFooter className="p-4">
            <Button type="button" variant="outline" onClick={() => setEditingRate(null)}>
              Cancel
            </Button>
            <Button type="button" onClick={handleSaveRate} disabled={saving} data-testid="rate-edit-save">
              {saving ? "Saving..." : "Save"}
            </Button>
          </SheetFooter>
        </SheetContent>
      </Sheet>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Sub-components                                                     */
/* ------------------------------------------------------------------ */

function SummaryCard({ label, value, testId }: { label: string; value: string; testId: string }) {
  return (
    <div className="rounded-lg border p-3" data-testid={testId}>
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="text-lg font-semibold mt-0.5">{value}</p>
    </div>
  );
}

function MetricCard({ label, value, source, testId }: { label: string; value: string; source: string; testId: string }) {
  return (
    <div className="rounded-lg border p-3" data-testid={testId}>
      <div className="flex items-center justify-between">
        <p className="text-xs text-muted-foreground">{label}</p>
        <Badge variant="outline" className="text-[10px]">{source}</Badge>
      </div>
      <p className="text-lg font-semibold mt-0.5">{value}</p>
    </div>
  );
}
