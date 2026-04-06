"use client";

import { useState, useEffect } from "react";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
  SheetFooter,
} from "@/components/ui/sheet";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Popover, PopoverTrigger, PopoverContent } from "@/components/ui/popover";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Search, Filter, Pencil } from "lucide-react";
import type { ComplianceRow, Compliance, Risk } from "@/lib/data";

/* ------------------------------------------------------------------ */
/*  Extended row type with optional SA override field from API         */
/* ------------------------------------------------------------------ */

interface EnrichedComplianceRow extends ComplianceRow {
  saOverridePriority?: string;
}

/* ------------------------------------------------------------------ */
/*  Helper components                                                  */
/* ------------------------------------------------------------------ */

function MetricCard({
  label,
  value,
  color,
}: {
  label: string;
  value: string;
  color: "green" | "amber" | "red" | "orange";
}) {
  const colors = {
    green: "border-[#16A34A] bg-[#16A34A]/5",
    amber: "border-[#D97706] bg-[#D97706]/5",
    red: "border-[#DC2626] bg-[#DC2626]/5",
    orange: "border-[#EA580C] bg-[#EA580C]/5",
  };
  const textColors = {
    green: "text-[#16A34A]",
    amber: "text-[#D97706]",
    red: "text-[#DC2626]",
    orange: "text-[#EA580C]",
  };

  return (
    <Card className={cn("border-l-4", colors[color])}>
      <CardContent className="p-4">
        <p className="text-sm text-muted-foreground">{label}</p>
        <p className={cn("text-2xl font-bold", textColors[color])}>{value}</p>
      </CardContent>
    </Card>
  );
}

function ComplianceBadge({ status }: { status: Compliance }) {
  const styles: Record<Compliance, string> = {
    Full: "bg-green-100 text-green-700 border-green-200",
    Partial: "bg-amber-100 text-amber-700 border-amber-200",
    Gap: "bg-red-100 text-red-700 border-red-200",
    "N/A": "bg-gray-100 text-gray-500 border-gray-200",
    "At Risk": "bg-orange-100 text-orange-700 border-orange-200",
  };

  const labels: Record<Compliance, string> = {
    Full: "Compliant",
    Partial: "Partial",
    Gap: "Gap",
    "N/A": "N/A",
    "At Risk": "At Risk",
  };

  return (
    <Badge variant="outline" className={cn("text-xs font-medium", styles[status])}>
      {labels[status]}
    </Badge>
  );
}

function RiskDot({ risk }: { risk: Risk }) {
  const colors: Record<Risk, string> = {
    Low: "bg-green-500",
    Medium: "bg-amber-500",
    High: "bg-red-500",
  };
  return (
    <span className="flex items-center gap-1.5">
      <span className={cn("inline-block w-2 h-2 rounded-full", colors[risk])} />
      <span className="text-xs text-muted-foreground">{risk}</span>
    </span>
  );
}

