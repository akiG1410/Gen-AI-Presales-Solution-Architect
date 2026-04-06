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
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Search, Pencil, ChevronDown, ChevronRight } from "lucide-react";
import type {
  ComponentMapping,
  SharedComponent,
  TechConstraint,
  AIPattern,
  Framework,
  ArchitectureLayer,
  ComponentMappingData,
} from "@/lib/data";

/* ------------------------------------------------------------------ */
/*  Constants                                                          */
/* ------------------------------------------------------------------ */

const AI_PATTERNS: AIPattern[] = [
  "Prompt Engineering",
  "RAG",
  "Fine-Tuning",
  "Single Agent + Tools",
  "Multi-Agent System",
  "Hybrid (RAG + Agents)",
];

const FRAMEWORKS: Framework[] = [
  "Semantic Kernel",
  "AutoGen/AG2",
  "LangGraph",
  "CrewAI",
  "OpenAI Agents SDK",
  "Google ADK",
  "Strands Agents",
  "N/A",
];

const ARCHITECTURE_LAYERS: ArchitectureLayer[] = [
  "Data",
  "Model",
  "Orchestration",
  "Application",
  "Infrastructure",
  "Security",
];

const PATTERN_COLORS: Record<AIPattern, string> = {
  "Prompt Engineering": "bg-gray-100 text-gray-700 border-gray-200",
  RAG: "bg-blue-100 text-blue-700 border-blue-200",
  "Fine-Tuning": "bg-purple-100 text-purple-700 border-purple-200",
  "Single Agent + Tools": "bg-amber-100 text-amber-700 border-amber-200",
  "Multi-Agent System": "bg-rose-100 text-rose-700 border-rose-200",
  "Hybrid (RAG + Agents)": "bg-teal-100 text-teal-700 border-teal-200",
};

/* ------------------------------------------------------------------ */
/*  Helper components                                                  */
/* ------------------------------------------------------------------ */

function PatternBadge({ pattern }: { pattern: AIPattern }) {
  return (
    <Badge
      variant="outline"
      className={cn("text-xs font-medium whitespace-nowrap", PATTERN_COLORS[pattern])}
    >
      {pattern}
    </Badge>
  );
}

/* ------------------------------------------------------------------ */
/*  Main component                                                     */
/* ------------------------------------------------------------------ */

interface ComponentMappingTableProps {
  onPendingChange?: () => void;
  onSave?: () => void;
}

