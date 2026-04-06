"use client";

import { useState, useEffect } from "react";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import type {
  SWOTItem,
  SWOTQuadrant,
  Impact,
  AIArchitectureLayer,
  SWOTDimension,
  SWOTStrategyImplication,
} from "@/lib/data";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
  SheetFooter,
} from "@/components/ui/sheet";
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
import {
  Pencil,
  Plus,
  Trash2,
  Shield,
  AlertTriangle,
  TrendingUp,
  ShieldAlert,
  ArrowRight,
} from "lucide-react";

interface SWOTPanelProps {
  onSave?: () => void;
  onPendingChange?: () => void;
}

interface QuadrantConfig {
  id: SWOTQuadrant;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  borderColor: string;
  iconColor: string;
}

const quadrantConfigs: QuadrantConfig[] = [
  { id: "strengths", label: "Strengths", icon: Shield, borderColor: "border-l-green-500", iconColor: "text-green-600" },
  { id: "weaknesses", label: "Weaknesses", icon: AlertTriangle, borderColor: "border-l-red-500", iconColor: "text-red-600" },
  { id: "opportunities", label: "Opportunities", icon: TrendingUp, borderColor: "border-l-blue-500", iconColor: "text-blue-600" },
  { id: "threats", label: "Threats", icon: ShieldAlert, borderColor: "border-l-amber-500", iconColor: "text-amber-600" },
];

const architectureLayers: AIArchitectureLayer[] = [
  "Infrastructure",
  "Data",
  "Model",
  "Orchestration",
  "Application",
  "Security/Governance",
];

const swotDimensions: SWOTDimension[] = [
  "Market",
  "Technology",
  "Client-Specific",
  "Competitive",
];

function impactToNumber(impact: Impact): number {
  return impact === "High" ? 3 : impact === "Medium" ? 2 : 1;
}

function calcPriority(impact: Impact, relevance: Impact): number {
  return impactToNumber(impact) * impactToNumber(relevance);
}

function ImpactBadge({ impact }: { impact: Impact }) {
  const styles: Record<Impact, string> = {
    High: "bg-red-100 text-red-700 border-red-200",
    Medium: "bg-amber-100 text-amber-700 border-amber-200",
    Low: "bg-blue-100 text-blue-700 border-blue-200",
  };
  return (
    <Badge variant="outline" className={cn("text-xs font-medium", styles[impact])}>
      {impact}
    </Badge>
  );
}

function PriorityBadge({ priority }: { priority: number }) {
  const color =
    priority >= 7 ? "bg-red-600" : priority >= 4 ? "bg-amber-500" : "bg-blue-500";
  return (
    <span
      className={cn(
        "inline-flex items-center justify-center w-5 h-5 rounded-full text-[10px] font-bold text-white shrink-0",
        color
      )}
    >
      {priority}
    </span>
  );
}

const strategyColors: Record<
  string,
  { border: string; badge: string }
> = {
  SO: { border: "border-l-green-500", badge: "bg-green-100 text-green-700 border-green-200" },
  WO: { border: "border-l-blue-500", badge: "bg-blue-100 text-blue-700 border-blue-200" },
  ST: { border: "border-l-amber-500", badge: "bg-amber-100 text-amber-700 border-amber-200" },
  WT: { border: "border-l-red-500", badge: "bg-red-100 text-red-700 border-red-200" },
};

