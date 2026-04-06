"use client";

import { useState, useEffect } from "react";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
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
import { Plus, AlertTriangle, Pencil, Trash2 } from "lucide-react";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import type { Assumption, Confidence } from "@/lib/data";

interface AssumptionsPanelProps {
  onPendingChange?: () => void;
  onSave?: () => void;
}

function ConfidenceBadge({ confidence }: { confidence: Confidence }) {
  const styles: Record<Confidence, string> = {
    High: "bg-green-100 text-green-700 border-green-200",
    Medium: "bg-amber-100 text-amber-700 border-amber-200",
    Low: "bg-red-100 text-red-700 border-red-200",
  };

  return (
    <Badge variant="outline" className={cn("text-xs font-medium", styles[confidence])}>
      {confidence}
    </Badge>
  );
}

function StatusBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    OPEN: "bg-blue-100 text-blue-700 border-blue-200",
    VALIDATED: "bg-green-100 text-green-700 border-green-200",
    INVALIDATED: "bg-red-100 text-red-700 border-red-200",
    SUPERSEDED: "bg-gray-100 text-gray-500 border-gray-200",
  };
  const cls = styles[status] ?? "bg-gray-100 text-gray-500 border-gray-200";

  return (
    <Badge variant="outline" className={cn("text-xs font-medium", cls)}>
      {status}
    </Badge>
  );
}

