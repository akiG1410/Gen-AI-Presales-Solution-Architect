"use client";

import { useState, useEffect } from "react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
  SheetFooter,
} from "@/components/ui/sheet";
import { Search, Pencil, ChevronDown, ChevronRight } from "lucide-react";
import type { TechSelection, ArchitectureLayerName } from "@/lib/data";

/* ------------------------------------------------------------------ */
/*  Constants                                                          */
/* ------------------------------------------------------------------ */

const LAYER_ORDER: ArchitectureLayerName[] = [
  "Infrastructure",
  "Data",
  "Model",
  "Orchestration",
  "Application",
  "Security & Governance",
];

/* ------------------------------------------------------------------ */
/*  Main component                                                     */
/* ------------------------------------------------------------------ */

interface TechnologySelectionsProps {
  onSave?: () => void;
  onPendingChange?: () => void;
}

export function TechnologySelections({
  onSave,
  onPendingChange,
}: TechnologySelectionsProps) {
  const [selections, setSelections] = useState<TechSelection[]>([]);
  const [loading, setLoading] = useState(true);

  // Search
  const [searchQuery, setSearchQuery] = useState("");

  // Group collapse state
  const [groupOpen, setGroupOpen] = useState<Record<string, boolean>>({});

  // Edit
  const [editingRow, setEditingRow] = useState<TechSelection | null>(null);
  const [editDraft, setEditDraft] = useState<Partial<TechSelection>>({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetch("/api/tech-selections")
      .then((r) => r.json())
      .then((data: TechSelection[]) => {
        setSelections(data);
        const open: Record<string, boolean> = {};
        data.forEach((ts) => {
          open[ts.layer] = true;
        });
        setGroupOpen(open);
      })
      .catch(() => toast.error("Failed to load tech selections"))
      .finally(() => setLoading(false));
  }, []);

  // Computed
  const uniqueLayers = new Set(selections.map((s) => s.layer)).size;
  const saCount = selections.filter((s) => s.modifiedBy === "SA").length;

  const filtered = selections.filter((ts) => {
    if (!searchQuery) return true;
    const q = searchQuery.toLowerCase();
    return (
      ts.id.toLowerCase().includes(q) ||
      ts.component.toLowerCase().includes(q) ||
      ts.selectedTechnology.toLowerCase().includes(q)
    );
  });

  const grouped = LAYER_ORDER.map((layer) => ({
    layer,
    items: filtered.filter((ts) => ts.layer === layer),
  })).filter((g) => g.items.length > 0);

  // Edit handlers
  const handleOpenEdit = (row: TechSelection) => {
    setEditingRow(row);
    setEditDraft({ ...row });
  };

  const handleSave = async () => {
    if (!editingRow) return;
    setSaving(true);
    try {
      const res = await fetch(`/api/tech-selections/${editingRow.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          selectedTechnology: editDraft.selectedTechnology,
          rationale: editDraft.rationale,
          alternativesConsidered: editDraft.alternativesConsidered,
        }),
      });
      if (res.ok) {
        const result = await res.json();
        setSelections((prev) =>
          prev.map((s) => (s.id === editingRow.id ? result.updated : s))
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
    <div className="flex flex-col h-full">
      {/* Summary Bar */}
      <div className="p-4 border-b border-border bg-white">
        <div className="flex items-center justify-between">
          <p className="text-sm text-muted-foreground">
            <span className="text-foreground font-semibold">
              {selections.length} technology selections
            </span>{" "}
            across{" "}
            <span className="text-foreground font-semibold">
              {uniqueLayers} layers
            </span>
          </p>
          {saCount > 0 && (
            <Badge className="bg-[#2563EB] hover:bg-[#2563EB] text-white text-xs">
              {saCount} SA override{saCount !== 1 ? "s" : ""}
            </Badge>
          )}
        </div>
      </div>

      {/* Search Toolbar */}
      <div className="flex items-center gap-3 p-4 border-b border-border bg-white">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Search by ID, component, or technology..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9 w-80"
          />
        </div>
        {searchQuery && (
          <span className="text-xs text-muted-foreground">
            {filtered.length} of {selections.length} shown
          </span>
        )}
      </div>

      {/* Grouped Table */}
      <div className="flex-1 overflow-auto">
        {loading ? (
          <div className="flex items-center justify-center h-32 text-sm text-muted-foreground">
            Loading technology selections...
          </div>
        ) : selections.length === 0 ? (
          <div className="flex items-center justify-center h-32 text-sm text-muted-foreground">
            No data found in 04-architecture.md
          </div>
        ) : (
          <>
            {grouped.map(({ layer, items }) => (
              <div key={layer} className="border-b border-border">
                <Collapsible
                  open={groupOpen[layer] ?? true}
                  onOpenChange={(open) =>
                    setGroupOpen((prev) => ({ ...prev, [layer]: open }))
                  }
                >
                  <CollapsibleTrigger asChild>
                    <button
                      type="button"
                      className="flex items-center gap-2 w-full p-3 text-left bg-muted/50 hover:bg-muted/80 transition-colors"
                    >
                      {groupOpen[layer] ? (
                        <ChevronDown className="w-4 h-4 text-muted-foreground" />
                      ) : (
                        <ChevronRight className="w-4 h-4 text-muted-foreground" />
                      )}
                      <span className="text-sm font-semibold text-foreground">
                        {layer}
                      </span>
                      <Badge variant="outline" className="text-xs">
                        {items.length}
                      </Badge>
                    </button>
                  </CollapsibleTrigger>
                  <CollapsibleContent>
                    <table className="w-full border-collapse text-sm">
                      <thead className="bg-muted/30">
                        <tr className="border-b border-border">
                          <th className="w-[100px] p-3 text-left">
                            <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                              ID
                            </span>
                          </th>
                          <th className="p-3 text-left">
                            <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                              Component
                            </span>
                          </th>
                          <th className="p-3 text-left">
                            <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                              Selected Technology
                            </span>
                          </th>
                          <th className="w-[100px] p-3 text-left">
                            <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                              Modified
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
                        {items.map((ts) => (
                          <tr
                            key={ts.id}
                            className="border-b border-border transition-colors hover:bg-[#2563EB]/5 group"
                          >
                            <td className="p-3">
                              <span className="text-xs font-mono text-muted-foreground">
                                {ts.id}
                              </span>
                            </td>
                            <td className="p-3">
                              <span className="text-sm text-foreground">
                                {ts.component}
                              </span>
                            </td>
                            <td className="p-3">
                              <div className="flex items-center gap-1.5">
                                <span className="text-sm text-foreground">
                                  {ts.selectedTechnology}
                                </span>
                              </div>
                            </td>
                            <td className="p-3">
                              {ts.modifiedBy === "SA" ? (
                                <Badge className="bg-[#2563EB] hover:bg-[#2563EB] text-white text-[9px] px-1 py-0">
                                  SA
                                </Badge>
                              ) : (
                                <span className="text-xs text-muted-foreground">
                                  Agent
                                </span>
                              )}
                            </td>
                            <td className="p-3">
                              <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                className="h-7 w-7 text-muted-foreground hover:text-[#2563EB] opacity-0 group-hover:opacity-100 transition-opacity"
                                onClick={() => handleOpenEdit(ts)}
                              >
                                <Pencil className="w-3.5 h-3.5" />
                              </Button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </CollapsibleContent>
                </Collapsible>
              </div>
            ))}
          </>
        )}
      </div>

      {/* Footer */}
      <div className="p-4 border-t border-border bg-white">
        <span className="text-xs text-muted-foreground">
          {filtered.length === selections.length
            ? `${selections.length} technology selections`
            : `Showing ${filtered.length} of ${selections.length} selections`}
        </span>
      </div>

      {/* Edit Sheet */}
      <Sheet
        open={editingRow !== null}
        onOpenChange={(open) => !open && setEditingRow(null)}
      >
        <SheetContent className="w-[400px] sm:w-[540px] overflow-y-auto">
          <SheetHeader>
            <SheetTitle>Edit Technology Selection</SheetTitle>
            <SheetDescription>
              Modify {editingRow?.id} — {editingRow?.component}.
              Changes are saved to disk and tracked in the audit log.
            </SheetDescription>
          </SheetHeader>
          {editingRow && (
            <div className="mt-6 space-y-4">
              {/* Read-only fields */}
              <div className="space-y-2">
                <Label>ID</Label>
                <Input value={editingRow.id} disabled />
              </div>
              <div className="space-y-2">
                <Label>Component</Label>
                <Input value={editingRow.component} disabled />
              </div>
              <div className="space-y-2">
                <Label>Layer</Label>
                <Input value={editingRow.layer} disabled />
              </div>
              {/* Editable fields */}
              <div className="space-y-2">
                <Label>Selected Technology</Label>
                <Input
                  value={editDraft.selectedTechnology ?? ""}
                  onChange={(e) =>
                    setEditDraft((d) => ({
                      ...d,
                      selectedTechnology: e.target.value,
                    }))
                  }
                />
              </div>
              <div className="space-y-2">
                <Label>Rationale</Label>
                <Textarea
                  value={editDraft.rationale ?? ""}
                  onChange={(e) =>
                    setEditDraft((d) => ({ ...d, rationale: e.target.value }))
                  }
                  rows={4}
                />
              </div>
              <div className="space-y-2">
                <Label>Alternatives Considered</Label>
                <Textarea
                  value={editDraft.alternativesConsidered ?? ""}
                  onChange={(e) =>
                    setEditDraft((d) => ({
                      ...d,
                      alternativesConsidered: e.target.value,
                    }))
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
  );
}
