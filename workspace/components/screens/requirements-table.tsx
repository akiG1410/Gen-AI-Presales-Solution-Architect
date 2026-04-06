"use client";

import { useState, useEffect, useRef } from "react";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import type { Requirement, Priority, Compliance, Risk, Category } from "@/lib/data";
import type { AuditEntry } from "@/lib/audit";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription, SheetFooter } from "@/components/ui/sheet";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Popover, PopoverTrigger, PopoverContent } from "@/components/ui/popover";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuCheckboxItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  Plus,
  Search,
  Filter,
  ChevronUp,
  ChevronDown,
  Pencil,
  Trash2,
  Flag,
  ArrowUpDown,
  Clock,
  SlidersHorizontal,
} from "lucide-react";

/* ------------------------------------------------------------------ */
/*  Helper components                                                  */
/* ------------------------------------------------------------------ */

function PriorityBadge({ priority }: { priority: Priority }) {
  const styles: Record<Priority, string> = {
    "Must-Have": "bg-red-100 text-red-700 border-red-200",
    "Should-Have": "bg-amber-100 text-amber-700 border-amber-200",
    "Could-Have": "bg-blue-100 text-blue-700 border-blue-200",
    "Won't-Have": "bg-gray-100 text-gray-600 border-gray-200",
  };

  return (
    <Badge variant="outline" className={cn("text-xs font-medium", styles[priority])}>
      {priority}
    </Badge>
  );
}

function ComplianceBadge({ compliance }: { compliance: Compliance }) {
  const styles: Record<Compliance, string> = {
    Full: "bg-green-100 text-green-700 border-green-200",
    Partial: "bg-amber-100 text-amber-700 border-amber-200",
    Gap: "bg-red-100 text-red-700 border-red-200",
    "N/A": "bg-gray-100 text-gray-500 border-gray-200",
    "At Risk": "bg-orange-100 text-orange-700 border-orange-200",
  };

  return (
    <Badge variant="outline" className={cn("text-xs font-medium", styles[compliance])}>
      {compliance}
    </Badge>
  );
}

function RiskIndicator({ risk }: { risk: Risk }) {
  if (risk === "Low") return null;

  return (
    <Flag
      className={cn(
        "w-4 h-4",
        risk === "High" ? "text-red-500 fill-red-500" : "text-amber-500 fill-amber-500"
      )}
    />
  );
}

