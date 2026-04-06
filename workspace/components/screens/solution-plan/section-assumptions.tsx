"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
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
import type { SPAssumptions, SPAssumption, AssumptionConfidence } from "@/lib/data";

type Category = "estimation" | "delivery" | "technical" | "general";

interface SectionAssumptionsProps {
  assumptions: SPAssumptions;
  onRefetch: () => void;
  onPendingChange?: () => void;
}

const CATEGORY_LABELS: Record<Category, string> = {
  estimation: "Estimation",
  delivery: "Delivery",
  technical: "Technical",
  general: "General",
};

const CONFIDENCE_STYLES: Record<AssumptionConfidence, string> = {
  High: "bg-green-100 text-green-700 border-green-200",
  Medium: "bg-amber-100 text-amber-700 border-amber-200",
  Low: "bg-red-100 text-red-700 border-red-200",
};

export function SectionAssumptions({ assumptions, onRefetch, onPendingChange }: SectionAssumptionsProps) {
  const [editing, setEditing] = useState<{ category: Category; item: SPAssumption | null; isNew: boolean } | null>(null);
  const [draft, setDraft] = useState({ assumption: "", confidence: "Medium" as AssumptionConfidence });
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState<SPAssumption | null>(null);

  function openAdd(category: Category) {
    setEditing({ category, item: null, isNew: true });
    setDraft({ assumption: "", confidence: "Medium" });
  }

  function openEdit(category: Category, item: SPAssumption) {
    setEditing({ category, item, isNew: false });
    setDraft({ assumption: item.assumption, confidence: item.confidence });
  }

  async function handleSave() {
    if (!editing) return;
    setSaving(true);
    try {
      if (editing.isNew) {
        const res = await fetch("/api/solution-plan/assumptions", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ category: editing.category, ...draft }),
        });
        if (!res.ok) throw new Error("Failed to create");
        toast.success(`${CATEGORY_LABELS[editing.category]} assumption added`);
      } else {
        const res = await fetch(`/api/solution-plan/assumptions/${editing.item!.id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(draft),
        });
        if (!res.ok) throw new Error("Failed to update");
        toast.success(`Updated ${editing.item!.id}`);
      }
      setEditing(null);
      onRefetch();
      onPendingChange?.();
    } catch {
      toast.error("Failed to save assumption");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!deleting) return;
    try {
      const res = await fetch(`/api/solution-plan/assumptions/${deleting.id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Failed to delete");
      toast.success(`Deleted ${deleting.id}`);
      setDeleting(null);
      onRefetch();
      onPendingChange?.();
    } catch {
      toast.error("Failed to delete assumption");
    }
  }

  const categories: Category[] = ["estimation", "delivery", "technical", "general"];

  return (
    <div className="space-y-6">
      {categories.map((cat) => (
        <div key={cat}>
          <div className="flex items-center justify-between mb-2">
            <h4 className="text-sm font-medium text-foreground">{CATEGORY_LABELS[cat]}</h4>
            <Button type="button" variant="outline" size="sm" className="h-7 text-xs" onClick={() => openAdd(cat)} data-testid={`sp-add-assumption-${cat}`}>
              <Plus className="w-3 h-3 mr-1" /> Add
            </Button>
          </div>
          <div className="overflow-x-auto border rounded-lg">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b bg-muted/30">
                  <th className="text-left p-2 text-xs font-medium text-muted-foreground">ID</th>
                  <th className="text-left p-2 text-xs font-medium text-muted-foreground">Assumption</th>
                  <th className="text-left p-2 text-xs font-medium text-muted-foreground">Confidence</th>
                  <th className="p-2"></th>
                </tr>
              </thead>
              <tbody>
                {assumptions[cat].map((a) => (
                  <tr key={a.id} className="border-b last:border-0 group">
                    <td className="p-2 font-mono text-xs">{a.id}</td>
                    <td className="p-2">
                      {a.assumption}
                      {a.modifiedBy === "SA" && <span className="inline-block ml-1.5 h-2 w-2 rounded-full bg-amber-400" title="SA-modified" />}
                    </td>
                    <td className="p-2">
                      <Badge variant="outline" className={cn("text-xs", CONFIDENCE_STYLES[a.confidence])}>
                        {a.confidence}
                      </Badge>
                    </td>
                    <td className="p-2">
                      <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        <Button type="button" variant="ghost" size="icon" className="h-7 w-7" onClick={() => openEdit(cat, a)}><Pencil className="w-3.5 h-3.5" /></Button>
                        <Button type="button" variant="ghost" size="icon" className="h-7 w-7 text-red-600" onClick={() => setDeleting(a)}><Trash2 className="w-3.5 h-3.5" /></Button>
                      </div>
                    </td>
                  </tr>
                ))}
                {assumptions[cat].length === 0 && (
                  <tr><td colSpan={4} className="p-2 text-xs text-muted-foreground text-center">No assumptions</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      ))}

      {/* Edit Sheet */}
      <Sheet open={!!editing} onOpenChange={(open) => !open && setEditing(null)}>
        <SheetContent className="sm:max-w-lg overflow-y-auto">
          <SheetHeader>
            <SheetTitle>{editing?.isNew ? "Add" : "Edit"} Assumption</SheetTitle>
            <SheetDescription>{editing ? CATEGORY_LABELS[editing.category] : ""} category.</SheetDescription>
          </SheetHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>Assumption</Label>
              <Textarea value={draft.assumption} onChange={(e) => setDraft({ ...draft, assumption: e.target.value })} rows={4} />
            </div>
            <div className="space-y-2">
              <Label>Confidence</Label>
              <Select value={draft.confidence} onValueChange={(v) => setDraft({ ...draft, confidence: v as AssumptionConfidence })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="High">High</SelectItem>
                  <SelectItem value="Medium">Medium</SelectItem>
                  <SelectItem value="Low">Low</SelectItem>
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
            <AlertDialogTitle>Delete Assumption</AlertDialogTitle>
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
