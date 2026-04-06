"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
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
import { Plus, Pencil, Trash2 } from "lucide-react";
import type {
  AcceptanceCriteria,
  FunctionalAcceptance,
  PerformanceThreshold,
  NFRValidation,
  GoNoGoCriterion,
  HypercareCriterion,
} from "@/lib/data";

type ACType = "functional" | "performanceThreshold" | "nfrValidation" | "goNoGo" | "hypercareExit" | "uatProcess";

interface SectionAcceptanceProps {
  acceptance: AcceptanceCriteria;
  onRefetch: () => void;
  onPendingChange?: () => void;
}

interface EditState {
  type: ACType;
  id: string; // actual id or synthetic PT-N / NFR-N
  isNew: boolean;
}

const TYPE_TITLES: Record<ACType, string> = {
  functional: "Functional Acceptance",
  performanceThreshold: "Performance Thresholds",
  nfrValidation: "NFR Validation",
  goNoGo: "Go/No-Go Criteria",
  hypercareExit: "Hypercare Exit Criteria",
  uatProcess: "UAT Process",
};

export function SectionAcceptance({ acceptance, onRefetch, onPendingChange }: SectionAcceptanceProps) {
  const [editing, setEditing] = useState<EditState | null>(null);
  const [draft, setDraft] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState<{ id: string; label: string } | null>(null);

  function openAdd(type: ACType) {
    setEditing({ type, id: "", isNew: true });
    setDraft({});
  }

  function openEditItem(type: ACType, id: string, fields: Record<string, string>) {
    setEditing({ type, id, isNew: false });
    setDraft(fields);
  }

  function openUATEdit() {
    setEditing({ type: "uatProcess", id: "uat-process", isNew: false });
    setDraft({ uatProcess: acceptance.uatProcess });
  }

  async function handleSave() {
    if (!editing) return;
    setSaving(true);
    try {
      if (editing.type === "uatProcess") {
        const res = await fetch("/api/solution-plan/acceptance/uat-process", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ uatProcess: draft.uatProcess }),
        });
        if (!res.ok) throw new Error("Failed to save");
        toast.success("UAT process updated");
      } else if (editing.isNew) {
        const res = await fetch("/api/solution-plan/acceptance", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ type: editing.type, ...draft }),
        });
        if (!res.ok) throw new Error("Failed to create");
        toast.success(`${TYPE_TITLES[editing.type]} item added`);
      } else {
        const res = await fetch(`/api/solution-plan/acceptance/${editing.id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(draft),
        });
        if (!res.ok) throw new Error("Failed to update");
        toast.success(`Updated ${editing.id}`);
      }
      setEditing(null);
      onRefetch();
      onPendingChange?.();
    } catch {
      toast.error("Failed to save");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!deleting) return;
    try {
      const res = await fetch(`/api/solution-plan/acceptance/${deleting.id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Failed to delete");
      toast.success(`Deleted ${deleting.id}`);
      setDeleting(null);
      onRefetch();
      onPendingChange?.();
    } catch {
      toast.error("Failed to delete");
    }
  }

  return (
    <div className="space-y-6">
      {/* Functional Acceptance */}
      <SubSection title="Functional Acceptance" onAdd={() => openAdd("functional")}>
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b bg-muted/30">
              <th className="text-left p-2 text-xs font-medium text-muted-foreground">ID</th>
              <th className="text-left p-2 text-xs font-medium text-muted-foreground">Use Case</th>
              <th className="text-left p-2 text-xs font-medium text-muted-foreground">Test Scenario</th>
              <th className="text-left p-2 text-xs font-medium text-muted-foreground">Threshold</th>
              <th className="p-2"></th>
            </tr>
          </thead>
          <tbody>
            {acceptance.functional.map((f) => (
              <tr key={f.id} className="border-b last:border-0 group">
                <td className="p-2 font-mono text-xs">{f.id}</td>
                <td className="p-2">
                  {f.useCase}
                  {f.modifiedBy === "SA" && <ModDot />}
                </td>
                <td className="p-2 text-xs max-w-xs">{f.testScenario}</td>
                <td className="p-2 text-xs">{f.threshold}</td>
                <td className="p-2">
                  <RowActions
                    onEdit={() => openEditItem("functional", f.id, { useCase: f.useCase, testScenario: f.testScenario, threshold: f.threshold })}
                    onDelete={() => setDeleting({ id: f.id, label: f.useCase })}
                  />
                </td>
              </tr>
            ))}
            <EmptyRow cols={5} items={acceptance.functional} />
          </tbody>
        </table>
      </SubSection>

      {/* Performance Thresholds */}
      <SubSection title="Performance Thresholds" onAdd={() => openAdd("performanceThreshold")}>
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b bg-muted/30">
              <th className="text-left p-2 text-xs font-medium text-muted-foreground">Metric</th>
              <th className="text-left p-2 text-xs font-medium text-muted-foreground">Target</th>
              <th className="p-2"></th>
            </tr>
          </thead>
          <tbody>
            {acceptance.performanceThresholds.map((p, i) => (
              <tr key={i} className="border-b last:border-0 group">
                <td className="p-2">
                  {p.metric}
                  {p.modifiedBy === "SA" && <ModDot />}
                </td>
                <td className="p-2 text-xs">{p.target}</td>
                <td className="p-2">
                  <RowActions
                    onEdit={() => openEditItem("performanceThreshold", `PT-${i}`, { metric: p.metric, target: p.target })}
                    onDelete={() => setDeleting({ id: `PT-${i}`, label: p.metric })}
                  />
                </td>
              </tr>
            ))}
            <EmptyRow cols={3} items={acceptance.performanceThresholds} />
          </tbody>
        </table>
      </SubSection>

      {/* NFR Validation */}
      <SubSection title="NFR Validation" onAdd={() => openAdd("nfrValidation")}>
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b bg-muted/30">
              <th className="text-left p-2 text-xs font-medium text-muted-foreground">Metric</th>
              <th className="text-left p-2 text-xs font-medium text-muted-foreground">Target</th>
              <th className="p-2"></th>
            </tr>
          </thead>
          <tbody>
            {acceptance.nfrValidation.map((n, i) => (
              <tr key={i} className="border-b last:border-0 group">
                <td className="p-2">
                  {n.metric}
                  {n.modifiedBy === "SA" && <ModDot />}
                </td>
                <td className="p-2 text-xs">{n.target}</td>
                <td className="p-2">
                  <RowActions
                    onEdit={() => openEditItem("nfrValidation", `NFR-${i}`, { metric: n.metric, target: n.target })}
                    onDelete={() => setDeleting({ id: `NFR-${i}`, label: n.metric })}
                  />
                </td>
              </tr>
            ))}
            <EmptyRow cols={3} items={acceptance.nfrValidation} />
          </tbody>
        </table>
      </SubSection>

      {/* UAT Process */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <h4 className="text-sm font-medium text-foreground">UAT Process</h4>
        </div>
        <div className="relative group">
          <div className="bg-muted/30 border rounded-lg p-3 whitespace-pre-wrap text-sm pr-8">
            {acceptance.uatProcess}
          </div>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="absolute top-1 right-1 opacity-0 group-hover:opacity-100 transition-opacity h-7 w-7"
            onClick={openUATEdit}
          >
            <Pencil className="w-3.5 h-3.5" />
          </Button>
        </div>
      </div>

      {/* Go/No-Go */}
      <SubSection title="Go/No-Go Criteria" onAdd={() => openAdd("goNoGo")}>
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b bg-muted/30">
              <th className="text-left p-2 text-xs font-medium text-muted-foreground">ID</th>
              <th className="text-left p-2 text-xs font-medium text-muted-foreground">Criterion</th>
              <th className="text-left p-2 text-xs font-medium text-muted-foreground">Category</th>
              <th className="p-2"></th>
            </tr>
          </thead>
          <tbody>
            {acceptance.goNoGo.map((g) => (
              <tr key={g.id} className="border-b last:border-0 group">
                <td className="p-2 font-mono text-xs">{g.id}</td>
                <td className="p-2">
                  {g.criterion}
                  {g.modifiedBy === "SA" && <ModDot />}
                </td>
                <td className="p-2 text-xs">{g.category}</td>
                <td className="p-2">
                  <RowActions
                    onEdit={() => openEditItem("goNoGo", g.id, { criterion: g.criterion, category: g.category })}
                    onDelete={() => setDeleting({ id: g.id, label: g.criterion })}
                  />
                </td>
              </tr>
            ))}
            <EmptyRow cols={4} items={acceptance.goNoGo} />
          </tbody>
        </table>
      </SubSection>

      {/* Hypercare Exit */}
      <SubSection title="Hypercare Exit Criteria" onAdd={() => openAdd("hypercareExit")}>
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b bg-muted/30">
              <th className="text-left p-2 text-xs font-medium text-muted-foreground">ID</th>
              <th className="text-left p-2 text-xs font-medium text-muted-foreground">Criterion</th>
              <th className="p-2"></th>
            </tr>
          </thead>
          <tbody>
            {acceptance.hypercareExit.map((h) => (
              <tr key={h.id} className="border-b last:border-0 group">
                <td className="p-2 font-mono text-xs">{h.id}</td>
                <td className="p-2">
                  {h.criterion}
                  {h.modifiedBy === "SA" && <ModDot />}
                </td>
                <td className="p-2">
                  <RowActions
                    onEdit={() => openEditItem("hypercareExit", h.id, { criterion: h.criterion })}
                    onDelete={() => setDeleting({ id: h.id, label: h.criterion })}
                  />
                </td>
              </tr>
            ))}
            <EmptyRow cols={3} items={acceptance.hypercareExit} />
          </tbody>
        </table>
      </SubSection>

      {/* Edit Sheet */}
      <Sheet open={!!editing} onOpenChange={(open) => !open && setEditing(null)}>
        <SheetContent className="sm:max-w-lg overflow-y-auto">
          <SheetHeader>
            <SheetTitle>
              {editing?.type === "uatProcess" ? "Edit UAT Process" : editing?.isNew ? `Add ${editing ? TYPE_TITLES[editing.type] : ""}` : `Edit ${editing?.id}`}
            </SheetTitle>
            <SheetDescription>
              {editing?.type === "uatProcess" ? "Describe the UAT process." : "Fill in the acceptance criteria details."}
            </SheetDescription>
          </SheetHeader>
          <div className="space-y-4 py-4">
            {editing?.type === "uatProcess" && (
              <div className="space-y-2">
                <Label>UAT Process</Label>
                <Textarea value={draft.uatProcess ?? ""} onChange={(e) => setDraft({ ...draft, uatProcess: e.target.value })} rows={10} />
              </div>
            )}
            {editing?.type === "functional" && (
              <>
                <div className="space-y-2">
                  <Label>Use Case</Label>
                  <Input value={draft.useCase ?? ""} onChange={(e) => setDraft({ ...draft, useCase: e.target.value })} />
                </div>
                <div className="space-y-2">
                  <Label>Test Scenario</Label>
                  <Textarea value={draft.testScenario ?? ""} onChange={(e) => setDraft({ ...draft, testScenario: e.target.value })} rows={3} />
                </div>
                <div className="space-y-2">
                  <Label>Threshold</Label>
                  <Input value={draft.threshold ?? ""} onChange={(e) => setDraft({ ...draft, threshold: e.target.value })} />
                </div>
              </>
            )}
            {(editing?.type === "performanceThreshold" || editing?.type === "nfrValidation") && (
              <>
                <div className="space-y-2">
                  <Label>Metric</Label>
                  <Input value={draft.metric ?? ""} onChange={(e) => setDraft({ ...draft, metric: e.target.value })} />
                </div>
                <div className="space-y-2">
                  <Label>Target</Label>
                  <Input value={draft.target ?? ""} onChange={(e) => setDraft({ ...draft, target: e.target.value })} />
                </div>
              </>
            )}
            {editing?.type === "goNoGo" && (
              <>
                <div className="space-y-2">
                  <Label>Criterion</Label>
                  <Textarea value={draft.criterion ?? ""} onChange={(e) => setDraft({ ...draft, criterion: e.target.value })} rows={3} />
                </div>
                <div className="space-y-2">
                  <Label>Category</Label>
                  <Input value={draft.category ?? ""} onChange={(e) => setDraft({ ...draft, category: e.target.value })} />
                </div>
              </>
            )}
            {editing?.type === "hypercareExit" && (
              <div className="space-y-2">
                <Label>Criterion</Label>
                <Textarea value={draft.criterion ?? ""} onChange={(e) => setDraft({ ...draft, criterion: e.target.value })} rows={3} />
              </div>
            )}
          </div>
          <SheetFooter>
            <Button type="button" variant="outline" onClick={() => setEditing(null)}>Cancel</Button>
            <Button type="button" onClick={handleSave} disabled={saving}>{saving ? "Saving…" : "Save"}</Button>
          </SheetFooter>
        </SheetContent>
      </Sheet>

      {/* Delete Dialog */}
      <AlertDialog open={!!deleting} onOpenChange={(open) => !open && setDeleting(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Acceptance Criteria</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete &quot;{deleting?.label}&quot;? This cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction className="bg-red-600 hover:bg-red-700 text-white" onClick={handleDelete}>Delete</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

/* Shared helpers */
function ModDot() {
  return <span className="inline-block ml-1.5 h-2 w-2 rounded-full bg-amber-400" title="SA-modified" />;
}

function RowActions({ onEdit, onDelete }: { onEdit: () => void; onDelete: () => void }) {
  return (
    <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
      <Button type="button" variant="ghost" size="icon" className="h-7 w-7" onClick={onEdit}><Pencil className="w-3.5 h-3.5" /></Button>
      <Button type="button" variant="ghost" size="icon" className="h-7 w-7 text-red-600" onClick={onDelete}><Trash2 className="w-3.5 h-3.5" /></Button>
    </div>
  );
}

function SubSection({ title, onAdd, children }: { title: string; onAdd: () => void; children: React.ReactNode }) {
  return (
    <div>
      <div className="flex items-center justify-between mb-2">
        <h4 className="text-sm font-medium text-foreground">{title}</h4>
        <Button type="button" variant="outline" size="sm" className="h-7 text-xs" onClick={onAdd}>
          <Plus className="w-3 h-3 mr-1" /> Add
        </Button>
      </div>
      <div className="overflow-x-auto border rounded-lg">{children}</div>
    </div>
  );
}

function EmptyRow({ cols, items }: { cols: number; items: unknown[] }) {
  if (items.length > 0) return null;
  return (
    <tr><td colSpan={cols} className="p-2 text-xs text-muted-foreground text-center">No items</td></tr>
  );
}