function PriorityDot({ priority }: { priority: Priority }) {
  const colors: Record<Priority, string> = {
    "Must-Have": "bg-red-500",
    "Should-Have": "bg-amber-500",
    "Could-Have": "bg-blue-500",
    "Won't-Have": "bg-gray-400",
  };

  return <span className={cn("w-2 h-2 rounded-full flex-shrink-0", colors[priority])} />;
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
        const id = `filter-${title}-${opt}`.replace(/[^a-zA-Z0-9-]/g, "-");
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

const TOGGLEABLE_COLUMNS = [
  { key: "category", label: "Category" },
  { key: "priority", label: "Priority" },
  { key: "compliance", label: "Compliance" },
  { key: "risk", label: "Risk" },
  { key: "mapping", label: "Mapping" },
  { key: "source", label: "Source" },
  { key: "modifiedBy", label: "Modified By" },
  { key: "evalWeight", label: "Eval Weight" },
  { key: "responseOwner", label: "Owner" },
  { key: "competitiveAngle", label: "Competitive" },
  { key: "dependencies", label: "Dependencies" },
  { key: "notes", label: "Notes" },
];

const ALL_COLUMN_KEYS = TOGGLEABLE_COLUMNS.map((c) => c.key);

const PRIORITY_OPTIONS: Priority[] = ["Must-Have", "Should-Have", "Could-Have", "Won't-Have"];
const COMPLIANCE_OPTIONS: Compliance[] = ["Full", "Partial", "Gap", "At Risk", "N/A"];
const RISK_OPTIONS: Risk[] = ["High", "Medium", "Low"];
const CATEGORY_OPTIONS: Category[] = [
  "Functional", "Non-Functional", "Integration", "Security", "Data",
  "Technical/Architecture", "AI Model", "Compliance/Regulatory",
  "Operational/MLOps", "Vendor/Commercial",
];
const MODIFIED_BY_OPTIONS = ["Agent", "SA"];

/* ------------------------------------------------------------------ */
/*  Filters type                                                       */
/* ------------------------------------------------------------------ */

interface Filters {
  priority: Set<string>;
  compliance: Set<string>;
  risk: Set<string>;
  category: Set<string>;
  modifiedBy: Set<string>;
}

type FilterKey = keyof Filters;

const EMPTY_FILTERS: Filters = {
  priority: new Set(),
  compliance: new Set(),
  risk: new Set(),
  category: new Set(),
  modifiedBy: new Set(),
};

/* ------------------------------------------------------------------ */
/*  Main component                                                     */
/* ------------------------------------------------------------------ */

interface RequirementsTableProps {
  onSave?: () => void;
  onPendingChange?: () => void;
  highlightReqId?: string | null;
  onClearHighlight?: () => void;
}

export function RequirementsTable({ onSave, onPendingChange, highlightReqId, onClearHighlight }: RequirementsTableProps) {
  /* --- State ---------------------------------------------------- */
  const [requirements, setRequirements] = useState<Requirement[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedRows, setSelectedRows] = useState<Set<string>>(new Set());
  const [searchQuery, setSearchQuery] = useState("");
  const [editingRow, setEditingRow] = useState<Requirement | null>(null);
  const [editDraft, setEditDraft] = useState<Partial<Requirement>>({});
  const [saving, setSaving] = useState(false);
  const [sortColumn, setSortColumn] = useState<string | null>("id");
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("asc");
  const [historyReqId, setHistoryReqId] = useState<string | null>(null);
  const [auditEntries, setAuditEntries] = useState<AuditEntry[]>([]);
  const [loadingHistory, setLoadingHistory] = useState(false);

  // FIX #2 — Delete
  const [deleteTarget, setDeleteTarget] = useState<Requirement | null>(null);
  const [deleting, setDeleting] = useState(false);

  // FIX #8 — Filters
  const [filters, setFilters] = useState<Filters>({ ...EMPTY_FILTERS });

  // FIX #12/#13 — Column visibility
  const HIDDEN_BY_DEFAULT = new Set(["evalWeight", "responseOwner", "competitiveAngle", "dependencies", "notes"]);
  const [visibleColumns, setVisibleColumns] = useState<Set<string>>(
    () => new Set(ALL_COLUMN_KEYS.filter(k => !HIDDEN_BY_DEFAULT.has(k)))
  );
  const initialColumnsSet = useRef(false);

  // FIX #10 — Bulk actions
  const [bulkDeleteOpen, setBulkDeleteOpen] = useState(false);

  // FIX #25 — Highlight from Win Themes navigation
  useEffect(() => {
    if (!highlightReqId) return;
    const el = document.getElementById(`req-row-${highlightReqId}`);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "center" });
      el.classList.add("ring-2", "ring-[#2563EB]", "bg-[#2563EB]/10");
      const timer = setTimeout(() => {
        el.classList.remove("ring-2", "ring-[#2563EB]", "bg-[#2563EB]/10");
        onClearHighlight?.();
      }, 2000);
      return () => clearTimeout(timer);
    }
    onClearHighlight?.();
  }, [highlightReqId, onClearHighlight]);

  /* --- Data fetch ----------------------------------------------- */
  useEffect(() => {
    fetch("/api/requirements")
      .then((r) => (r.ok ? r.json() : []))
      .then((data) => {
        setRequirements(data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  /* --- Auto-hide sparse columns --------------------------------- */
  useEffect(() => {
    if (requirements.length === 0 || initialColumnsSet.current) return;
    initialColumnsSet.current = true;
    const threshold = requirements.length * 0.8;
    const hidden = ALL_COLUMN_KEYS.filter((col) => {
      const emptyCount = requirements.filter((r) => {
        const val = (r as Record<string, unknown>)[col];
        return !val || val === "";
      }).length;
      return emptyCount >= threshold;
    });
    if (hidden.length > 0) {
      setVisibleColumns((prev) => {
        const next = new Set(prev);
        hidden.forEach((col) => next.delete(col));
        return next;
      });
    }
  }, [requirements]);

  /* --- Computed -------------------------------------------------- */
  const stats = {
    mustHave: requirements.filter((r) => r.priority === "Must-Have").length,
    shouldHave: requirements.filter((r) => r.priority === "Should-Have").length,
    couldHave: requirements.filter((r) => r.priority === "Could-Have").length,
  };

  const activeFilterCount =
    filters.priority.size +
    filters.compliance.size +
    filters.risk.size +
    filters.category.size +
    filters.modifiedBy.size;

  const searchFiltered = requirements.filter((req) => {
    // Text search
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      if (
        !req.title.toLowerCase().includes(q) &&
        !req.id.toLowerCase().includes(q)
      ) {
        return false;
      }
    }
    // Dimension filters — AND across groups, OR within each group
    if (filters.priority.size > 0 && !filters.priority.has(req.priority)) return false;
    if (filters.compliance.size > 0 && !filters.compliance.has(req.compliance)) return false;
    if (filters.risk.size > 0 && !filters.risk.has(req.risk)) return false;
    if (filters.category.size > 0 && !filters.category.has(req.category)) return false;
    if (filters.modifiedBy.size > 0 && !filters.modifiedBy.has(req.modifiedBy ?? "Agent"))
      return false;
    return true;
  });

  const filteredRequirements = [...searchFiltered].sort((a, b) => {
    if (!sortColumn) return 0;
    const dir = sortDirection === "asc" ? 1 : -1;
    if (sortColumn === "id") {
      const aNum = parseInt(a.id.replace(/\D/g, ""), 10);
      const bNum = parseInt(b.id.replace(/\D/g, ""), 10);
      return (aNum - bNum) * dir;
    }
    const aVal = String((a as Record<string, unknown>)[sortColumn] ?? "");
    const bVal = String((b as Record<string, unknown>)[sortColumn] ?? "");
    return aVal.localeCompare(bVal) * dir;
  });

  /* --- Handlers ------------------------------------------------- */

  const handleSelectAll = () => {
    if (selectedRows.size === filteredRequirements.length) {
      setSelectedRows(new Set());
    } else {
      setSelectedRows(new Set(filteredRequirements.map((r) => r.id)));
    }
  };

  const handleSelectRow = (id: string) => {
    const newSelected = new Set(selectedRows);
    if (newSelected.has(id)) {
      newSelected.delete(id);
    } else {
      newSelected.add(id);
    }
    setSelectedRows(newSelected);
  };

  const handleSort = (column: string) => {
    if (sortColumn === column) {
      setSortDirection(sortDirection === "asc" ? "desc" : "asc");
    } else {
      setSortColumn(column);
      setSortDirection("asc");
    }
  };

  const handleOpenEdit = (req: Requirement) => {
    setEditingRow(req);
    setEditDraft({ ...req });
  };

  const handleSave = async () => {
    if (!editingRow) return;
    setSaving(true);
    const updated: Requirement = { ...editingRow, ...editDraft };
    try {
      const res = await fetch(`/api/requirements/${editingRow.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updated),
      });
      if (res.ok) {
        const { updated: saved } = await res.json();
        setRequirements((prev) => prev.map((r) => (r.id === saved.id ? saved : r)));
        setEditingRow(null);
        onSave?.();
        onPendingChange?.();
      }
    } finally {
      setSaving(false);
    }
  };

  // FIX #2 — Delete single requirement
  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/requirements/${deleteTarget.id}`, {
        method: "DELETE",
      });
      if (res.ok) {
        setRequirements((prev) => prev.filter((r) => r.id !== deleteTarget.id));
        selectedRows.delete(deleteTarget.id);
        setSelectedRows(new Set(selectedRows));
        toast.success(`Deleted ${deleteTarget.id}`);
        onSave?.();
        onPendingChange?.();
      } else {
        toast.error("Failed to delete requirement");
      }
    } catch {
      toast.error("Failed to delete requirement");
    } finally {
      setDeleting(false);
      setDeleteTarget(null);
    }
  };

  // FIX #8 — Filter toggles
  const toggleFilter = (group: FilterKey, value: string) => {
    setFilters((prev) => {
      const next = new Set(prev[group]);
      if (next.has(value)) next.delete(value);
      else next.add(value);
      return { ...prev, [group]: next };
    });
  };

  const clearAllFilters = () => {
    setFilters({
      priority: new Set(),
      compliance: new Set(),
      risk: new Set(),
      category: new Set(),
      modifiedBy: new Set(),
    });
  };

  // FIX #10 — Bulk actions
  const handleBulkPriorityChange = async (newPriority: Priority) => {
    const ids = Array.from(selectedRows);
    const results = await Promise.allSettled(
      ids.map(async (id) => {
        const req = requirements.find((r) => r.id === id);
        if (!req) throw new Error("not found");
        const res = await fetch(`/api/requirements/${id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ ...req, priority: newPriority }),
        });
        if (!res.ok) throw new Error("failed");
        const { updated } = await res.json();
        return updated as Requirement;
      })
    );

    const updatedReqs = results
      .filter(
        (r): r is PromiseFulfilledResult<Requirement> => r.status === "fulfilled"
      )
      .map((r) => r.value);

    setRequirements((prev) =>
      prev.map((r) => {
        const u = updatedReqs.find((x) => x.id === r.id);
        return u ?? r;
      })
    );

    const failed = results.filter((r) => r.status === "rejected").length;
    if (failed > 0) {
      toast.error(`${failed} of ${ids.length} updates failed`);
    } else {
      toast.success(`Updated priority for ${updatedReqs.length} requirements`);
    }
    setSelectedRows(new Set());
    onSave?.();
    onPendingChange?.();
  };

  const handleExportSelected = async () => {
    const selected = requirements.filter((r) => selectedRows.has(r.id));
    const header = "| ID | Requirement | Category | Priority | Compliance | Risk |";
    const sep = "|---|---|---|---|---|---|";
    const rows = selected.map(
      (r) =>
        `| ${r.id} | ${r.title} | ${r.category} | ${r.priority} | ${r.compliance} | ${r.risk} |`
    );
    const md = [header, sep, ...rows].join("\n");
    await navigator.clipboard.writeText(md);
    toast.success(`${selected.length} requirements copied to clipboard`);
  };

  const handleBulkDelete = async () => {
    const ids = Array.from(selectedRows);
    const results = await Promise.allSettled(
      ids.map((id) =>
        fetch(`/api/requirements/${id}`, { method: "DELETE" }).then((r) =>
          r.ok ? id : Promise.reject("failed")
        )
      )
    );

    const deletedIds = new Set(
      results
        .filter((r): r is PromiseFulfilledResult<string> => r.status === "fulfilled")
        .map((r) => r.value)
    );

    setRequirements((prev) => prev.filter((r) => !deletedIds.has(r.id)));

    const failed = results.filter((r) => r.status === "rejected").length;
    if (failed > 0) {
      toast.error(`${failed} of ${ids.length} deletions failed`);
    } else {
      toast.success(`Deleted ${deletedIds.size} requirements`);
    }
    setSelectedRows(new Set());
    setBulkDeleteOpen(false);
    onSave?.();
    onPendingChange?.();
  };

  const handleOpenHistory = async (reqId: string) => {
    setHistoryReqId(reqId);
    setAuditEntries([]);
    setLoadingHistory(true);
    try {
      const data = await fetch(
        `/api/audit?reqId=${encodeURIComponent(reqId)}`
      ).then((r) => (r.ok ? r.json() : []));
      setAuditEntries(data);
    } finally {
      setLoadingHistory(false);
    }
  };

  /* --- Sub-components ------------------------------------------- */

  const SortIcon = ({ column }: { column: string }) => {
    if (sortColumn !== column) {
      return <ArrowUpDown className="w-3 h-3 ml-1 opacity-50" />;
    }
    return sortDirection === "asc" ? (
      <ChevronUp className="w-3 h-3 ml-1" />
    ) : (
      <ChevronDown className="w-3 h-3 ml-1" />
    );
  };

  const col = (key: string) => visibleColumns.has(key);

  /* --- Render --------------------------------------------------- */
  return (
    <TooltipProvider>
      <div className="flex flex-col h-full">
        {/* Toolbar */}
        <div className="flex items-center justify-between p-4 border-b border-border bg-white">
          <div className="flex items-center gap-3">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                placeholder="Search requirements..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9 w-64"
              />
            </div>

            {/* FIX #8 — Filter popover */}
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
              <PopoverContent align="start" className="w-72 max-h-[420px] overflow-y-auto">
                <div className="space-y-4">
                  <FilterSection
                    title="Priority"
                    options={PRIORITY_OPTIONS}
                    selected={filters.priority}
                    onToggle={(v) => toggleFilter("priority", v)}
                  />
                  <FilterSection
                    title="Compliance"
                    options={COMPLIANCE_OPTIONS}
                    selected={filters.compliance}
                    onToggle={(v) => toggleFilter("compliance", v)}
                  />
                  <FilterSection
                    title="Risk"
                    options={RISK_OPTIONS}
                    selected={filters.risk}
                    onToggle={(v) => toggleFilter("risk", v)}
                  />
                  <FilterSection
                    title="Category"
                    options={CATEGORY_OPTIONS}
                    selected={filters.category}
                    onToggle={(v) => toggleFilter("category", v)}
                  />
                  <FilterSection
                    title="Modified By"
                    options={MODIFIED_BY_OPTIONS}
                    selected={filters.modifiedBy}
                    onToggle={(v) => toggleFilter("modifiedBy", v)}
                  />
                  {activeFilterCount > 0 && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="w-full text-muted-foreground"
                      onClick={clearAllFilters}
                    >
                      Clear all filters
                    </Button>
                  )}
                </div>
              </PopoverContent>
            </Popover>

            {/* FIX #12/#13 — Column visibility */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="sm">
                  <SlidersHorizontal className="w-4 h-4 mr-2" />
                  Columns
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start" className="w-48">
                <DropdownMenuLabel>Toggle columns</DropdownMenuLabel>
                <DropdownMenuSeparator />
                {TOGGLEABLE_COLUMNS.map((c) => (
                  <DropdownMenuCheckboxItem
                    key={c.key}
                    checked={visibleColumns.has(c.key)}
                    onCheckedChange={() => {
                      setVisibleColumns((prev) => {
                        const next = new Set(prev);
                        if (next.has(c.key)) next.delete(c.key);
                        else next.add(c.key);
                        return next;
                      });
                    }}
                  >
                    {c.label}
                  </DropdownMenuCheckboxItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>

          <Tooltip>
            <TooltipTrigger asChild>
              <Button size="sm" className="bg-[#2563EB] hover:bg-[#1D4ED8] text-white">
                <Plus className="w-4 h-4 mr-2" />
                Add Requirement
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              <p className="text-xs">
                Add a requirement manually. SA-added requirements are tracked separately
                from agent-generated ones.
              </p>
            </TooltipContent>
          </Tooltip>
        </div>

        {/* FIX #10 — Bulk action bar */}
        {selectedRows.size > 0 && (
          <div className="flex items-center gap-3 px-4 py-2 border-b border-border bg-[#2563EB]/5">
            <span className="text-sm font-medium">
              {selectedRows.size} selected
            </span>
            <div className="h-4 w-px bg-border" />
            <Select onValueChange={(v) => handleBulkPriorityChange(v as Priority)}>
              <SelectTrigger className="w-[160px] h-8 text-sm">
                <SelectValue placeholder="Change Priority" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Must-Have">Must-Have</SelectItem>
                <SelectItem value="Should-Have">Should-Have</SelectItem>
                <SelectItem value="Could-Have">Could-Have</SelectItem>
                <SelectItem value="Won't-Have">Won&apos;t-Have</SelectItem>
              </SelectContent>
            </Select>
            <Button type="button" variant="outline" size="sm" onClick={handleExportSelected}>
              Export Selected
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="text-red-600 hover:text-red-700 border-red-200 hover:border-red-300"
              onClick={() => setBulkDeleteOpen(true)}
            >
              <Trash2 className="w-3.5 h-3.5 mr-1.5" />
              Delete Selected
            </Button>
            <div className="flex-1" />
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setSelectedRows(new Set())}
            >
              Clear
            </Button>
          </div>
        )}

        {/* Loading / empty state */}
        {loading && (
          <div className="flex-1 flex items-center justify-center text-sm text-muted-foreground">
            Loading requirements...
          </div>
        )}
        {!loading && requirements.length === 0 && (
          <div className="flex-1 flex items-center justify-center text-sm text-muted-foreground">
            No requirements found in 02-requirements.md
          </div>
        )}

        {/* Table */}
        {!loading && requirements.length > 0 && (
          <div className="flex-1 overflow-auto">
            <table className="w-full border-collapse">
              <thead className="bg-muted/50 sticky top-0 z-10">
                <tr className="border-b border-border">
                  {/* Checkbox — always visible */}
                  <th className="w-[30px] p-3 text-left">
                    <Checkbox
                      checked={
                        selectedRows.size === filteredRequirements.length &&
                        filteredRequirements.length > 0
                      }
                      onCheckedChange={handleSelectAll}
                    />
                  </th>
                  {/* ID — always visible */}
                  <th className="w-[70px] p-3 text-left">
                    <button
                      type="button"
                      onClick={() => handleSort("id")}
                      className="flex items-center text-xs font-semibold text-muted-foreground uppercase tracking-wider hover:text-foreground"
                    >
                      ID
                      <SortIcon column="id" />
                    </button>
                  </th>
                  {/* Title — always visible */}
                  <th className="w-[300px] p-3 text-left">
                    <button
                      type="button"
                      onClick={() => handleSort("title")}
                      className="flex items-center text-xs font-semibold text-muted-foreground uppercase tracking-wider hover:text-foreground"
                    >
                      Requirement
                      <SortIcon column="title" />
                    </button>
                  </th>
                  {col("category") && (
                    <th className="w-[100px] p-3 text-left">
                      <button
                        type="button"
                        onClick={() => handleSort("category")}
                        className="flex items-center text-xs font-semibold text-muted-foreground uppercase tracking-wider hover:text-foreground"
                      >
                        Category
                        <SortIcon column="category" />
                      </button>
                    </th>
                  )}
                  {col("priority") && (
                    <th className="w-[90px] p-3 text-left">
                      <button
                        type="button"
                        onClick={() => handleSort("priority")}
                        className="flex items-center text-xs font-semibold text-muted-foreground uppercase tracking-wider hover:text-foreground"
                      >
                        Priority
                        <SortIcon column="priority" />
                      </button>
                    </th>
                  )}
                  {col("compliance") && (
                    <th className="w-[90px] p-3 text-left">
                      <button
                        type="button"
                        onClick={() => handleSort("compliance")}
                        className="flex items-center text-xs font-semibold text-muted-foreground uppercase tracking-wider hover:text-foreground"
                      >
                        Compliance
                        <SortIcon column="compliance" />
                      </button>
                    </th>
                  )}
                  {col("risk") && (
                    <th className="w-[60px] p-3 text-left">
                      <button
                        type="button"
                        onClick={() => handleSort("risk")}
                        className="flex items-center text-xs font-semibold text-muted-foreground uppercase tracking-wider hover:text-foreground"
                      >
                        Risk
                        <SortIcon column="risk" />
                      </button>
                    </th>
                  )}
                  {col("mapping") && (
                    <th className="w-[120px] p-3 text-left">
                      <button
                        type="button"
                        onClick={() => handleSort("mapping")}
                        className="flex items-center text-xs font-semibold text-muted-foreground uppercase tracking-wider hover:text-foreground"
                      >
                        Mapping
                        <SortIcon column="mapping" />
                      </button>
                    </th>
                  )}
                  {col("source") && (
                    <th className="w-[80px] p-3 text-left">
                      <button
                        type="button"
                        onClick={() => handleSort("source")}
                        className="flex items-center text-xs font-semibold text-muted-foreground uppercase tracking-wider hover:text-foreground"
                      >
                        Source
                        <SortIcon column="source" />
                      </button>
                    </th>
                  )}
                  {col("modifiedBy") && (
                    <th className="w-[80px] p-3 text-left">
                      <button
                        type="button"
                        onClick={() => handleSort("modifiedBy")}
                        className="flex items-center text-xs font-semibold text-muted-foreground uppercase tracking-wider hover:text-foreground"
                      >
                        Modified
                        <SortIcon column="modifiedBy" />
                      </button>
                    </th>
                  )}
                  {col("evalWeight") && (
                    <th className="w-[80px] p-3 text-left">
                      <button
                        type="button"
                        onClick={() => handleSort("evalWeight")}
                        className="flex items-center text-xs font-semibold text-muted-foreground uppercase tracking-wider hover:text-foreground"
                      >
                        Eval Wt
                        <SortIcon column="evalWeight" />
                      </button>
                    </th>
                  )}
                  {col("responseOwner") && (
                    <th className="w-[80px] p-3 text-left">
                      <button
                        type="button"
                        onClick={() => handleSort("responseOwner")}
                        className="flex items-center text-xs font-semibold text-muted-foreground uppercase tracking-wider hover:text-foreground"
                      >
                        Owner
                        <SortIcon column="responseOwner" />
                      </button>
                    </th>
                  )}
                  {col("competitiveAngle") && (
                    <th className="w-[100px] p-3 text-left">
                      <button
                        type="button"
                        onClick={() => handleSort("competitiveAngle")}
                        className="flex items-center text-xs font-semibold text-muted-foreground uppercase tracking-wider hover:text-foreground"
                      >
                        Competitive
                        <SortIcon column="competitiveAngle" />
                      </button>
                    </th>
                  )}
                  {col("dependencies") && (
                    <th className="w-[100px] p-3 text-left">
                      <button
                        type="button"
                        onClick={() => handleSort("dependencies")}
                        className="flex items-center text-xs font-semibold text-muted-foreground uppercase tracking-wider hover:text-foreground"
                      >
                        Deps
                        <SortIcon column="dependencies" />
                      </button>
                    </th>
                  )}
                  {col("notes") && (
                    <th className="w-[120px] p-3 text-left">
                      <button
                        type="button"
                        onClick={() => handleSort("notes")}
                        className="flex items-center text-xs font-semibold text-muted-foreground uppercase tracking-wider hover:text-foreground"
                      >
                        Notes
                        <SortIcon column="notes" />
                      </button>
                    </th>
                  )}
                  {/* Actions — always visible */}
                  <th className="w-[80px] p-3 text-left">
                    <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                      Actions
                    </span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {filteredRequirements.map((req) => (
                  <tr
                    key={req.id}
                    id={`req-row-${req.id}`}
                    className={cn(
                      "border-b border-border transition-colors group",
                      "hover:bg-[#2563EB]/5",
                      selectedRows.has(req.id) && "bg-[#2563EB]/10"
                    )}
                  >
                    <td className="p-3">
                      <div className="flex items-center gap-2">
                        <PriorityDot priority={req.priority} />
                        <Checkbox
                          checked={selectedRows.has(req.id)}
                          onCheckedChange={() => handleSelectRow(req.id)}
                        />
                      </div>
                    </td>
                    <td className="p-3">
                      <div className="flex items-center gap-1.5">
                        <span className="text-sm font-mono text-muted-foreground">
                          {req.id}
                        </span>
                        {req.saAdded && (
                          <Badge className="bg-[#2563EB] hover:bg-[#2563EB] text-white text-[10px] px-1.5 py-0">
                            SA-added
                          </Badge>
                        )}
                        {req.priority === "Must-Have" && req.risk === "High" && (
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <Badge variant="destructive" className="text-[10px] px-1 py-0">DQ</Badge>
                            </TooltipTrigger>
                            <TooltipContent>
                              <p>Disqualification Risk — Must-Have at High risk</p>
                            </TooltipContent>
                          </Tooltip>
                        )}
                      </div>
                    </td>
                    <td className="p-3">
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <span className="text-sm text-foreground line-clamp-2 cursor-pointer hover:text-[#2563EB]">
                            {req.title}
                          </span>
                        </TooltipTrigger>
                        <TooltipContent side="bottom" className="max-w-md">
                          <p className="text-sm">{req.title}</p>
                          {req.description && (
                            <p className="text-xs text-muted-foreground mt-1">
                              {req.description}
                            </p>
                          )}
                        </TooltipContent>
                      </Tooltip>
                    </td>
                    {col("category") && (
                      <td className="p-3">
                        <span className="text-sm text-muted-foreground">
                          {req.category}
                        </span>
                      </td>
                    )}
                    {col("priority") && (
                      <td className="p-3">
                        {req.originalPriority &&
                        req.originalPriority !== req.priority ? (
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <div>
                                <PriorityBadge priority={req.priority} />
                              </div>
                            </TooltipTrigger>
                            <TooltipContent>
                              <p className="text-xs">
                                Original: {req.originalPriority}
                              </p>
                            </TooltipContent>
                          </Tooltip>
                        ) : (
                          <PriorityBadge priority={req.priority} />
                        )}
                      </td>
                    )}
                    {col("compliance") && (
                      <td className="p-3">
                        <div className="flex items-center gap-1.5">
                          {req.originalCompliance &&
                          req.originalCompliance !== req.compliance ? (
                            <Tooltip>
                              <TooltipTrigger asChild>
                                <div className="flex items-center gap-1">
                                  <ComplianceBadge compliance={req.compliance} />
                                  <span className="w-2 h-2 rounded-full bg-[#D97706] flex-shrink-0" />
                                </div>
                              </TooltipTrigger>
                              <TooltipContent className="bg-[#D97706] text-white border-[#D97706]">
                                <p className="text-xs">
                                  Original: {req.originalCompliance} (changed by SA)
                                </p>
                              </TooltipContent>
                            </Tooltip>
                          ) : (
                            <ComplianceBadge compliance={req.compliance} />
                          )}
                        </div>
                      </td>
                    )}
                    {col("risk") && (
                      <td className="p-3">
                        <RiskIndicator risk={req.risk} />
                      </td>
                    )}
                    {col("mapping") && (
                      <td className="p-3">
                        <span className="text-sm text-muted-foreground">
                          {req.mapping}
                        </span>
                      </td>
                    )}
                    {col("source") && (
                      <td className="p-3">
                        <span className="text-xs text-muted-foreground font-mono">
                          {req.source}
                        </span>
                      </td>
                    )}
                    {col("modifiedBy") && (
                      <td className="p-3">
                        {req.modifiedBy === "SA" ? (
                          <Badge className="bg-[#2563EB] hover:bg-[#2563EB] text-white text-xs">
                            SA
                          </Badge>
                        ) : (
                          <span className="text-xs text-muted-foreground">
                            Agent
                          </span>
                        )}
                      </td>
                    )}
                    {col("evalWeight") && (
                      <td className="p-3">
                        <span className="text-xs text-muted-foreground">{req.evalWeight || "—"}</span>
                      </td>
                    )}
                    {col("responseOwner") && (
                      <td className="p-3">
                        <span className="text-xs text-muted-foreground">{req.responseOwner || "—"}</span>
                      </td>
                    )}
                    {col("competitiveAngle") && (
                      <td className="p-3">
                        <span className="text-xs text-muted-foreground">{req.competitiveAngle || "—"}</span>
                      </td>
                    )}
                    {col("dependencies") && (
                      <td className="p-3">
                        <span className="text-xs text-muted-foreground">{req.dependencies || "—"}</span>
                      </td>
                    )}
                    {col("notes") && (
                      <td className="p-3">
                        <span className="text-xs text-muted-foreground">{req.notes || "—"}</span>
                      </td>
                    )}
                    <td className="p-3">
                      <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          className="h-7 w-7 text-muted-foreground hover:text-[#2563EB]"
                          onClick={() => handleOpenEdit(req)}
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          className="h-7 w-7 text-muted-foreground hover:text-red-500"
                          onClick={() => setDeleteTarget(req)}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          className="h-7 w-7 text-muted-foreground hover:text-foreground"
                          onClick={() => handleOpenHistory(req.id)}
                          title="View change history"
                        >
                          <Clock className="w-3.5 h-3.5" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Footer */}
        <div className="flex items-center justify-between p-4 border-t border-border bg-white">
          <div className="text-sm text-muted-foreground">
            Showing {filteredRequirements.length} requirements ({stats.mustHave}{" "}
            Must-Have, {stats.shouldHave} Should-Have, {stats.couldHave} Could-Have)
          </div>
          <div className="flex items-center gap-3">
            <span className="flex items-center gap-1 text-xs text-muted-foreground">
              <span className="w-2 h-2 rounded-full bg-red-500" /> Must-Have
            </span>
            <span className="flex items-center gap-1 text-xs text-muted-foreground">
              <span className="w-2 h-2 rounded-full bg-amber-500" /> Should-Have
            </span>
            <span className="flex items-center gap-1 text-xs text-muted-foreground">
              <span className="w-2 h-2 rounded-full bg-blue-500" /> Could-Have
            </span>
            <span className="flex items-center gap-1 text-xs text-muted-foreground">
              <span className="w-2 h-2 rounded-full bg-gray-400" /> Won&apos;t-Have
            </span>
          </div>
        </div>

        {/* Audit History Drawer */}
        <Sheet
          open={historyReqId !== null}
          onOpenChange={(open) => !open && setHistoryReqId(null)}
        >
          <SheetContent className="w-[400px] sm:w-[500px]">
            <SheetHeader>
              <SheetTitle>Change History</SheetTitle>
              <SheetDescription>
                SA edits to {historyReqId} tracked against the agent-generated
                original.
              </SheetDescription>
            </SheetHeader>
            <div className="mt-6">
              {loadingHistory && (
                <p className="text-sm text-muted-foreground">Loading history...</p>
              )}
              {!loadingHistory && auditEntries.length === 0 && (
                <p className="text-sm text-muted-foreground">
                  No changes recorded for this requirement.
                </p>
              )}
              {!loadingHistory && auditEntries.length > 0 && (
                <div className="space-y-3">
                  {auditEntries.map((entry, i) => (
                    <div key={i} className="border border-border rounded-lg p-3">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm font-medium capitalize">
                          {entry.field}
                        </span>
                        <span className="text-xs text-muted-foreground">
                          {new Date(entry.timestamp).toLocaleString()}
                        </span>
                      </div>
                      <div className="grid grid-cols-2 gap-2 text-xs">
                        <div>
                          <p className="text-muted-foreground mb-1">Agent original</p>
                          <p className="bg-muted rounded px-2 py-1 break-words">
                            {entry.agentValue || "\u2014"}
                          </p>
                        </div>
                        <div>
                          <p className="text-muted-foreground mb-1">SA updated</p>
                          <p className="bg-[#2563EB]/10 text-[#2563EB] rounded px-2 py-1 break-words">
                            {entry.saValue || "\u2014"}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </SheetContent>
        </Sheet>

        {/* Edit Drawer */}
        <Sheet
          open={editingRow !== null}
          onOpenChange={(open) => !open && setEditingRow(null)}
        >
          <SheetContent className="w-[400px] sm:w-[540px]">
            <SheetHeader>
              <SheetTitle>Edit Requirement</SheetTitle>
              <SheetDescription>
                Modify requirement details. Changes are saved to disk and tracked
                in the audit log.
              </SheetDescription>
            </SheetHeader>
            {editingRow && (
              <div className="mt-6 space-y-4">
                <div className="space-y-2">
                  <Label>ID</Label>
                  <Input value={editingRow.id} disabled />
                </div>
                <div className="space-y-2">
                  <Label>Requirement Text</Label>
                  <Textarea
                    value={editDraft.title ?? ""}
                    onChange={(e) =>
                      setEditDraft((d) => ({ ...d, title: e.target.value }))
                    }
                    rows={3}
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Category</Label>
                    <Select
                      value={editDraft.category}
                      onValueChange={(v) =>
                        setEditDraft((d) => ({
                          ...d,
                          category: v as Requirement["category"],
                        }))
                      }
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {CATEGORY_OPTIONS.map((cat) => (
                          <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Priority</Label>
                    <Select
                      value={editDraft.priority}
                      onValueChange={(v) =>
                        setEditDraft((d) => ({
                          ...d,
                          priority: v as Requirement["priority"],
                        }))
                      }
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Must-Have">Must-Have</SelectItem>
                        <SelectItem value="Should-Have">Should-Have</SelectItem>
                        <SelectItem value="Could-Have">Could-Have</SelectItem>
                        <SelectItem value="Won't-Have">Won&apos;t-Have</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Compliance</Label>
                    <Select
                      value={editDraft.compliance}
                      onValueChange={(v) =>
                        setEditDraft((d) => ({
                          ...d,
                          compliance: v as Requirement["compliance"],
                        }))
                      }
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Full">Full</SelectItem>
                        <SelectItem value="Partial">Partial</SelectItem>
                        <SelectItem value="Gap">Gap</SelectItem>
                        <SelectItem value="At Risk">At Risk</SelectItem>
                        <SelectItem value="N/A">N/A</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Risk</Label>
                    <Select
                      value={editDraft.risk}
                      onValueChange={(v) =>
                        setEditDraft((d) => ({
                          ...d,
                          risk: v as Requirement["risk"],
                        }))
                      }
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="High">High</SelectItem>
                        <SelectItem value="Medium">Medium</SelectItem>
                        <SelectItem value="Low">Low</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="space-y-2">
                  <Label>Solution Mapping</Label>
                  <Input
                    value={editDraft.mapping ?? ""}
                    onChange={(e) =>
                      setEditDraft((d) => ({ ...d, mapping: e.target.value }))
                    }
                    placeholder="e.g. RAG Pipeline, Agent Workflow..."
                  />
                </div>
                <div className="space-y-2">
                  <Label>Source</Label>
                  <Input
                    value={editDraft.source ?? ""}
                    onChange={(e) =>
                      setEditDraft((d) => ({ ...d, source: e.target.value }))
                    }
                  />
                </div>
                {/* Agent Analysis (read-only) */}
                {(editingRow?.evalWeight || editingRow?.responseOwner || editingRow?.competitiveAngle || editingRow?.dependencies || editingRow?.notes) && (
                  <div className="space-y-2 pt-4 border-t">
                    <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Agent Analysis</p>
                    {editingRow.evalWeight && (
                      <div>
                        <Label className="text-xs text-muted-foreground">Evaluation Weight</Label>
                        <p className="text-sm">{editingRow.evalWeight}</p>
                      </div>
                    )}
                    {editingRow.responseOwner && (
                      <div>
                        <Label className="text-xs text-muted-foreground">Response Owner</Label>
                        <p className="text-sm">{editingRow.responseOwner}</p>
                      </div>
                    )}
                    {editingRow.competitiveAngle && (
                      <div>
                        <Label className="text-xs text-muted-foreground">Competitive Angle</Label>
                        <p className="text-sm">{editingRow.competitiveAngle}</p>
                      </div>
                    )}
                    {editingRow.dependencies && (
                      <div>
                        <Label className="text-xs text-muted-foreground">Dependencies</Label>
                        <p className="text-sm">{editingRow.dependencies}</p>
                      </div>
                    )}
                    {editingRow.notes && (
                      <div>
                        <Label className="text-xs text-muted-foreground">Notes</Label>
                        <p className="text-sm">{editingRow.notes}</p>
                      </div>
                    )}
                  </div>
                )}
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

        {/* FIX #2 — Delete confirmation dialog */}
        <AlertDialog
          open={deleteTarget !== null}
          onOpenChange={(open) => !open && setDeleteTarget(null)}
        >
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Delete {deleteTarget?.id}?</AlertDialogTitle>
              <AlertDialogDescription>
                This cannot be undone. The requirement will be removed from the
                markdown file.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel disabled={deleting}>Cancel</AlertDialogCancel>
              <AlertDialogAction
                onClick={(e) => {
                  e.preventDefault();
                  handleDelete();
                }}
                disabled={deleting}
                className="bg-red-600 hover:bg-red-700 text-white"
              >
                {deleting ? "Deleting..." : "Delete"}
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>

        {/* FIX #10 — Bulk delete confirmation dialog */}
        <AlertDialog open={bulkDeleteOpen} onOpenChange={setBulkDeleteOpen}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>
                Delete {selectedRows.size} requirements?
              </AlertDialogTitle>
              <AlertDialogDescription>
                This cannot be undone. All selected requirements will be removed
                from the markdown file.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction
                onClick={(e) => {
                  e.preventDefault();
                  handleBulkDelete();
                }}
                className="bg-red-600 hover:bg-red-700 text-white"
              >
                Delete all
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </TooltipProvider>
  );
}
