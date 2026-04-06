"use client";

import { useState } from "react";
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
import { Plus, Pencil, Trash2 } from "lucide-react";
import type { TimelineMilestones, Milestone } from "@/lib/data";

interface SectionMilestonesProps {
  milestones: TimelineMilestones;
  onRefetch: () => void;
  onPendingChange?: () => void;
}

const STATUS_STYLES: Record<string, string> = {
  Planned: "bg-blue-100 text-blue-700 border-blue-200",
  "In Progress": "bg-amber-100 text-amber-700 border-amber-200",
  Complete: "bg-green-100 text-green-700 border-green-200",
  "At Risk": "bg-red-100 text-red-700 border-red-200",
  Delayed: "bg-gray-100 text-gray-500 border-gray-200",
};

const STATUSES = ["Planned", "In Progress", "Complete", "At Risk", "Delayed"];

export function SectionMilestones({ milestones, onRefetch, onPendingChange }: SectionMilestonesProps) {
  const [editing, setEditing] = useState<Milestone | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [draft, setDraft] = useState({ milestone: "", targetDate: "", dependencies: "", status: "Planned" });
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState<Milestone | null>(null);
  const [editingCP, setEditingCP] = useState(false);
  const [cpDraft, setCPDraft] = useState("");

  function openAdd() {
    setEditing({} as Milestone);
    setIsNew(true);
    setDraft({ milestone: "", targetDate: "", dependencies: "", status: "Planned" });
  }

  function openEdit(m: Milestone) {
    setEditing(m);
    setIsNew(false);
    setDraft({ milestone: m.milestone, targetDate: m.targetDate, dependencies: m.dependencies, status: m.status });
  }

  async function handleSave() {
    setSaving(true);
    try {
      if (isNew) {
        const res = await fetch("/api/solution-plan/milestones", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(draft),
        });
        if (!res.ok) throw new Error("Failed to create");
        toast.success("Milestone added");
      } else {
        const res = await fetch(`/api/solution-plan/milestones/${editing!.id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(draft),
        });
        if (!res.ok) throw new Error("Failed to update");
        toast.success(`Updated ${editing!.id}`);
      }
      setEditing(null);
      onRefetch();
      onPendingChange?.();
    } catch {
      toast.error("Failed to save milestone");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!deleting) return;
    try {
      const res = await fetch(`/api/solution-plan/milestones/${deleting.id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Failed to delete");
      toast.success(`Deleted ${deleting.id}`);
      setDeleting(null);
      onRefetch();
      onPendingChange?.();
    } catch {
      toast.error("Failed to delete milestone");
    }
  }

  async function handleSaveCP() {
    setSaving(true);
    try {
      const res = await fetch("/api/solution-plan/milestones/critical-path", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ criticalPath: cpDraft }),
      });
      if (!res.ok) throw new Error("Failed to save");
      setEditingCP(false);
      toast.success("Critical path updated");
      onRefetch();
      onPendingChange?.();
    } catch {
      toast.error("Failed to save critical path");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-4">
      {/* Milestone table */}
      <div className="flex items-center justify-between mb-2">
        <h4 className="text-sm font-medium text-foreground">Milestones</h4>
        <Button type="button" variant="outline" size="sm" className="h-7 text-xs" onClick={openAdd} data-testid="sp-add-milestone">
          <Plus className="w-3 h-3 mr-1" /> Add
        </Button>
      </div>
      <div className="overflow-x-auto border rounded-lg">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b bg-muted/30">
              <th className="text-left p-2 text-xs font-medium text-muted-foreground">ID</th>
              <th className="text-left p-2 text-xs font-medium text-muted-foreground">Milestone</th>
              <th className="text-left p-2 text-xs font-medium text-muted-foreground">Target Date</th>
              <th className="text-left p-2 text-xs font-medium text-muted-foreground">Dependencies</th>
              <th className="text-left p-2 text-xs font-medium text-muted-foreground">Status</th>
              <th className="p-2"></th>
            </tr>
          </thead>
          <tbody>
            {milestones.milestones.map((m) => (
              <tr key={m.id} className="border-b last:border-0 group">
                <td className="p-2 font-mono text-xs">{m.id}</td>
                <td className="p-2">
                  {m.milestone}
                  {m.modifiedBy === "SA" && <span className="inline-block ml-1.5 h-2 w-2 rounded-full bg-amber-400" title="SA-modified" />}
                </td>
                <td className="p-2 text-xs">{m.targetDate}</td>
                <td className="p-2 text-xs max-w-xs">{m.dependencies}</td>
                <td className="p-2">
                  <Badge variant="outline" className={cn("text-xs", STATUS_STYLES[m.status] ?? "")}>
                    {m.status}
                  </Badge>
                </td>
                <td className="p-2">
                  <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <Button type="button" variant="ghost" size="icon" className="h-7 w-7" onClick={() => openEdit(m)}><Pencil className="w-3.5 h-3.5" /></Button>
                    <Button type="button" variant="ghost" size="icon" className="h-7 w-7 text-red-600" onClick={() => setDeleting(m)}><Trash2 className="w-3.5 h-3.5" /></Button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Critical Path */}
      <div className="relative group">
        <h4 className="text-sm font-medium text-foreground mb-2">Critical Path</h4>
        <div className="bg-muted/30 border rounded-lg p-3 whitespace-pre-wrap text-sm pr-8">
          {milestones.criticalPath}
        </div>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="absolute top-0 right-0 opacity-0 group-hover:opacity-100 transition-opacity h-7 w-7"
          data-testid="sp-edit-critical-path"
          onClick={() => { setCPDraft(milestones.criticalPath); setEditingCP(true); }}
        >
          <Pencil className="w-3.5 h-3.5" />
        </Button>
      </div>

      {/* Milestone Edit Sheet */}
      <Sheet open={!!editing} onOpenChange={(open) => !open && setEditing(null)}>
        <SheetContent className="sm:max-w-lg overflow-y-auto">
          <SheetHeader>
            <SheetTitle>{isNew ? "Add" : "Edit"} Milestone</SheetTitle>
            <SheetDescription>Define the milestone details.</SheetDescription>
          </SheetHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>Milestone</Label>
              <Input value={draft.milestone} onChange={(e) => setDraft({ ...draft, milestone: e.target.value })} />
            </div>
            <div className="space-y-2">
              <Label>Target Date</Label>
              <Input value={draft.targetDate} onChange={(e) => setDraft({ ...draft, targetDate: e.target.value })} />
            </div>
            <div className="space-y-2">
              <Label>Dependencies</Label>
              <Input value={draft.dependencies} onChange={(e) => setDraft({ ...draft, dependencies: e.target.value })} />
            </div>
            <div className="space-y-2">
              <Label>Status</Label>
              <Select value={draft.status} onValueChange={(v) => setDraft({ ...draft, status: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {STATUSES.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
          </div>
          <SheetFooter>
            <Button type="button" variant="outline" onClick={() => setEditing(null)}>Cancel</Button>
            <Button type="button" onClick={handleSave} disabled={saving}>{saving ? "Saving…" : "Save"}</Button>
          </SheetFooter>
        </SheetContent>
      </Sheet>

      {/* Critical Path Edit Sheet */}
      <Sheet open={editingCP} onOpenChange={(open) => !open && setEditingCP(false)}>
        <SheetContent className="sm:max-w-lg overflow-y-auto">
          <SheetHeader>
            <SheetTitle>Edit Critical Path</SheetTitle>
            <SheetDescription>Describe the critical path dependencies.</SheetDescription>
          </SheetHeader>
          <div className="py-4">
            <Textarea value={cpDraft} onChange={(e) => setCPDraft(e.target.value)} rows={8} />
          </div>
          <SheetFooter>
            <Button type="button" variant="outline" onClick={() => setEditingCP(false)}>Cancel</Button>
            <Button type="button" onClick={handleSaveCP} disabled={saving}>{saving ? "Saving…" : "Save"}</Button>
          </SheetFooter>
        </SheetContent>
      </Sheet>

      {/* Delete Dialog */}
      <AlertDialog open={!!deleting} onOpenChange={(open) => !open && setDeleting(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Milestone</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete {deleting?.id} &quot;{deleting?.milestone}&quot;? This cannot be undone.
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
