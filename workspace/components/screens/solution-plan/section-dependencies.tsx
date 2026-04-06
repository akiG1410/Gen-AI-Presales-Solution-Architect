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
import type { SPDependency, DependencyType, DependencyStatus } from "@/lib/data";

interface SectionDependenciesProps {
  dependencies: SPDependency[];
  onRefetch: () => void;
  onPendingChange?: () => void;
}

const TYPE_STYLES: Record<DependencyType, string> = {
  Internal: "bg-blue-100 text-blue-700 border-blue-200",
  External: "bg-amber-100 text-amber-700 border-amber-200",
  "Third-Party": "bg-gray-100 text-gray-500 border-gray-200",
};

const STATUS_STYLES: Record<DependencyStatus, string> = {
  Open: "bg-blue-100 text-blue-700 border-blue-200",
  "In Progress": "bg-amber-100 text-amber-700 border-amber-200",
  Resolved: "bg-green-100 text-green-700 border-green-200",
  Blocked: "bg-red-100 text-red-700 border-red-200",
};

const TYPES: DependencyType[] = ["Internal", "External", "Third-Party"];
const STATUSES: DependencyStatus[] = ["Open", "In Progress", "Resolved", "Blocked"];

export function SectionDependencies({ dependencies, onRefetch, onPendingChange }: SectionDependenciesProps) {
  const [editing, setEditing] = useState<SPDependency | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [draft, setDraft] = useState({ dependency: "", type: "Internal" as DependencyType, owner: "", dueDate: "", status: "Open" as DependencyStatus });
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState<SPDependency | null>(null);

  function openAdd() {
    setEditing({} as SPDependency);
    setIsNew(true);
    setDraft({ dependency: "", type: "Internal", owner: "", dueDate: "", status: "Open" });
  }

  function openEdit(d: SPDependency) {
    setEditing(d);
    setIsNew(false);
    setDraft({ dependency: d.dependency, type: d.type, owner: d.owner, dueDate: d.dueDate, status: d.status });
  }

  async function handleSave() {
    setSaving(true);
    try {
      if (isNew) {
        const res = await fetch("/api/solution-plan/dependencies", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(draft),
        });
        if (!res.ok) throw new Error("Failed to create");
        toast.success("Dependency added");
      } else {
        const res = await fetch(`/api/solution-plan/dependencies/${editing!.id}`, {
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
      toast.error("Failed to save dependency");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!deleting) return;
    try {
      const res = await fetch(`/api/solution-plan/dependencies/${deleting.id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Failed to delete");
      toast.success(`Deleted ${deleting.id}`);
      setDeleting(null);
      onRefetch();
      onPendingChange?.();
    } catch {
      toast.error("Failed to delete dependency");
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h4 className="text-sm font-medium text-foreground">Dependencies</h4>
        <Button type="button" variant="outline" size="sm" className="h-7 text-xs" onClick={openAdd} data-testid="sp-add-dependency">
          <Plus className="w-3 h-3 mr-1" /> Add
        </Button>
      </div>
      <div className="overflow-x-auto border rounded-lg">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b bg-muted/30">
              <th className="text-left p-2 text-xs font-medium text-muted-foreground">ID</th>
              <th className="text-left p-2 text-xs font-medium text-muted-foreground">Dependency</th>
              <th className="text-left p-2 text-xs font-medium text-muted-foreground">Type</th>
              <th className="text-left p-2 text-xs font-medium text-muted-foreground">Owner</th>
              <th className="text-left p-2 text-xs font-medium text-muted-foreground">Due Date</th>
              <th className="text-left p-2 text-xs font-medium text-muted-foreground">Status</th>
              <th className="p-2"></th>
            </tr>
          </thead>
          <tbody>
            {dependencies.map((d) => (
              <tr key={d.id} className="border-b last:border-0 group">
                <td className="p-2 font-mono text-xs">{d.id}</td>
                <td className="p-2 max-w-xs">
                  {d.dependency}
                  {d.modifiedBy === "SA" && <span className="inline-block ml-1.5 h-2 w-2 rounded-full bg-amber-400" title="SA-modified" />}
                </td>
                <td className="p-2">
                  <Badge variant="outline" className={cn("text-xs", TYPE_STYLES[d.type])}>{d.type}</Badge>
                </td>
                <td className="p-2 text-xs">{d.owner}</td>
                <td className="p-2 text-xs">{d.dueDate}</td>
                <td className="p-2">
                  <Badge variant="outline" className={cn("text-xs", STATUS_STYLES[d.status])}>{d.status}</Badge>
                </td>
                <td className="p-2">
                  <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <Button type="button" variant="ghost" size="icon" className="h-7 w-7" onClick={() => openEdit(d)}><Pencil className="w-3.5 h-3.5" /></Button>
                    <Button type="button" variant="ghost" size="icon" className="h-7 w-7 text-red-600" onClick={() => setDeleting(d)}><Trash2 className="w-3.5 h-3.5" /></Button>
                  </div>
                </td>
              </tr>
            ))}
            {dependencies.length === 0 && (
              <tr><td colSpan={7} className="p-2 text-xs text-muted-foreground text-center">No dependencies</td></tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Edit Sheet */}
      <Sheet open={!!editing} onOpenChange={(open) => !open && setEditing(null)}>
        <SheetContent className="sm:max-w-lg overflow-y-auto">
          <SheetHeader>
            <SheetTitle>{isNew ? "Add" : "Edit"} Dependency</SheetTitle>
            <SheetDescription>Define the dependency details.</SheetDescription>
          </SheetHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>Dependency</Label>
              <Textarea value={draft.dependency} onChange={(e) => setDraft({ ...draft, dependency: e.target.value })} rows={3} />
            </div>
            <div className="space-y-2">
              <Label>Type</Label>
              <Select value={draft.type} onValueChange={(v) => setDraft({ ...draft, type: v as DependencyType })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {TYPES.map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Owner</Label>
              <Input value={draft.owner} onChange={(e) => setDraft({ ...draft, owner: e.target.value })} />
            </div>
            <div className="space-y-2">
              <Label>Due Date</Label>
              <Input value={draft.dueDate} onChange={(e) => setDraft({ ...draft, dueDate: e.target.value })} />
            </div>
            <div className="space-y-2">
              <Label>Status</Label>
              <Select value={draft.status} onValueChange={(v) => setDraft({ ...draft, status: v as DependencyStatus })}>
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

      {/* Delete Dialog */}
      <AlertDialog open={!!deleting} onOpenChange={(open) => !open && setDeleting(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Dependency</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete {deleting?.id}? This cannot be undone.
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
