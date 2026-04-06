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
import type { ScopeStatement, ScopeItem, ScopeExclusion, ScopeTBC } from "@/lib/data";

type ScopeType = "inScope" | "outOfScope" | "tbc";
type AnyScope = ScopeItem | ScopeExclusion | ScopeTBC;

interface SectionScopeProps {
  scope: ScopeStatement;
  onRefetch: () => void;
  onPendingChange?: () => void;
}

interface EditState {
  type: ScopeType;
  item: AnyScope | null;
  isNew: boolean;
}

const TYPE_LABELS: Record<ScopeType, string> = {
  inScope: "In-Scope",
  outOfScope: "Out-of-Scope",
  tbc: "To Be Confirmed",
};

export function SectionScope({ scope, onRefetch, onPendingChange }: SectionScopeProps) {
  const [editing, setEditing] = useState<EditState | null>(null);
  const [draft, setDraft] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState<{ id: string; label: string } | null>(null);

  function openAdd(type: ScopeType) {
    setEditing({ type, item: null, isNew: true });
    setDraft({});
  }

  function openEdit(type: ScopeType, item: AnyScope) {
    setEditing({ type, item, isNew: false });
    if (type === "inScope") {
      const s = item as ScopeItem;
      setDraft({ item: s.item, category: s.category, details: s.details });
    } else if (type === "outOfScope") {
      const s = item as ScopeExclusion;
      setDraft({ exclusion: s.exclusion, rationale: s.rationale });
    } else {
      const s = item as ScopeTBC;
      setDraft({ item: s.item, dependency: s.dependency, targetResolution: s.targetResolution });
    }
  }

  async function handleSave() {
    if (!editing) return;
    setSaving(true);
    try {
      if (editing.isNew) {
        const res = await fetch("/api/solution-plan/scope", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ type: editing.type, ...draft }),
        });
        if (!res.ok) throw new Error("Failed to create");
        toast.success(`${TYPE_LABELS[editing.type]} item added`);
      } else {
        const id = (editing.item as { id: string }).id;
        const res = await fetch(`/api/solution-plan/scope/${id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(draft),
        });
        if (!res.ok) throw new Error("Failed to update");
        toast.success(`${TYPE_LABELS[editing.type]} item updated`);
      }
      setEditing(null);
      onRefetch();
      onPendingChange?.();
    } catch {
      toast.error("Failed to save scope item");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!deleting) return;
    try {
      const res = await fetch(`/api/solution-plan/scope/${deleting.id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Failed to delete");
      toast.success(`Deleted ${deleting.id}`);
      setDeleting(null);
      onRefetch();
      onPendingChange?.();
    } catch {
      toast.error("Failed to delete scope item");
    }
  }

  return (
    <div className="space-y-6">
      {/* In-Scope */}
      <SubTable
        title="In-Scope"
        onAdd={() => openAdd("inScope")}
        headers={["ID", "Item", "Category", "Details", ""]}
        testId="sp-add-scope-inScope"
      >
        {scope.inScope.map((s) => (
          <tr key={s.id} className="border-b last:border-0 group">
            <td className="p-2 font-mono text-xs">{s.id}</td>
            <td className="p-2">
              {s.item}
              {s.modifiedBy === "SA" && <span className="inline-block ml-1.5 h-2 w-2 rounded-full bg-amber-400" title="SA-modified" />}
            </td>
            <td className="p-2 text-xs">{s.category}</td>
            <td className="p-2 text-xs max-w-xs">{s.details}</td>
            <td className="p-2">
              <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                <Button type="button" variant="ghost" size="icon" className="h-7 w-7" onClick={() => openEdit("inScope", s)}><Pencil className="w-3.5 h-3.5" /></Button>
                <Button type="button" variant="ghost" size="icon" className="h-7 w-7 text-red-600" onClick={() => setDeleting({ id: s.id, label: s.item })}><Trash2 className="w-3.5 h-3.5" /></Button>
              </div>
            </td>
          </tr>
        ))}
      </SubTable>

      {/* Out-of-Scope */}
      <SubTable
        title="Out-of-Scope"
        onAdd={() => openAdd("outOfScope")}
        headers={["ID", "Exclusion", "Rationale", ""]}
        testId="sp-add-scope-outOfScope"
      >
        {scope.outOfScope.map((s) => (
          <tr key={s.id} className="border-b last:border-0 group">
            <td className="p-2 font-mono text-xs">{s.id}</td>
            <td className="p-2">
              {s.exclusion}
              {s.modifiedBy === "SA" && <span className="inline-block ml-1.5 h-2 w-2 rounded-full bg-amber-400" title="SA-modified" />}
            </td>
            <td className="p-2 text-xs max-w-md">{s.rationale}</td>
            <td className="p-2">
              <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                <Button type="button" variant="ghost" size="icon" className="h-7 w-7" onClick={() => openEdit("outOfScope", s)}><Pencil className="w-3.5 h-3.5" /></Button>
                <Button type="button" variant="ghost" size="icon" className="h-7 w-7 text-red-600" onClick={() => setDeleting({ id: s.id, label: s.exclusion })}><Trash2 className="w-3.5 h-3.5" /></Button>
              </div>
            </td>
          </tr>
        ))}
      </SubTable>

      {/* TBC */}
      <SubTable
        title="To Be Confirmed"
        onAdd={() => openAdd("tbc")}
        headers={["ID", "Item", "Dependency", "Target Resolution", ""]}
        testId="sp-add-scope-tbc"
      >
        {scope.tbc.map((s) => (
          <tr key={s.id} className="border-b last:border-0 group">
            <td className="p-2 font-mono text-xs">{s.id}</td>
            <td className="p-2">
              {s.item}
              {s.modifiedBy === "SA" && <span className="inline-block ml-1.5 h-2 w-2 rounded-full bg-amber-400" title="SA-modified" />}
            </td>
            <td className="p-2 text-xs">{s.dependency}</td>
            <td className="p-2 text-xs">{s.targetResolution}</td>
            <td className="p-2">
              <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                <Button type="button" variant="ghost" size="icon" className="h-7 w-7" onClick={() => openEdit("tbc", s)}><Pencil className="w-3.5 h-3.5" /></Button>
                <Button type="button" variant="ghost" size="icon" className="h-7 w-7 text-red-600" onClick={() => setDeleting({ id: s.id, label: s.item })}><Trash2 className="w-3.5 h-3.5" /></Button>
              </div>
            </td>
          </tr>
        ))}
      </SubTable>

      {/* Edit Sheet */}
      <Sheet open={!!editing} onOpenChange={(open) => !open && setEditing(null)}>
        <SheetContent className="sm:max-w-lg overflow-y-auto">
          <SheetHeader>
            <SheetTitle>{editing?.isNew ? "Add" : "Edit"} {editing ? TYPE_LABELS[editing.type] : ""} Item</SheetTitle>
            <SheetDescription>Fill in the scope item details.</SheetDescription>
          </SheetHeader>
          <div className="space-y-4 py-4">
            {editing?.type === "inScope" && (
              <>
                <div className="space-y-2">
                  <Label>Item</Label>
                  <Input value={draft.item ?? ""} onChange={(e) => setDraft({ ...draft, item: e.target.value })} />
                </div>
                <div className="space-y-2">
                  <Label>Category</Label>
                  <Input value={draft.category ?? ""} onChange={(e) => setDraft({ ...draft, category: e.target.value })} />
                </div>
                <div className="space-y-2">
                  <Label>Details</Label>
                  <Textarea value={draft.details ?? ""} onChange={(e) => setDraft({ ...draft, details: e.target.value })} rows={4} />
                </div>
              </>
            )}
            {editing?.type === "outOfScope" && (
              <>
                <div className="space-y-2">
                  <Label>Exclusion</Label>
                  <Input value={draft.exclusion ?? ""} onChange={(e) => setDraft({ ...draft, exclusion: e.target.value })} />
                </div>
                <div className="space-y-2">
                  <Label>Rationale</Label>
                  <Textarea value={draft.rationale ?? ""} onChange={(e) => setDraft({ ...draft, rationale: e.target.value })} rows={4} />
                </div>
              </>
            )}
            {editing?.type === "tbc" && (
              <>
                <div className="space-y-2">
                  <Label>Item</Label>
                  <Input value={draft.item ?? ""} onChange={(e) => setDraft({ ...draft, item: e.target.value })} />
                </div>
                <div className="space-y-2">
                  <Label>Dependency</Label>
                  <Input value={draft.dependency ?? ""} onChange={(e) => setDraft({ ...draft, dependency: e.target.value })} />
                </div>
                <div className="space-y-2">
                  <Label>Target Resolution</Label>
                  <Input value={draft.targetResolution ?? ""} onChange={(e) => setDraft({ ...draft, targetResolution: e.target.value })} />
                </div>
              </>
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
            <AlertDialogTitle>Delete Scope Item</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete &quot;{deleting?.label}&quot;? This cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction className="bg-red-600 hover:bg-red-700 text-white" onClick={handleDelete}>
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

/* Reusable sub-table layout */
function SubTable({ title, onAdd, headers, children, testId }: {
  title: string;
  onAdd: () => void;
  headers: string[];
  children: React.ReactNode;
  testId?: string;
}) {
  return (
    <div>
      <div className="flex items-center justify-between mb-2">
        <h4 className="text-sm font-medium text-foreground">{title}</h4>
        <Button type="button" variant="outline" size="sm" className="h-7 text-xs" onClick={onAdd} data-testid={testId}>
          <Plus className="w-3 h-3 mr-1" /> Add
        </Button>
      </div>
      <div className="overflow-x-auto border rounded-lg">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b bg-muted/30">
              {headers.map((h, i) => (
                <th key={i} className="text-left p-2 text-xs font-medium text-muted-foreground">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>{children}</tbody>
        </table>
      </div>
    </div>
  );
}