export function ComponentMappingTable({
  onPendingChange,
  onSave,
}: ComponentMappingTableProps) {
  const [mappings, setMappings] = useState<ComponentMapping[]>([]);
  const [sharedComponents, setSharedComponents] = useState<SharedComponent[]>([]);
  const [techConstraints, setTechConstraints] = useState<TechConstraint[]>([]);
  const [loading, setLoading] = useState(true);

  // Search
  const [searchQuery, setSearchQuery] = useState("");

  // Edit
  const [editingRow, setEditingRow] = useState<ComponentMapping | null>(null);
  const [editDraft, setEditDraft] = useState<Partial<ComponentMapping>>({});
  const [saving, setSaving] = useState(false);

  // Collapsible sections
  const [sharedOpen, setSharedOpen] = useState(false);
  const [constraintsOpen, setConstraintsOpen] = useState(false);

  useEffect(() => {
    fetch("/api/component-mappings")
      .then((r) => r.json())
      .then((data: ComponentMappingData) => {
        setMappings(data.mappings);
        setSharedComponents(data.sharedComponents);
        setTechConstraints(data.techConstraints);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  // Computed stats
  const uniquePatterns = new Set(mappings.map((m) => m.aiPattern));

  // Filter
  const filteredMappings = mappings.filter((m) => {
    if (!searchQuery) return true;
    const q = searchQuery.toLowerCase();
    return (
      m.reqCluster.toLowerCase().includes(q) ||
      m.useCase.toLowerCase().includes(q) ||
      m.aiPattern.toLowerCase().includes(q) ||
      m.framework.toLowerCase().includes(q) ||
      m.keyComponents.toLowerCase().includes(q)
    );
  });

  // Edit handlers
  const handleOpenEdit = (row: ComponentMapping) => {
    setEditingRow(row);
    setEditDraft({ ...row });
  };

  const handleLayerToggle = (layer: ArchitectureLayer) => {
    setEditDraft((d) => {
      const current = d.architectureLayers ?? [];
      const next = current.includes(layer)
        ? current.filter((l) => l !== layer)
        : [...current, layer];
      return { ...d, architectureLayers: next };
    });
  };

  const handleSave = async () => {
    if (!editingRow) return;
    setSaving(true);
    const updated: ComponentMapping = {
      ...editingRow,
      ...editDraft,
    } as ComponentMapping;
    try {
      const res = await fetch(`/api/component-mappings/${editingRow.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updated),
      });
      if (res.ok) {
        const result = await res.json();
        setMappings((prev) =>
          prev.map((m) => (m.id === editingRow.id ? result.updated : m))
        );
        setEditingRow(null);
        toast.success(`Updated ${editingRow.id}`);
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

  return (
    <TooltipProvider>
      <div className="flex flex-col h-full">
        {/* Summary Bar */}
        <div className="p-4 border-b border-border bg-white">
          <div className="flex items-center justify-between">
            <p className="text-sm text-muted-foreground">
              <span className="text-foreground font-semibold">{mappings.length} requirements</span>{" "}
              mapped across{" "}
              <span className="text-foreground font-semibold">{uniquePatterns.size} AI patterns</span>
            </p>
            <div className="flex items-center gap-2">
              {AI_PATTERNS.filter((p) => uniquePatterns.has(p)).map((p) => (
                <PatternBadge key={p} pattern={p} />
              ))}
            </div>
          </div>
        </div>

        {/* Search Toolbar */}
        <div className="flex items-center gap-3 p-4 border-b border-border bg-white">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search mappings..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9 w-64"
            />
          </div>
          {searchQuery && (
            <span className="text-xs text-muted-foreground">
              {filteredMappings.length} of {mappings.length} shown
            </span>
          )}
        </div>

        {/* Table */}
        <div className="flex-1 overflow-auto">
          {loading ? (
            <div className="flex items-center justify-center h-32 text-sm text-muted-foreground">
              Loading component mappings...
            </div>
          ) : mappings.length === 0 ? (
            <div className="flex items-center justify-center h-32 text-sm text-muted-foreground">
              No data found in 03-component-mapping.md
            </div>
          ) : (
            <>
              <table className="w-full border-collapse text-sm">
                <thead className="bg-muted/50 sticky top-0 z-10">
                  <tr className="border-b border-border">
                    <th className="w-[140px] p-3 text-left">
                      <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                        Req Cluster
                      </span>
                    </th>
                    <th className="p-3 text-left">
                      <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                        Use Case
                      </span>
                    </th>
                    <th className="w-[160px] p-3 text-left">
                      <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                        AI Pattern
                      </span>
                    </th>
                    <th className="w-[130px] p-3 text-left">
                      <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                        Framework
                      </span>
                    </th>
                    <th className="p-3 text-left">
                      <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                        Key Components
                      </span>
                    </th>
                    <th className="w-[160px] p-3 text-left">
                      <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                        Arch Layers
                      </span>
                    </th>
                    <th className="w-[60px] p-3 text-center">
                      <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                        Shared
                      </span>
                    </th>
                    <th className="p-3 text-left">
                      <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                        Rationale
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
                  {filteredMappings.map((m) => (
                    <tr
                      key={m.id}
                      className="border-b border-border transition-colors hover:bg-[#2563EB]/5 group"
                    >
                      <td className="p-3">
                        <span className="text-xs font-mono text-muted-foreground">
                          {m.reqCluster}
                        </span>
                      </td>
                      <td className="p-3">
                        <div className="flex items-center gap-1.5">
                          <span className="text-sm text-foreground">{m.useCase}</span>
                          {m.modifiedBy === "SA" && (
                            <Badge className="bg-[#2563EB] hover:bg-[#2563EB] text-white text-[9px] px-1 py-0">
                              SA
                            </Badge>
                          )}
                        </div>
                      </td>
                      <td className="p-3">
                        <PatternBadge pattern={m.aiPattern} />
                      </td>
                      <td className="p-3">
                        <span className="text-xs text-muted-foreground">{m.framework}</span>
                      </td>
                      <td className="p-3">
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <span className="text-xs text-muted-foreground line-clamp-2 cursor-default">
                              {m.keyComponents}
                            </span>
                          </TooltipTrigger>
                          <TooltipContent side="bottom" className="max-w-sm">
                            <p className="text-xs">{m.keyComponents}</p>
                          </TooltipContent>
                        </Tooltip>
                      </td>
                      <td className="p-3">
                        <div className="flex flex-wrap gap-1">
                          {m.architectureLayers.map((layer) => (
                            <span
                              key={layer}
                              className="text-[10px] bg-muted px-1.5 py-0.5 rounded text-muted-foreground"
                            >
                              {layer}
                            </span>
                          ))}
                        </div>
                      </td>
                      <td className="p-3 text-center">
                        <span
                          className={cn(
                            "text-xs font-medium",
                            m.shared ? "text-green-600" : "text-muted-foreground"
                          )}
                        >
                          {m.shared ? "Y" : "N"}
                        </span>
                      </td>
                      <td className="p-3">
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <span className="text-xs text-muted-foreground line-clamp-2 cursor-default">
                              {m.rationale}
                            </span>
                          </TooltipTrigger>
                          <TooltipContent side="left" className="max-w-sm">
                            <p className="text-xs">{m.rationale}</p>
                          </TooltipContent>
                        </Tooltip>
                      </td>
                      <td className="p-3">
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          className="h-7 w-7 text-muted-foreground hover:text-[#2563EB] opacity-0 group-hover:opacity-100 transition-opacity"
                          onClick={() => handleOpenEdit(m)}
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {/* Collapsible: Shared Components */}
              <div className="border-t border-border">
                <Collapsible open={sharedOpen} onOpenChange={setSharedOpen}>
                  <CollapsibleTrigger asChild>
                    <button
                      type="button"
                      className="flex items-center gap-2 w-full p-4 text-left hover:bg-muted/50 transition-colors"
                    >
                      {sharedOpen ? (
                        <ChevronDown className="w-4 h-4 text-muted-foreground" />
                      ) : (
                        <ChevronRight className="w-4 h-4 text-muted-foreground" />
                      )}
                      <span className="text-sm font-semibold text-foreground">
                        Shared Components
                      </span>
                      <Badge variant="outline" className="text-xs">
                        {sharedComponents.length}
                      </Badge>
                    </button>
                  </CollapsibleTrigger>
                  <CollapsibleContent>
                    <div className="px-4 pb-4">
                      <table className="w-full border-collapse text-sm">
                        <thead className="bg-muted/50">
                          <tr className="border-b border-border">
                            <th className="p-3 text-left">
                              <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                                Component
                              </span>
                            </th>
                            <th className="p-3 text-left">
                              <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                                Used By
                              </span>
                            </th>
                            <th className="w-[120px] p-3 text-center">
                              <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                                Discount
                              </span>
                            </th>
                            <th className="w-[100px] p-3 text-center">
                              <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                                Est. Savings
                              </span>
                            </th>
                          </tr>
                        </thead>
                        <tbody>
                          {sharedComponents.map((sc) => (
                            <tr
                              key={sc.id}
                              className="border-b border-border hover:bg-muted/30"
                            >
                              <td className="p-3 text-sm text-foreground font-medium">
                                {sc.component}
                              </td>
                              <td className="p-3 text-xs text-muted-foreground">
                                {sc.usedBy}
                              </td>
                              <td className="p-3 text-center">
                                <span
                                  className={cn(
                                    "text-xs font-medium",
                                    sc.discountEligible
                                      ? "text-green-600"
                                      : "text-muted-foreground"
                                  )}
                                >
                                  {sc.discountEligible ? "Yes" : "No"}
                                </span>
                              </td>
                              <td className="p-3 text-center">
                                <span className="text-xs font-medium text-foreground">
                                  {sc.estSavings}
                                </span>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </CollapsibleContent>
                </Collapsible>
              </div>

              {/* Collapsible: Tech Constraints */}
              <div className="border-t border-border">
                <Collapsible open={constraintsOpen} onOpenChange={setConstraintsOpen}>
                  <CollapsibleTrigger asChild>
                    <button
                      type="button"
                      className="flex items-center gap-2 w-full p-4 text-left hover:bg-muted/50 transition-colors"
                    >
                      {constraintsOpen ? (
                        <ChevronDown className="w-4 h-4 text-muted-foreground" />
                      ) : (
                        <ChevronRight className="w-4 h-4 text-muted-foreground" />
                      )}
                      <span className="text-sm font-semibold text-foreground">
                        Technology Constraints
                      </span>
                      <Badge variant="outline" className="text-xs">
                        {techConstraints.length}
                      </Badge>
                    </button>
                  </CollapsibleTrigger>
                  <CollapsibleContent>
                    <div className="px-4 pb-4">
                      <table className="w-full border-collapse text-sm">
                        <thead className="bg-muted/50">
                          <tr className="border-b border-border">
                            <th className="p-3 text-left">
                              <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                                Constraint
                              </span>
                            </th>
                            <th className="p-3 text-left">
                              <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                                Source
                              </span>
                            </th>
                            <th className="p-3 text-left">
                              <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                                Impact on Selection
                              </span>
                            </th>
                          </tr>
                        </thead>
                        <tbody>
                          {techConstraints.map((tc) => (
                            <tr
                              key={tc.id}
                              className="border-b border-border hover:bg-muted/30"
                            >
                              <td className="p-3 text-sm text-foreground font-medium">
                                {tc.constraint}
                              </td>
                              <td className="p-3 text-xs text-muted-foreground">
                                {tc.source}
                              </td>
                              <td className="p-3 text-xs text-muted-foreground">
                                {tc.impact}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </CollapsibleContent>
                </Collapsible>
              </div>
            </>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-border bg-white">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-6">
              <span className="text-xs font-medium text-muted-foreground">Legend:</span>
              {AI_PATTERNS.filter((p) => uniquePatterns.has(p)).map((p) => (
                <PatternBadge key={p} pattern={p} />
              ))}
            </div>
            <span className="text-xs text-muted-foreground">
              {filteredMappings.length === mappings.length
                ? `${mappings.length} component mappings`
                : `Showing ${filteredMappings.length} of ${mappings.length} mappings`}
            </span>
          </div>
        </div>

        {/* Edit Sheet */}
        <Sheet
          open={editingRow !== null}
          onOpenChange={(open) => !open && setEditingRow(null)}
        >
          <SheetContent className="w-[400px] sm:w-[540px] overflow-y-auto">
            <SheetHeader>
              <SheetTitle>Edit Component Mapping</SheetTitle>
              <SheetDescription>
                Modify mapping details for {editingRow?.id} ({editingRow?.reqCluster}).
                Changes are saved to disk and tracked in the audit log.
              </SheetDescription>
            </SheetHeader>
            {editingRow && (
              <div className="mt-6 space-y-4">
                <div className="space-y-2">
                  <Label>Req Cluster</Label>
                  <Input value={editingRow.reqCluster} disabled />
                </div>
                <div className="space-y-2">
                  <Label>Use Case</Label>
                  <Input
                    value={editDraft.useCase ?? ""}
                    onChange={(e) =>
                      setEditDraft((d) => ({ ...d, useCase: e.target.value }))
                    }
                  />
                </div>
                <div className="space-y-2">
                  <Label>AI Pattern</Label>
                  <Select
                    value={editDraft.aiPattern}
                    onValueChange={(v) =>
                      setEditDraft((d) => ({ ...d, aiPattern: v as AIPattern }))
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {AI_PATTERNS.map((p) => (
                        <SelectItem key={p} value={p}>
                          {p}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Framework</Label>
                  <Select
                    value={editDraft.framework}
                    onValueChange={(v) =>
                      setEditDraft((d) => ({ ...d, framework: v as Framework }))
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {FRAMEWORKS.map((f) => (
                        <SelectItem key={f} value={f}>
                          {f}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Key Components</Label>
                  <Textarea
                    value={editDraft.keyComponents ?? ""}
                    onChange={(e) =>
                      setEditDraft((d) => ({ ...d, keyComponents: e.target.value }))
                    }
                    rows={2}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Architecture Layers</Label>
                  <div className="grid grid-cols-3 gap-2">
                    {ARCHITECTURE_LAYERS.map((layer) => {
                      const checked = (editDraft.architectureLayers ?? []).includes(layer);
                      const layerId = `edit-layer-${layer}`;
                      return (
                        <div key={layer} className="flex items-center gap-2">
                          <Checkbox
                            id={layerId}
                            checked={checked}
                            onCheckedChange={() => handleLayerToggle(layer)}
                          />
                          <label
                            htmlFor={layerId}
                            className="text-sm cursor-pointer select-none"
                          >
                            {layer}
                          </label>
                        </div>
                      );
                    })}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Checkbox
                    id="edit-shared"
                    checked={editDraft.shared ?? false}
                    onCheckedChange={(checked) =>
                      setEditDraft((d) => ({ ...d, shared: !!checked }))
                    }
                  />
                  <label
                    htmlFor="edit-shared"
                    className="text-sm cursor-pointer select-none"
                  >
                    Shared component
                  </label>
                </div>
                <div className="space-y-2">
                  <Label>Rationale</Label>
                  <Textarea
                    value={editDraft.rationale ?? ""}
                    onChange={(e) =>
                      setEditDraft((d) => ({ ...d, rationale: e.target.value }))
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