function FilterSection({
  title,
  options,
  selected,
  onToggle,
}: {
  title: string;
  options: string[];
  selected: Set<string>;
  onToggle: (val: string) => void;
}) {
  return (
    <div className="space-y-1.5">
      <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
        {title}
      </p>
      {options.map((opt) => {
        const id = `cm-filter-${title}-${opt}`.replace(/[^a-zA-Z0-9-]/g, "-");
        return (
          <div
            key={opt}
            className="flex items-center gap-2 text-sm hover:bg-muted/50 rounded px-1 py-0.5"
          >
            <Checkbox
              id={id}
              checked={selected.has(opt)}
              onCheckedChange={() => onToggle(opt)}
            />
            <label htmlFor={id} className="cursor-pointer flex-1 select-none">
              {opt}
            </label>
          </div>
        );
      })}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Constants                                                          */
/* ------------------------------------------------------------------ */

const STATUS_OPTIONS: Compliance[] = ["Full", "Partial", "At Risk", "Gap", "N/A"];

const LEGEND_STYLES: Record<string, string> = {
  Full: "bg-green-100 text-green-700 border-green-200",
  Partial: "bg-amber-100 text-amber-700 border-amber-200",
  "At Risk": "bg-orange-100 text-orange-700 border-orange-200",
  Gap: "bg-red-100 text-red-700 border-red-200",
  "N/A": "bg-gray-100 text-gray-500 border-gray-200",
};

/* ------------------------------------------------------------------ */
/*  Main component                                                     */
/* ------------------------------------------------------------------ */

interface ComplianceMatrixProps {
  onPendingChange?: () => void;
  onSave?: () => void;
}

export function ComplianceMatrix({ onPendingChange, onSave }: ComplianceMatrixProps) {
  const [rows, setRows] = useState<EnrichedComplianceRow[]>([]);
  const [loading, setLoading] = useState(true);

  // FIX #18 — Search + filter
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<Set<string>>(new Set());

  // FIX #17 — Edit
  const [editingRow, setEditingRow] = useState<EnrichedComplianceRow | null>(null);
  const [editDraft, setEditDraft] = useState<Partial<ComplianceRow>>({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetch("/api/compliance-matrix")
      .then((r) => r.json())
      .then((data: EnrichedComplianceRow[]) => {
        setRows(data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  // Computed stats
  const total = rows.length;
  const fullCount = rows.filter((r) => r.complianceStatus === "Full").length;
  const partialCount = rows.filter((r) => r.complianceStatus === "Partial").length;
  const gapCount = rows.filter((r) => r.complianceStatus === "Gap").length;
  const atRiskCount = rows.filter((r) => r.complianceStatus === "At Risk").length;
  const pct = (n: number) => (total > 0 ? `${Math.round((n / total) * 100)}%` : "\u2014");
  const criticalCount = rows.filter(
    (r) => r.complianceStatus === "Gap" || r.complianceStatus === "At Risk"
  ).length;

  // FIX #18 — Filter logic
  const activeFilterCount = statusFilter.size;

  const filteredRows = rows.filter((row) => {
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      if (
        !row.requirementText.toLowerCase().includes(q) &&
        !row.reqRef.toLowerCase().includes(q)
      ) {
        return false;
      }
    }
    if (statusFilter.size > 0 && !statusFilter.has(row.complianceStatus)) {
      return false;
    }
    return true;
  });

  const toggleStatusFilter = (val: string) => {
    setStatusFilter((prev) => {
      const next = new Set(prev);
      if (next.has(val)) next.delete(val);
      else next.add(val);
      return next;
    });
  };

  // FIX #17 — Edit handlers
  const handleOpenEdit = (row: EnrichedComplianceRow) => {
    setEditingRow(row);
    setEditDraft({ ...row });
  };

  const handleSave = async () => {
    if (!editingRow) return;
    setSaving(true);
    const updated: ComplianceRow = { ...editingRow, ...editDraft };
    try {
      const res = await fetch(`/api/compliance-matrix/${editingRow.reqRef}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updated),
      });
      if (res.ok) {
        setRows((prev) =>
          prev.map((r) => (r.reqRef === editingRow.reqRef ? { ...r, ...updated } : r))
        );
        setEditingRow(null);
        toast.success(`Updated ${editingRow.reqRef}`);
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

  // FIX #20 — Dynamic legend
  const existingStatuses = new Set(rows.map((r) => r.complianceStatus));

  return (
    <TooltipProvider>
      <div className="flex flex-col h-full">
        {/* Summary Bar */}
        <div className="p-4 border-b border-border bg-white">
          <div className="grid grid-cols-4 gap-4 mb-4">
            <MetricCard label="Compliant" value={pct(fullCount)} color="green" />
            <MetricCard label="Partial" value={pct(partialCount)} color="amber" />
            <MetricCard label="At Risk" value={pct(atRiskCount)} color="orange" />
            <MetricCard label="Gaps" value={pct(gapCount)} color="red" />
          </div>
          {criticalCount > 0 && (
            <p className="text-sm text-muted-foreground">
              <span className="text-[#DC2626] font-medium">
                {criticalCount} critical item{criticalCount !== 1 ? "s" : ""}
              </span>{" "}
              require attention before submission
            </p>
          )}
        </div>

        {/* FIX #18 — Toolbar */}
        <div className="flex items-center gap-3 p-4 border-b border-border bg-white">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search requirements..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9 w-64"
            />
          </div>
          <Popover>
            <PopoverTrigger asChild>
              <Button variant="outline" size="sm">
                <Filter className="w-4 h-4 mr-2" />
                Filter
                {activeFilterCount > 0 && (
                  <Badge className="ml-2 bg-[#2563EB] text-white text-[10px] px-1.5 py-0 h-4 min-w-[16px] flex items-center justify-center">
                    {activeFilterCount}
                  </Badge>
                )}
              </Button>
            </PopoverTrigger>
            <PopoverContent align="start" className="w-56">
              <div className="space-y-4">
                <FilterSection
                  title="Status"
                  options={STATUS_OPTIONS}
                  selected={statusFilter}
                  onToggle={toggleStatusFilter}
                />
                {activeFilterCount > 0 && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="w-full text-muted-foreground"
                    onClick={() => setStatusFilter(new Set())}
                  >
                    Clear all filters
                  </Button>
                )}
              </div>
            </PopoverContent>
          </Popover>
        </div>

        {/* Table */}
        <div className="flex-1 overflow-auto">
          {loading ? (
            <div className="flex items-center justify-center h-32 text-sm text-muted-foreground">
              Loading compliance matrix...
            </div>
          ) : rows.length === 0 ? (
            <div className="flex items-center justify-center h-32 text-sm text-muted-foreground">
              No data found in 02a-compliance-matrix.md
            </div>
          ) : (
            <table className="w-full border-collapse text-sm">
              <thead className="bg-muted/50 sticky top-0 z-10">
                <tr className="border-b border-border">
                  <th className="w-[80px] p-3 text-left">
                    <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                      Req
                    </span>
                  </th>
                  <th className="p-3 text-left">
                    <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                      Requirement
                    </span>
                  </th>
                  <th className="w-[110px] p-3 text-left">
                    <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                      Category
                    </span>
                  </th>
                  <th className="w-[100px] p-3 text-left">
                    <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                      Priority
                    </span>
                  </th>
                  <th className="w-[110px] p-3 text-left">
                    <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                      Status
                    </span>
                  </th>
                  {/* FIX #19 — Proposal Section column */}
                  <th className="w-[120px] p-3 text-left">
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider cursor-help underline decoration-dotted">
                          Section
                        </span>
                      </TooltipTrigger>
                      <TooltipContent>
                        <p className="text-xs">
                          Maps this requirement to the corresponding section of your RFP
                          response document.
                        </p>
                      </TooltipContent>
                    </Tooltip>
                  </th>
                  <th className="w-[80px] p-3 text-left">
                    <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                      Risk
                    </span>
                  </th>
                  <th className="w-[130px] p-3 text-left">
                    <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                      Owner
                    </span>
                  </th>
                  <th className="w-[60px] p-3 text-left">
                    <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                      Wt.
                    </span>
                  </th>
                  <th className="p-3 text-left">
                    <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                      Evidence / Notes
                    </span>
                  </th>
                  <th className="w-[50px] p-3 text-left">
                    <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                      Edit
                    </span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {filteredRows.map((row) => (
                  <tr
                    key={row.reqRef}
                    className={cn(
                      "border-b border-border transition-colors hover:bg-[#2563EB]/5 group",
                      row.complianceStatus === "Gap" && "border-l-[3px] border-l-[#DC2626]",
                      row.complianceStatus === "At Risk" &&
                        "border-l-[3px] border-l-[#EA580C]"
                    )}
                  >
                    <td className="p-3">
                      <span className="text-xs font-mono text-muted-foreground">
                        {row.reqRef}
                      </span>
                    </td>
                    <td className="p-3">
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <span className="text-sm text-foreground line-clamp-2 cursor-default">
                            {row.requirementText}
                          </span>
                        </TooltipTrigger>
                        <TooltipContent side="bottom" className="max-w-sm">
                          <p className="text-xs">{row.requirementText}</p>
                        </TooltipContent>
                      </Tooltip>
                    </td>
                    <td className="p-3">
                      <span className="text-xs text-muted-foreground">{row.category}</span>
                    </td>
                    {/* FIX #15 — SA override priority indicator */}
                    <td className="p-3">
                      {row.saOverridePriority ? (
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <span className="text-xs text-muted-foreground">
                              {row.saOverridePriority}{" "}
                              <Badge className="bg-[#2563EB] hover:bg-[#2563EB] text-white text-[9px] px-1 py-0">
                                SA
                              </Badge>
                            </span>
                          </TooltipTrigger>
                          <TooltipContent>
                            <p className="text-xs">
                              Priority was updated in the Requirements tab.
                              <br />
                              Original in compliance matrix: {row.priority}
                            </p>
                          </TooltipContent>
                        </Tooltip>
                      ) : (
                        <span className="text-xs text-muted-foreground">{row.priority}</span>
                      )}
                    </td>
                    <td className="p-3">
                      <ComplianceBadge status={row.complianceStatus} />
                    </td>
                    {/* FIX #19 — Proposal Section cell */}
                    <td className="p-3">
                      <span className="text-xs text-muted-foreground">
                        {row.proposalSection || "\u2014"}
                      </span>
                    </td>
                    <td className="p-3">
                      <RiskDot risk={row.riskLevel} />
                    </td>
                    <td className="p-3">
                      <span className="text-xs text-muted-foreground">{row.owner}</span>
                    </td>
                    <td className="p-3">
                      <span className="text-xs text-muted-foreground">{row.evalWeight}</span>
                    </td>
                    <td className="p-3">
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <span className="text-xs text-muted-foreground line-clamp-2 cursor-default">
                            {row.evidenceProof}
                            {row.notes && row.notes !== row.evidenceProof && (
                              <span className="text-muted-foreground/60">
                                {" "}
                                — {row.notes}
                              </span>
                            )}
                          </span>
                        </TooltipTrigger>
                        <TooltipContent side="left" className="max-w-sm">
                          <p className="text-xs font-medium mb-1">Evidence</p>
                          <p className="text-xs">{row.evidenceProof}</p>
                          {row.notes && (
                            <>
                              <p className="text-xs font-medium mt-2 mb-1">Notes</p>
                              <p className="text-xs">{row.notes}</p>
                            </>
                          )}
                        </TooltipContent>
                      </Tooltip>
                    </td>
                    {/* FIX #17 — Edit button */}
                    <td className="p-3">
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="h-7 w-7 text-muted-foreground hover:text-[#2563EB] opacity-0 group-hover:opacity-100 transition-opacity"
                        onClick={() => handleOpenEdit(row)}
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {/* FIX #20 — Dynamic Legend */}
        <div className="p-4 border-t border-border bg-white">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-6">
              <span className="text-xs font-medium text-muted-foreground">Legend:</span>
              {(["Full", "Partial", "At Risk", "Gap", "N/A"] as const)
                .filter((s) => existingStatuses.has(s))
                .map((label) => (
                  <Badge
                    key={label}
                    variant="outline"
                    className={cn("text-xs", LEGEND_STYLES[label])}
                  >
                    {label}
                  </Badge>
                ))}
            </div>
            {total > 0 && (
              <span className="text-xs text-muted-foreground">
                {filteredRows.length === total
                  ? `${total} requirements assessed`
                  : `Showing ${filteredRows.length} of ${total} requirements`}
              </span>
            )}
          </div>
        </div>

        {/* FIX #17 — Edit Sheet */}
        <Sheet
          open={editingRow !== null}
          onOpenChange={(open) => !open && setEditingRow(null)}
        >
          <SheetContent className="w-[400px] sm:w-[540px]">
            <SheetHeader>
              <SheetTitle>Edit Compliance Row</SheetTitle>
              <SheetDescription>
                Modify compliance details for {editingRow?.reqRef}. Changes are saved to
                disk and tracked in the audit log.
              </SheetDescription>
            </SheetHeader>
            {editingRow && (
              <div className="mt-6 space-y-4">
                <div className="space-y-2">
                  <Label>Requirement</Label>
                  <Input value={editingRow.reqRef} disabled />
                </div>
                <div className="space-y-2">
                  <Label>Compliance Status</Label>
                  <Select
                    value={editDraft.complianceStatus}
                    onValueChange={(v) =>
                      setEditDraft((d) => ({
                        ...d,
                        complianceStatus: v as Compliance,
                      }))
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Full">Full (Compliant)</SelectItem>
                      <SelectItem value="Partial">Partial</SelectItem>
                      <SelectItem value="Gap">Gap</SelectItem>
                      <SelectItem value="At Risk">At Risk</SelectItem>
                      <SelectItem value="N/A">N/A</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Owner</Label>
                  <Input
                    value={editDraft.owner ?? ""}
                    onChange={(e) =>
                      setEditDraft((d) => ({ ...d, owner: e.target.value }))
                    }
                  />
                </div>
                <div className="space-y-2">
                  <Label>Evidence / Proof</Label>
                  <Textarea
                    value={editDraft.evidenceProof ?? ""}
                    onChange={(e) =>
                      setEditDraft((d) => ({ ...d, evidenceProof: e.target.value }))
                    }
                    rows={3}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Notes</Label>
                  <Textarea
                    value={editDraft.notes ?? ""}
                    onChange={(e) =>
                      setEditDraft((d) => ({ ...d, notes: e.target.value }))
                    }
                    rows={3}
                  />
                </div>
              </div>
            )}
            <SheetFooter className="mt-6">
              <Button
                type="button"
                variant="outline"
                onClick={() => setEditingRow(null)}
              >
                Cancel
              </Button>
              <Button
                type="button"
                className="bg-[#2563EB] hover:bg-[#1D4ED8] text-white"
                disabled={saving}
                onClick={handleSave}
              >
                {saving ? "Saving..." : "Save"}
              </Button>
            </SheetFooter>
          </SheetContent>
        </Sheet>
      </div>
    </TooltipProvider>
  );
}