export function SWOTPanel({ onPendingChange }: SWOTPanelProps) {
  const [items, setItems] = useState<SWOTItem[]>([]);
  const [implications, setImplications] =
    useState<SWOTStrategyImplication[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/swot")
      .then((r) => (r.ok ? r.json() : []))
      .then((data) => {
        setItems(data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  useEffect(() => {
    fetch("/api/swot-implications")
      .then((r) => (r.ok ? r.json() : []))
      .then((data) => setImplications(data))
      .catch(() => {});
  }, []);

  // Edit item state
  const [editingItem, setEditingItem] = useState<SWOTItem | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [editDraft, setEditDraft] = useState({
    description: "",
    impact: "Medium" as Impact,
    relevance: "Medium" as Impact,
    layer: "" as AIArchitectureLayer | "",
    dimension: "" as SWOTDimension | "",
    evidence: "",
    linkedReqs: "",
  });

  // Delete state
  const [deleteTarget, setDeleteTarget] = useState<SWOTItem | null>(null);

  // Quadrant add target
  const [addQuadrant, setAddQuadrant] = useState<SWOTQuadrant | null>(null);

  // Strategy implication edit state
  const [editingImplication, setEditingImplication] =
    useState<SWOTStrategyImplication | null>(null);
  const [implDraft, setImplDraft] = useState({ implication: "", action: "" });

  function openEdit(item: SWOTItem) {
    setEditingItem(item);
    setIsNew(false);
    setAddQuadrant(null);
    setEditDraft({
      description: item.description,
      impact: item.impact,
      relevance: item.relevance,
      layer: item.layer ?? "",
      dimension: item.dimension ?? "",
      evidence: item.evidence,
      linkedReqs: item.linkedRequirements.join(", "),
    });
  }

  function openAdd(quadrant: SWOTQuadrant) {
    setEditingItem({
      id: "",
      quadrant,
      description: "",
      impact: "Medium",
      relevance: "Medium",
      priority: 4,
      evidence: "",
      linkedRequirements: [],
      modifiedBy: "SA",
    });
    setIsNew(true);
    setAddQuadrant(quadrant);
    setEditDraft({
      description: "",
      impact: "Medium",
      relevance: "Medium",
      layer: "",
      dimension: "",
      evidence: "",
      linkedReqs: "",
    });
  }

  async function handleSave() {
    if (!editingItem || !editDraft.description.trim()) return;

    const linkedRequirements = editDraft.linkedReqs
      .split(",")
      .map((s) => s.trim())
      .filter((s) => s.length > 0);

    const priority = calcPriority(editDraft.impact, editDraft.relevance);

    if (isNew) {
      const quadrant = addQuadrant ?? editingItem.quadrant;
      const newItem: Omit<SWOTItem, "id"> & { id?: string } = {
        quadrant,
        description: editDraft.description.trim(),
        impact: editDraft.impact,
        relevance: editDraft.relevance,
        priority,
        ...(editDraft.layer && { layer: editDraft.layer as AIArchitectureLayer }),
        ...(editDraft.dimension && { dimension: editDraft.dimension as SWOTDimension }),
        evidence: editDraft.evidence.trim(),
        linkedRequirements,
        modifiedBy: "SA",
      };

      try {
        const res = await fetch("/api/swot", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(newItem),
        });
        if (!res.ok) throw new Error("Failed to add");
        const created = (await res.json()) as SWOTItem;
        setItems((prev) => [...prev, created]);
        toast.success("SWOT item added");
        onPendingChange?.();
        setEditingItem(null);
      } catch {
        toast.error("Failed to add SWOT item");
      }
    } else {
      const updated: SWOTItem = {
        ...editingItem,
        description: editDraft.description.trim(),
        impact: editDraft.impact,
        relevance: editDraft.relevance,
        priority,
        layer: editDraft.layer
          ? (editDraft.layer as AIArchitectureLayer)
          : undefined,
        dimension: editDraft.dimension
          ? (editDraft.dimension as SWOTDimension)
          : undefined,
        evidence: editDraft.evidence.trim(),
        linkedRequirements,
        modifiedBy: "SA",
      };

      try {
        const res = await fetch(`/api/swot/${editingItem.id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(updated),
        });
        if (!res.ok) throw new Error("Failed to update");
        const { updated: saved } = await res.json();
        setItems((prev) =>
          prev.map((i) => (i.id === editingItem.id ? saved : i))
        );
        toast.success("SWOT item saved");
        onPendingChange?.();
        setEditingItem(null);
      } catch {
        toast.error("Failed to save SWOT item");
      }
    }
  }

  async function handleDelete() {
    if (!deleteTarget) return;
    try {
      const res = await fetch(`/api/swot/${deleteTarget.id}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error("Failed to delete");
      setItems((prev) => prev.filter((i) => i.id !== deleteTarget.id));
      onPendingChange?.();
      toast.success("SWOT item deleted");
    } catch {
      toast.error("Failed to delete SWOT item");
    } finally {
      setDeleteTarget(null);
    }
  }

  function openImplicationEdit(impl: SWOTStrategyImplication) {
    setEditingImplication(impl);
    setImplDraft({ implication: impl.implication, action: impl.action });
  }

  async function handleSaveImplication() {
    if (!editingImplication) return;
    const updated: SWOTStrategyImplication = {
      ...editingImplication,
      implication: implDraft.implication.trim(),
      action: implDraft.action.trim(),
    };
    try {
      const res = await fetch("/api/swot-implications", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updated),
      });
      if (!res.ok) throw new Error("Failed to update");
      setImplications((prev) =>
        prev.map((i) =>
          i.strategy === editingImplication.strategy ? updated : i
        )
      );
      onPendingChange?.();
      toast.success("Strategy implication saved");
      setEditingImplication(null);
    } catch {
      toast.error("Failed to save strategy implication");
    }
  }

  const totalItems = items.length;
  const saModifiedCount = items.filter((i) => i.modifiedBy === "SA").length;
  const highImpactCount = items.filter((i) => i.impact === "High").length;

  const isStrengthOrWeakness = (q: SWOTQuadrant | null) =>
    q === "strengths" || q === "weaknesses";
  const editQuadrant = editingItem?.quadrant ?? addQuadrant;

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="p-4 border-b border-border bg-white">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold text-foreground">SWOT Analysis</h2>
            <p className="text-sm text-muted-foreground mt-1">
              Strengths, weaknesses, opportunities, and threats for this opportunity
            </p>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-auto p-4">
        {loading && (
          <div className="flex-1 flex items-center justify-center text-sm text-muted-foreground h-32">
            Loading SWOT analysis...
          </div>
        )}
        {!loading && items.length === 0 && (
          <div className="flex-1 flex items-center justify-center text-sm text-muted-foreground h-32">
            No SWOT data. Run psa-strategize in Claude Code to generate.
          </div>
        )}
        {!loading && items.length > 0 && <div className="max-w-5xl space-y-6">
          {/* SWOT 2x2 Grid */}
          <div className="grid grid-cols-2 gap-4">
            {quadrantConfigs.map((config) => {
              const Icon = config.icon;
              const quadrantItems = items
                .filter((i) => i.quadrant === config.id)
                .sort((a, b) => b.priority - a.priority);

              return (
                <Card key={config.id} className={cn("border-l-4", config.borderColor)}>
                  <CardHeader className="pb-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Icon className={cn("w-5 h-5", config.iconColor)} />
                        <h3 className="text-base font-semibold text-foreground">
                          {config.label}
                        </h3>
                        <Badge variant="outline" className="text-xs text-muted-foreground">
                          {quadrantItems.length}
                        </Badge>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-2">
                    {quadrantItems.map((item) => (
                      <div
                        key={item.id}
                        className="group flex items-start gap-2 p-2 rounded-md hover:bg-muted/50 transition-colors"
                      >
                        <PriorityBadge priority={item.priority} />
                        <ImpactBadge impact={item.impact} />
                        <div className="flex-1 min-w-0">
                          <p className="text-sm text-foreground leading-relaxed">
                            {item.description}
                          </p>
                          <div className="flex flex-wrap gap-1 mt-1">
                            {item.layer && (
                              <Badge
                                variant="outline"
                                className="text-[10px] text-muted-foreground font-normal"
                              >
                                {item.layer}
                              </Badge>
                            )}
                            {item.dimension && (
                              <Badge
                                variant="outline"
                                className="text-[10px] text-muted-foreground font-normal"
                              >
                                {item.dimension}
                              </Badge>
                            )}
                            {item.linkedRequirements.map((reqId) => (
                              <Badge
                                key={reqId}
                                variant="outline"
                                className="text-xs font-mono cursor-pointer hover:bg-[#2563EB]/10 hover:border-[#2563EB] hover:text-[#2563EB] transition-colors"
                              >
                                {reqId}
                              </Badge>
                            ))}
                          </div>
                        </div>
                        {item.modifiedBy === "SA" && (
                          <Badge className="bg-[#2563EB] hover:bg-[#2563EB] text-white text-xs shrink-0">
                            SA-modified
                          </Badge>
                        )}
                        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            className="h-7 w-7 text-muted-foreground hover:text-[#2563EB]"
                            onClick={() => openEdit(item)}
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </Button>
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            className="h-7 w-7 text-muted-foreground hover:text-red-500"
                            onClick={() => setDeleteTarget(item)}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </Button>
                        </div>
                      </div>
                    ))}

                    {/* Add item button */}
                    <button
                      type="button"
                      onClick={() => openAdd(config.id)}
                      className="w-full border-2 border-dashed border-muted-foreground/30 hover:border-[#2563EB] hover:bg-[#2563EB]/5 transition-colors cursor-pointer rounded-md p-3 flex items-center justify-center gap-2 text-muted-foreground hover:text-[#2563EB]"
                    >
                      <Plus className="w-4 h-4" />
                      <span className="text-sm font-medium">
                        Add {config.label.slice(0, -1)}
                      </span>
                    </button>
                  </CardContent>
                </Card>
              );
            })}
          </div>

          {/* Strategy Implications */}
          <div>
            <h3 className="text-base font-semibold text-foreground mb-3">
              Strategy Implications
            </h3>
            <div className="grid grid-cols-2 gap-3">
              {implications.map((impl) => {
                const c = strategyColors[impl.strategy];
                return (
                  <Card key={impl.strategy} className={cn("border-l-4 group", c.border)}>
                    <CardContent className="p-4 space-y-2">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Badge
                            variant="outline"
                            className={cn("text-xs font-semibold", c.badge)}
                          >
                            {impl.strategy}
                          </Badge>
                          <span className="text-xs text-muted-foreground">
                            {impl.label}
                          </span>
                        </div>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          className="h-7 w-7 text-muted-foreground hover:text-[#2563EB] opacity-0 group-hover:opacity-100 transition-opacity"
                          onClick={() => openImplicationEdit(impl)}
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </Button>
                      </div>
                      <p className="text-sm text-foreground">{impl.implication}</p>
                      <div className="flex items-start gap-1.5 text-xs text-muted-foreground">
                        <ArrowRight className="w-3 h-3 mt-0.5 shrink-0" />
                        <span>{impl.action}</span>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </div>
        </div>}
      </div>

      {/* Footer */}
      <div className="p-4 border-t border-border bg-white">
        <p className="text-xs text-muted-foreground">
          {totalItems} items across 4 quadrants
          {highImpactCount > 0 && ` • ${highImpactCount} high-impact`}
          {saModifiedCount > 0 && ` • ${saModifiedCount} SA-modified`}
        </p>
      </div>

      {/* Edit / Add Item Sheet */}
      <Sheet open={!!editingItem} onOpenChange={(open) => !open && setEditingItem(null)}>
        <SheetContent className="sm:max-w-lg overflow-y-auto">
          <SheetHeader>
            <SheetTitle>{isNew ? "Add SWOT Item" : "Edit SWOT Item"}</SheetTitle>
            <SheetDescription>
              {isNew
                ? `Add a new item to ${addQuadrant ?? "the quadrant"}.`
                : `Editing ${editingItem?.id}`}
            </SheetDescription>
          </SheetHeader>

          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="swot-desc">Description</Label>
              <Textarea
                id="swot-desc"
                value={editDraft.description}
                onChange={(e) =>
                  setEditDraft((d) => ({ ...d, description: e.target.value }))
                }
                placeholder="Describe the strength, weakness, opportunity, or threat…"
                rows={3}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="swot-impact">Impact</Label>
                <Select
                  value={editDraft.impact}
                  onValueChange={(v) =>
                    setEditDraft((d) => ({ ...d, impact: v as Impact }))
                  }
                >
                  <SelectTrigger id="swot-impact">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="High">High</SelectItem>
                    <SelectItem value="Medium">Medium</SelectItem>
                    <SelectItem value="Low">Low</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="swot-relevance">Relevance</Label>
                <Select
                  value={editDraft.relevance}
                  onValueChange={(v) =>
                    setEditDraft((d) => ({ ...d, relevance: v as Impact }))
                  }
                >
                  <SelectTrigger id="swot-relevance">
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

            {/* Auto-calculated priority */}
            <div className="flex items-center gap-2 p-3 bg-muted/50 rounded-md">
              <Label className="text-sm">Priority Score:</Label>
              <PriorityBadge
                priority={calcPriority(editDraft.impact, editDraft.relevance)}
              />
              <span className="text-xs text-muted-foreground">
                (Impact × Relevance: {impactToNumber(editDraft.impact)} ×{" "}
                {impactToNumber(editDraft.relevance)})
              </span>
            </div>

            {/* Architecture Layer (Strengths/Weaknesses only) */}
            {isStrengthOrWeakness(editQuadrant) && (
              <div className="space-y-2">
                <Label htmlFor="swot-layer">Architecture Layer</Label>
                <Select
                  value={editDraft.layer || "none"}
                  onValueChange={(v) =>
                    setEditDraft((d) => ({
                      ...d,
                      layer: v === "none" ? "" : (v as AIArchitectureLayer),
                    }))
                  }
                >
                  <SelectTrigger id="swot-layer">
                    <SelectValue placeholder="Select layer…" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">None</SelectItem>
                    {architectureLayers.map((l) => (
                      <SelectItem key={l} value={l}>
                        {l}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}

            {/* Dimension (Opportunities/Threats only) */}
            {!isStrengthOrWeakness(editQuadrant) && editQuadrant && (
              <div className="space-y-2">
                <Label htmlFor="swot-dimension">Dimension</Label>
                <Select
                  value={editDraft.dimension || "none"}
                  onValueChange={(v) =>
                    setEditDraft((d) => ({
                      ...d,
                      dimension: v === "none" ? "" : (v as SWOTDimension),
                    }))
                  }
                >
                  <SelectTrigger id="swot-dimension">
                    <SelectValue placeholder="Select dimension…" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">None</SelectItem>
                    {swotDimensions.map((dim) => (
                      <SelectItem key={dim} value={dim}>
                        {dim}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="swot-evidence">Evidence / Source</Label>
              <Input
                id="swot-evidence"
                value={editDraft.evidence}
                onChange={(e) =>
                  setEditDraft((d) => ({ ...d, evidence: e.target.value }))
                }
                placeholder="e.g., RFP §10.1, Client call notes"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="swot-reqs">Linked Requirements</Label>
              <Input
                id="swot-reqs"
                value={editDraft.linkedReqs}
                onChange={(e) =>
                  setEditDraft((d) => ({ ...d, linkedReqs: e.target.value }))
                }
                placeholder="REQ-001, REQ-003, REQ-007"
              />
              <p className="text-xs text-muted-foreground">
                Comma-separated requirement IDs
              </p>
            </div>
          </div>

          <SheetFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setEditingItem(null)}
            >
              Cancel
            </Button>
            <Button
              type="button"
              className="bg-[#2563EB] hover:bg-[#1D4ED8] text-white"
              onClick={handleSave}
              disabled={!editDraft.description.trim()}
            >
              {isNew ? "Add Item" : "Save Changes"}
            </Button>
          </SheetFooter>
        </SheetContent>
      </Sheet>

      {/* Edit Strategy Implication Sheet */}
      <Sheet
        open={!!editingImplication}
        onOpenChange={(open) => !open && setEditingImplication(null)}
      >
        <SheetContent className="sm:max-w-lg overflow-y-auto">
          <SheetHeader>
            <SheetTitle>Edit Strategy Implication</SheetTitle>
            <SheetDescription>
              {editingImplication?.strategy} — {editingImplication?.label}
            </SheetDescription>
          </SheetHeader>

          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="impl-text">Implication</Label>
              <Textarea
                id="impl-text"
                value={implDraft.implication}
                onChange={(e) =>
                  setImplDraft((d) => ({ ...d, implication: e.target.value }))
                }
                placeholder="Strategic implication…"
                rows={3}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="impl-action">Action</Label>
              <Textarea
                id="impl-action"
                value={implDraft.action}
                onChange={(e) =>
                  setImplDraft((d) => ({ ...d, action: e.target.value }))
                }
                placeholder="Recommended action…"
                rows={3}
              />
            </div>
          </div>

          <SheetFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setEditingImplication(null)}
            >
              Cancel
            </Button>
            <Button
              type="button"
              className="bg-[#2563EB] hover:bg-[#1D4ED8] text-white"
              onClick={handleSaveImplication}
              disabled={!implDraft.implication.trim() || !implDraft.action.trim()}
            >
              Save Changes
            </Button>
          </SheetFooter>
        </SheetContent>
      </Sheet>

      {/* Delete confirmation */}
      <AlertDialog
        open={!!deleteTarget}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete SWOT Item</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this item? This cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              className="bg-red-600 hover:bg-red-700 text-white"
              onClick={handleDelete}
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