export function AssumptionsPanel({ onPendingChange }: AssumptionsPanelProps) {
  const [assumptions, setAssumptions] = useState<Assumption[]>([]);
  const [loading, setLoading] = useState(true);

  // Edit state
  const [editingAssumption, setEditingAssumption] = useState<Assumption | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [editDraft, setEditDraft] = useState({
    text: "",
    confidence: "Medium" as Confidence,
    impactIfWrong: "",
    phase: "",
    source: "",
    status: "OPEN",
  });
  const [saving, setSaving] = useState(false);

  // Delete state
  const [deletingAssumption, setDeletingAssumption] = useState<Assumption | null>(null);

  useEffect(() => {
    fetch("/api/assumptions")
      .then((r) => r.json())
      .then((data: Assumption[]) => {
        setAssumptions(data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const lowConfidenceCount = assumptions.filter((a) => a.confidence === "Low").length;

  function openEdit(assumption: Assumption) {
    setEditingAssumption(assumption);
    setIsNew(false);
    setEditDraft({
      text: assumption.text,
      confidence: assumption.confidence,
      impactIfWrong: assumption.impactIfWrong,
      phase: assumption.phase ?? "",
      source: assumption.source,
      status: assumption.status ?? "OPEN",
    });
  }

  function openAdd() {
    setEditingAssumption({
      id: "",
      text: "",
      confidence: "Medium",
      source: "",
      impactIfWrong: "",
      discoveryQuestion: "",
    });
    setIsNew(true);
    setEditDraft({
      text: "",
      confidence: "Medium",
      impactIfWrong: "",
      phase: "",
      source: "",
      status: "OPEN",
    });
  }

  async function handleSave() {
    if (!editingAssumption || !editDraft.text.trim()) return;
    setSaving(true);

    const payload: Assumption = {
      id: editingAssumption.id,
      text: editDraft.text.trim(),
      confidence: editDraft.confidence,
      impactIfWrong: editDraft.impactIfWrong.trim(),
      source: editDraft.source.trim(),
      discoveryQuestion: "",
      phase: editDraft.phase.trim() || "—",
      status: editDraft.status,
    };

    try {
      if (isNew) {
        const res = await fetch("/api/assumptions", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        if (!res.ok) throw new Error("Failed to add");
        const created = (await res.json()) as Assumption;
        setAssumptions((prev) => [...prev, created]);
        toast.success("Assumption added");
      } else {
        // PUT expects ParsedAssumption format
        const putPayload = {
          id: editingAssumption.id,
          phase: editDraft.phase.trim() || "—",
          text: editDraft.text.trim(),
          confidence: editDraft.confidence,
          impact: editDraft.impactIfWrong.trim(),
          source: editDraft.source.trim(),
          status: editDraft.status,
        };
        const res = await fetch(`/api/assumptions/${editingAssumption.id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(putPayload),
        });
        if (!res.ok) throw new Error("Failed to update");
        setAssumptions((prev) =>
          prev.map((a) =>
            a.id === editingAssumption.id ? { ...a, ...payload } : a
          )
        );
        toast.success("Assumption updated");
      }
      onPendingChange?.();
      setEditingAssumption(null);
    } catch {
      toast.error("Failed to save assumption");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!deletingAssumption) return;
    try {
      const res = await fetch(`/api/assumptions/${deletingAssumption.id}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error("Failed to delete");
      setAssumptions((prev) => prev.filter((a) => a.id !== deletingAssumption.id));
      onPendingChange?.();
      toast.success("Assumption deleted");
    } catch {
      toast.error("Failed to delete assumption");
    } finally {
      setDeletingAssumption(null);
    }
  }

  return (
    <TooltipProvider>
      <div className="flex flex-col h-full">
        {/* Header */}
        <div className="p-4 border-b border-border bg-white">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h2 className="text-lg font-semibold text-foreground">Assumptions</h2>
              <p className="text-sm text-muted-foreground mt-1">
                Track and validate key assumptions for this engagement
              </p>
            </div>
            <Button
              size="sm"
              className="bg-[#2563EB] hover:bg-[#1D4ED8] text-white"
              type="button"
              onClick={openAdd}
            >
              <Plus className="w-4 h-4 mr-2" />
              Add Assumption
            </Button>
          </div>
          {lowConfidenceCount > 0 && (
            <div className="flex items-center gap-2 px-3 py-2 bg-red-50 border border-red-200 rounded-md">
              <AlertTriangle className="w-4 h-4 text-red-500" />
              <span className="text-sm text-red-700">
                <span className="font-medium">
                  {lowConfidenceCount} low-confidence assumption{lowConfidenceCount !== 1 ? "s" : ""}
                </span>{" "}
                require client clarification before Phase 3
              </span>
            </div>
          )}
        </div>

        {/* Table */}
        <div className="flex-1 overflow-auto">
          {loading ? (
            <div className="flex items-center justify-center h-32 text-sm text-muted-foreground">
              Loading assumptions…
            </div>
          ) : assumptions.length === 0 ? (
            <div className="flex items-center justify-center h-32 text-sm text-muted-foreground">
              No assumptions found in assumptions-log.md
            </div>
          ) : (
            <table className="w-full border-collapse">
              <thead className="bg-muted/50 sticky top-0 z-10">
                <tr className="border-b border-border">
                  <th className="w-[80px] p-3 text-left">
                    <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">ID</span>
                  </th>
                  <th className="w-[60px] p-3 text-left">
                    <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Phase</span>
                  </th>
                  <th className="p-3 text-left">
                    <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Assumption</span>
                  </th>
                  <th className="w-[100px] p-3 text-left">
                    <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Confidence</span>
                  </th>
                  <th className="w-[90px] p-3 text-left">
                    <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Status</span>
                  </th>
                  <th className="w-[100px] p-3 text-left">
                    <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Source</span>
                  </th>
                  <th className="w-[240px] p-3 text-left">
                    <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Impact if Wrong</span>
                  </th>
                  <th className="w-[80px] p-3 text-left">
                    <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Actions</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {assumptions.map((assumption) => (
                  <tr
                    key={assumption.id}
                    className={cn(
                      "border-b border-border transition-colors group hover:bg-[#2563EB]/5",
                      assumption.confidence === "Low" &&
                        "border-l-[4px] border-l-[#DC2626]"
                    )}
                  >
                    <td className="p-3">
                      <span className="text-sm font-mono text-muted-foreground">
                        {assumption.id}
                      </span>
                    </td>
                    <td className="p-3">
                      <span className="text-xs font-mono text-muted-foreground">
                        {assumption.phase ?? "—"}
                      </span>
                    </td>
                    <td className="p-3">
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <span className="text-sm text-foreground cursor-pointer hover:text-[#2563EB] line-clamp-2">
                            {assumption.text}
                          </span>
                        </TooltipTrigger>
                        <TooltipContent side="bottom" className="max-w-md">
                          <p className="text-sm">{assumption.text}</p>
                        </TooltipContent>
                      </Tooltip>
                    </td>
                    <td className="p-3">
                      <ConfidenceBadge confidence={assumption.confidence} />
                    </td>
                    <td className="p-3">
                      {assumption.status && <StatusBadge status={assumption.status} />}
                    </td>
                    <td className="p-3">
                      <span className="text-xs text-muted-foreground font-mono">
                        {assumption.source}
                      </span>
                    </td>
                    <td className="p-3">
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <span className="text-sm text-muted-foreground line-clamp-2">
                            {assumption.impactIfWrong}
                          </span>
                        </TooltipTrigger>
                        <TooltipContent side="bottom" className="max-w-md">
                          <p className="text-sm">{assumption.impactIfWrong}</p>
                        </TooltipContent>
                      </Tooltip>
                    </td>
                    <td className="p-3">
                      <div className="flex items-center gap-1">
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          className="h-7 w-7 text-muted-foreground hover:text-[#2563EB] opacity-0 group-hover:opacity-100 transition-opacity"
                          onClick={() => openEdit(assumption)}
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          className="h-7 w-7 text-muted-foreground hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"
                          onClick={() => setDeletingAssumption(assumption)}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-border bg-white">
          <div className="flex items-center justify-between">
            <p className="text-sm text-muted-foreground">
              {assumptions.length} assumptions total •{" "}
              <span className="text-green-600">
                {assumptions.filter((a) => a.confidence === "High").length} high confidence
              </span>{" "}
              •{" "}
              <span className="text-amber-600">
                {assumptions.filter((a) => a.confidence === "Medium").length} medium
              </span>{" "}
              •{" "}
              <span className="text-red-600">
                {assumptions.filter((a) => a.confidence === "Low").length} low
              </span>
            </p>
          </div>
        </div>

        {/* Edit / Add Sheet */}
        <Sheet
          open={!!editingAssumption}
          onOpenChange={(open) => !open && setEditingAssumption(null)}
        >
          <SheetContent className="sm:max-w-lg overflow-y-auto">
            <SheetHeader>
              <SheetTitle>{isNew ? "Add Assumption" : "Edit Assumption"}</SheetTitle>
              <SheetDescription>
                {isNew
                  ? "Add a new assumption for this engagement."
                  : `Editing ${editingAssumption?.id}`}
              </SheetDescription>
            </SheetHeader>

            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="asm-text">Assumption</Label>
                <Textarea
                  id="asm-text"
                  value={editDraft.text}
                  onChange={(e) =>
                    setEditDraft((d) => ({ ...d, text: e.target.value }))
                  }
                  placeholder="Describe the assumption…"
                  rows={3}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="asm-confidence">Confidence</Label>
                  <Select
                    value={editDraft.confidence}
                    onValueChange={(v) =>
                      setEditDraft((d) => ({ ...d, confidence: v as Confidence }))
                    }
                  >
                    <SelectTrigger id="asm-confidence">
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
                  <Label htmlFor="asm-status">Status</Label>
                  <Select
                    value={editDraft.status}
                    onValueChange={(v) =>
                      setEditDraft((d) => ({ ...d, status: v }))
                    }
                  >
                    <SelectTrigger id="asm-status">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="OPEN">Open</SelectItem>
                      <SelectItem value="VALIDATED">Validated</SelectItem>
                      <SelectItem value="INVALIDATED">Invalidated</SelectItem>
                      <SelectItem value="SUPERSEDED">Superseded</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="asm-impact">Impact if Wrong</Label>
                <Textarea
                  id="asm-impact"
                  value={editDraft.impactIfWrong}
                  onChange={(e) =>
                    setEditDraft((d) => ({ ...d, impactIfWrong: e.target.value }))
                  }
                  placeholder="What happens if this assumption is incorrect…"
                  rows={2}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="asm-phase">Phase</Label>
                  <Input
                    id="asm-phase"
                    value={editDraft.phase}
                    onChange={(e) =>
                      setEditDraft((d) => ({ ...d, phase: e.target.value }))
                    }
                    placeholder="e.g., Phase 1"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="asm-source">Source</Label>
                  <Input
                    id="asm-source"
                    value={editDraft.source}
                    onChange={(e) =>
                      setEditDraft((d) => ({ ...d, source: e.target.value }))
                    }
                    placeholder="e.g., RFP §2.1"
                  />
                </div>
              </div>
            </div>

            <SheetFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setEditingAssumption(null)}
              >
                Cancel
              </Button>
              <Button
                type="button"
                className="bg-[#2563EB] hover:bg-[#1D4ED8] text-white"
                onClick={handleSave}
                disabled={saving || !editDraft.text.trim()}
              >
                {saving ? "Saving…" : isNew ? "Add Assumption" : "Save Changes"}
              </Button>
            </SheetFooter>
          </SheetContent>
        </Sheet>

        {/* Delete confirmation */}
        <AlertDialog
          open={!!deletingAssumption}
          onOpenChange={(open) => !open && setDeletingAssumption(null)}
        >
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Delete Assumption</AlertDialogTitle>
              <AlertDialogDescription>
                Are you sure you want to delete {deletingAssumption?.id}? This will
                remove it from the markdown file and cannot be undone.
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
    </TooltipProvider>
  );
}
