"use client";

import { useState, useEffect } from "react";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import type { WinTheme } from "@/lib/data";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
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
import { Pencil, Plus, Link2, Trash2 } from "lucide-react";

interface WinThemesPanelProps {
  onPendingChange?: () => void;
  onSave?: () => void;
  onNavigateToRequirement?: (reqId: string) => void;
}

function WinThemeCard({
  theme,
  onEdit,
  onDelete,
  onReqClick,
}: {
  theme: WinTheme;
  onEdit: () => void;
  onDelete: () => void;
  onReqClick?: (reqId: string) => void;
}) {
  return (
    <Card className="group hover:shadow-md transition-shadow hover:border-[#2563EB]/30">
      <CardHeader className="pb-3 relative">
        {theme.saAdded && (
          <Badge className="absolute top-4 left-4 bg-[#2563EB] hover:bg-[#2563EB] text-white text-xs">
            SA-added
          </Badge>
        )}
        <div className="flex items-start justify-between">
          <h3
            className={cn(
              "text-base font-semibold text-foreground leading-tight pr-16",
              theme.saAdded && "mt-6"
            )}
          >
            {theme.title}
          </h3>
          <div className="flex items-center gap-1 absolute top-4 right-4">
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="h-8 w-8 text-muted-foreground hover:text-[#2563EB] opacity-0 group-hover:opacity-100 transition-opacity"
              onClick={onEdit}
            >
              <Pencil className="w-4 h-4" />
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="h-8 w-8 text-muted-foreground hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"
              onClick={onDelete}
            >
              <Trash2 className="w-4 h-4" />
            </Button>
          </div>
        </div>

        {/* R/D/S badges */}
        <div className="flex flex-wrap gap-1.5 mt-2">
          {theme.resonate && (
            <Badge variant="outline" className="text-xs bg-blue-50 text-blue-700 border-blue-200">
              Resonates
            </Badge>
          )}
          {theme.differentiate && (
            <Badge variant="outline" className="text-xs bg-purple-50 text-purple-700 border-purple-200">
              Differentiates
            </Badge>
          )}
          {theme.substantiate && (
            <Badge variant="outline" className="text-xs bg-green-50 text-green-700 border-green-200">
              Substantiates
            </Badge>
          )}
        </div>
      </CardHeader>
      <CardContent>
        {/* R/D/S detail text */}
        <div className="space-y-2 mb-4">
          {theme.resonate && (
            <p className="text-sm text-muted-foreground leading-relaxed">
              <span className="font-medium text-blue-700">Resonate:</span> {theme.resonate}
            </p>
          )}
          {theme.differentiate && (
            <p className="text-sm text-muted-foreground leading-relaxed">
              <span className="font-medium text-purple-700">Differentiate:</span> {theme.differentiate}
            </p>
          )}
          {theme.substantiate && (
            <p className="text-sm text-muted-foreground leading-relaxed">
              <span className="font-medium text-green-700">Substantiate:</span> {theme.substantiate}
            </p>
          )}
          {!theme.resonate && !theme.differentiate && !theme.substantiate && theme.description && (
            <p className="text-sm text-muted-foreground leading-relaxed">
              {theme.description}
            </p>
          )}
        </div>

        {theme.linkedRequirements.length > 0 && (
          <div className="space-y-2">
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <Link2 className="w-3 h-3" />
              <span>Linked Requirements</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {theme.linkedRequirements.map((reqId) => (
                <Badge
                  key={reqId}
                  variant="outline"
                  className="text-xs font-mono cursor-pointer hover:bg-[#2563EB]/10 hover:border-[#2563EB] hover:text-[#2563EB] transition-colors"
                  onClick={() => onReqClick?.(reqId)}
                >
                  {reqId}
                </Badge>
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export function WinThemesPanel({
  onPendingChange,
  onSave,
  onNavigateToRequirement,
}: WinThemesPanelProps) {
  const [themes, setThemes] = useState<WinTheme[]>([]);
  const [loading, setLoading] = useState(true);

  // Edit state
  const [editingTheme, setEditingTheme] = useState<WinTheme | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [editDraft, setEditDraft] = useState({
    title: "",
    resonate: "",
    differentiate: "",
    substantiate: "",
    linkedReqs: "",
  });
  const [saving, setSaving] = useState(false);

  // Delete state
  const [deletingTheme, setDeletingTheme] = useState<WinTheme | null>(null);

  useEffect(() => {
    fetch("/api/win-themes")
      .then((r) => r.json())
      .then((data: WinTheme[]) => {
        setThemes(data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const saAddedCount = themes.filter((t) => t.saAdded).length;

  function openEdit(theme: WinTheme) {
    setEditingTheme(theme);
    setIsNew(false);
    setEditDraft({
      title: theme.title,
      resonate: theme.resonate ?? "",
      differentiate: theme.differentiate ?? "",
      substantiate: theme.substantiate ?? "",
      linkedReqs: theme.linkedRequirements.join(", "),
    });
  }

  function openAdd() {
    setEditingTheme({
      id: "",
      title: "",
      description: "",
      linkedRequirements: [],
    });
    setIsNew(true);
    setEditDraft({
      title: "",
      resonate: "",
      differentiate: "",
      substantiate: "",
      linkedReqs: "",
    });
  }

  async function handleSave() {
    if (!editingTheme || !editDraft.title.trim()) return;
    setSaving(true);

    const linkedRequirements = editDraft.linkedReqs
      .split(",")
      .map((s) => s.trim())
      .filter((s) => s.length > 0);

    const payload: WinTheme = {
      id: editingTheme.id,
      title: editDraft.title.trim(),
      description: "",
      linkedRequirements,
      resonate: editDraft.resonate.trim() || undefined,
      differentiate: editDraft.differentiate.trim() || undefined,
      substantiate: editDraft.substantiate.trim() || undefined,
    };

    try {
      if (isNew) {
        const res = await fetch("/api/win-themes", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        if (!res.ok) throw new Error("Failed to add");
        const created = (await res.json()) as WinTheme;
        setThemes((prev) => [...prev, created]);
        toast.success("Win theme added");
      } else {
        const res = await fetch(`/api/win-themes/${editingTheme.id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        if (!res.ok) throw new Error("Failed to update");
        setThemes((prev) =>
          prev.map((t) =>
            t.id === editingTheme.id ? { ...t, ...payload } : t
          )
        );
        toast.success("Win theme updated");
      }
      onPendingChange?.();
      setEditingTheme(null);
    } catch {
      toast.error("Failed to save win theme");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!deletingTheme) return;
    try {
      const res = await fetch(`/api/win-themes/${deletingTheme.id}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error("Failed to delete");
      setThemes((prev) => prev.filter((t) => t.id !== deletingTheme.id));
      onPendingChange?.();
      toast.success("Win theme deleted");
    } catch {
      toast.error("Failed to delete win theme");
    } finally {
      setDeletingTheme(null);
    }
  }

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="p-4 border-b border-border bg-white">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold text-foreground">Win Themes</h2>
            <p className="text-sm text-muted-foreground mt-1">
              Key differentiators and value propositions for this opportunity
            </p>
          </div>
        </div>
      </div>

      {/* Win Themes Grid */}
      <div className="flex-1 overflow-auto p-4">
        {loading ? (
          <div className="flex items-center justify-center h-32 text-sm text-muted-foreground">
            Loading win themes…
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-4 max-w-5xl">
            {themes.map((theme) => (
              <WinThemeCard
                key={theme.id}
                theme={theme}
                onEdit={() => openEdit(theme)}
                onDelete={() => setDeletingTheme(theme)}
                onReqClick={onNavigateToRequirement}
              />
            ))}

            {/* Add Win Theme Placeholder Card */}
            <Card
              className="border-2 border-dashed border-muted-foreground/30 hover:border-[#2563EB] hover:bg-[#2563EB]/5 transition-colors cursor-pointer group min-h-[180px] flex items-center justify-center"
              onClick={openAdd}
            >
              <div className="flex flex-col items-center gap-2 text-muted-foreground group-hover:text-[#2563EB]">
                <Plus className="w-8 h-8" />
                <span className="text-sm font-medium">Add Win Theme</span>
              </div>
            </Card>
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="p-4 border-t border-border bg-white">
        <p className="text-xs text-muted-foreground">
          {themes.length} win themes defined
          {saAddedCount > 0 && ` • ${saAddedCount} SA-added`}
        </p>
      </div>

      {/* Edit / Add Sheet */}
      <Sheet open={!!editingTheme} onOpenChange={(open) => !open && setEditingTheme(null)}>
        <SheetContent className="sm:max-w-lg overflow-y-auto">
          <SheetHeader>
            <SheetTitle>{isNew ? "Add Win Theme" : "Edit Win Theme"}</SheetTitle>
            <SheetDescription>
              {isNew
                ? "Define a new win theme for this opportunity."
                : `Editing ${editingTheme?.id}`}
            </SheetDescription>
          </SheetHeader>

          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="wt-title">Title</Label>
              <Input
                id="wt-title"
                value={editDraft.title}
                onChange={(e) =>
                  setEditDraft((d) => ({ ...d, title: e.target.value }))
                }
                placeholder="e.g., Enterprise-Grade Document AI"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="wt-resonate">Resonate</Label>
              <Textarea
                id="wt-resonate"
                value={editDraft.resonate}
                onChange={(e) =>
                  setEditDraft((d) => ({ ...d, resonate: e.target.value }))
                }
                placeholder="Why this matters to the client…"
                rows={3}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="wt-differentiate">Differentiate</Label>
              <Textarea
                id="wt-differentiate"
                value={editDraft.differentiate}
                onChange={(e) =>
                  setEditDraft((d) => ({ ...d, differentiate: e.target.value }))
                }
                placeholder="How we stand apart from competitors…"
                rows={3}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="wt-substantiate">Substantiate</Label>
              <Textarea
                id="wt-substantiate"
                value={editDraft.substantiate}
                onChange={(e) =>
                  setEditDraft((d) => ({ ...d, substantiate: e.target.value }))
                }
                placeholder="Evidence and proof points…"
                rows={3}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="wt-reqs">Linked Requirements</Label>
              <Input
                id="wt-reqs"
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
              onClick={() => setEditingTheme(null)}
            >
              Cancel
            </Button>
            <Button
              type="button"
              className="bg-[#2563EB] hover:bg-[#1D4ED8] text-white"
              onClick={handleSave}
              disabled={saving || !editDraft.title.trim()}
            >
              {saving ? "Saving…" : isNew ? "Add Theme" : "Save Changes"}
            </Button>
          </SheetFooter>
        </SheetContent>
      </Sheet>

      {/* Delete confirmation */}
      <AlertDialog
        open={!!deletingTheme}
        onOpenChange={(open) => !open && setDeletingTheme(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Win Theme</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete &ldquo;{deletingTheme?.title}&rdquo;?
              This will remove it from the markdown file and cannot be undone.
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
