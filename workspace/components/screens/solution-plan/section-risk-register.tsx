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
import type { RiskEntry, RiskCategory, RiskStatus } from "@/lib/data";

interface SectionRiskRegisterProps {
  risks: RiskEntry[];
  onRefetch: () => void;
  onPendingChange?: () => void;
}

const CATEGORIES: RiskCategory[] = ["Technical", "Data", "Delivery", "Regulatory", "Organizational"];
const STATUSES: RiskStatus[] = ["Active", "Monitoring", "Mitigated", "Closed"];
const P_I_VALUES = [1, 2, 3, 4, 5];

const CATEGORY_STYLES: Record<RiskCategory, string> = {
  Technical: "bg-blue-100 text-blue-700 border-blue-200",
  Data: "bg-purple-100 text-purple-700 border-purple-200",
  Delivery: "bg-amber-100 text-amber-700 border-amber-200",
  Regulatory: "bg-red-100 text-red-700 border-red-200",
  Organizational: "bg-gray-100 text-gray-500 border-gray-200",
};

const STATUS_STYLES: Record<RiskStatus, string> = {
  Active: "bg-red-100 text-red-700 border-red-200",
  Monitoring: "bg-amber-100 text-amber-700 border-amber-200",
  Mitigated: "bg-green-100 text-green-700 border-green-200",
  Closed: "bg-gray-100 text-gray-500 border-gray-200",
};

function scoreColor(score: number): string {
  if (score <= 6) return "text-green-700 bg-green-50";
  if (score <= 11) return "text-amber-700 bg-amber-50";
  return "text-red-700 bg-red-50";
}

function heatCellColor(p: number, i: number): string {
  const s = p * i;
  if (s <= 6) return "bg-green-100 text-green-800";
  if (s <= 11) return "bg-amber-100 text-amber-800";
  return "bg-red-100 text-red-800";
}

interface Draft {
  description: string;
  category: RiskCategory;
  probability: number;
  impact: number;
  mitigation: string;
  owner: string;
  status: RiskStatus;
}

const EMPTY_DRAFT: Draft = {
  description: "",
  category: "Technical",
  probability: 3,
  impact: 3,
  mitigation: "",
  owner: "",
  status: "Active",
};

export function SectionRiskRegister({ risks, onRefetch, onPendingChange }: SectionRiskRegisterProps) {
  const [editing, setEditing] = useState<RiskEntry | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [draft, setDraft] = useState<Draft>(EMPTY_DRAFT);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState<RiskEntry | null>(null);

  const sorted = [...risks].sort((a, b) => b.score - a.score);

  function openAdd() {
    setEditing({} as RiskEntry);
    setIsNew(true);
    setDraft(EMPTY_DRAFT);
  }

  function openEdit(r: RiskEntry) {
    setEditing(r);
    setIsNew(false);
    setDraft({
      description: r.description,
      category: r.category,
      probability: r.probability,
      impact: r.impact,
      mitigation: r.mitigation,
      owner: r.owner,
      status: r.status,
    });
  }

  async function handleSave() {
    setSaving(true);
    try {
      if (isNew) {
        const res = await fetch("/api/solution-plan/risks", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(draft),
        });
        if (!res.ok) throw new Error("Failed to create");
        toast.success("Risk added");
      } else {
        const res = await fetch(`/api/solution-plan/risks/${editing!.id}`, {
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
      toast.error("Failed to save risk");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!deleting) return;
    try {
      const res = await fetch(`/api/solution-plan/risks/${deleting.id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Failed to delete");
      toast.success(`Deleted ${deleting.id}`);
      setDeleting(null);
      onRefetch();
      onPendingChange?.();
    } catch {
      toast.error("Failed to delete risk");
    }
  }

  // Build heat map data: count + IDs per cell
  const heatMap: Record<string, string[]> = {};
  for (const r of risks) {
    const key = `${r.probability}-${r.impact}`;
    if (!heatMap[key]) heatMap[key] = [];
    heatMap[key].push(r.id);
  }

  return (
    <div className="space-y-6">
      {/* Risk Table */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h4 className="text-sm font-medium text-foreground">Risk Register</h4>
          <Button type="button" variant="outline" size="sm" className="h-7 text-xs" onClick={openAdd} data-testid="risk-add">
            <Plus className="w-3 h-3 mr-1" /> Add Risk
          </Button>
        </div>
        <div className="overflow-x-auto border rounded-lg" data-testid="risk-table">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b bg-muted/30">
                <th className="text-left p-2 text-xs font-medium text-muted-foreground">ID</th>
                <th className="text-left p-2 text-xs font-medium text-muted-foreground">Description</th>
                <th className="text-left p-2 text-xs font-medium text-muted-foreground">Category</th>
                <th className="text-center p-2 text-xs font-medium text-muted-foreground">P</th>
                <th className="text-center p-2 text-xs font-medium text-muted-foreground">I</th>
                <th className="text-center p-2 text-xs font-medium text-muted-foreground">Score</th>
                <th className="text-left p-2 text-xs font-medium text-muted-foreground">Mitigation</th>
                <th className="text-left p-2 text-xs font-medium text-muted-foreground">Owner</th>
                <th className="text-left p-2 text-xs font-medium text-muted-foreground">Status</th>
                <th className="p-2"></th>
              </tr>
            </thead>
            <tbody>
              {sorted.map((r) => (
                <tr key={r.id} className="border-b last:border-0 group">
                  <td className="p-2 font-mono text-xs">{r.id}</td>
                  <td className="p-2 max-w-xs">
                    {r.description}
                    {r.modifiedBy === "SA" && <span className="inline-block ml-1.5 h-2 w-2 rounded-full bg-amber-400" title="SA-modified" />}
                  </td>
                  <td className="p-2">
                    <Badge variant="outline" className={cn("text-xs", CATEGORY_STYLES[r.category])}>{r.category}</Badge>
                  </td>
                  <td className="p-2 text-center text-xs">{r.probability}</td>
                  <td className="p-2 text-center text-xs">{r.impact}</td>
                  <td className="p-2 text-center" data-testid={`risk-score-${r.id}`}>
                    <span className={cn("inline-block px-2 py-0.5 rounded text-xs font-semibold", scoreColor(r.score))}>
                      {r.score}
                    </span>
                  </td>
                  <td className="p-2 max-w-xs text-xs">{r.mitigation}</td>
                  <td className="p-2 text-xs">{r.owner}</td>
                  <td className="p-2">
                    <Badge variant="outline" className={cn("text-xs", STATUS_STYLES[r.status])}>{r.status}</Badge>
                  </td>
                  <td className="p-2">
                    <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <Button type="button" variant="ghost" size="icon" className="h-7 w-7" onClick={() => openEdit(r)}><Pencil className="w-3.5 h-3.5" /></Button>
                      <Button type="button" variant="ghost" size="icon" className="h-7 w-7 text-red-600" onClick={() => setDeleting(r)}><Trash2 className="w-3.5 h-3.5" /></Button>
                    </div>
                  </td>
                </tr>
              ))}
              {risks.length === 0 && (
                <tr><td colSpan={10} className="p-2 text-xs text-muted-foreground text-center">No risks recorded</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* 5×5 Risk Heat Map */}
      <div className="space-y-3">
        <h4 className="text-sm font-medium text-foreground">Risk Heat Map</h4>
        <div className="overflow-x-auto" data-testid="risk-heatmap">
          <table className="border-collapse">
            <thead>
              <tr>
                <th className="w-12 h-8"></th>
                {[1, 2, 3, 4, 5].map((i) => (
                  <th key={i} className="w-12 h-8 text-[10px] font-medium text-muted-foreground text-center">{i}</th>
                ))}
              </tr>
              <tr>
                <th className="text-[10px] font-medium text-muted-foreground" style={{ writingMode: "vertical-rl", transform: "rotate(180deg)" }}>
                  Probability
                </th>
                <th colSpan={5} className="text-[10px] font-medium text-muted-foreground text-center pb-1">
                  Impact →
                </th>
              </tr>
            </thead>
            <tbody>
              {[5, 4, 3, 2, 1].map((p) => (
                <tr key={p}>
                  <td className="w-12 h-12 text-center text-[10px] font-medium text-muted-foreground">{p}</td>
                  {[1, 2, 3, 4, 5].map((i) => {
                    const key = `${p}-${i}`;
                    const ids = heatMap[key] || [];
                    return (
                      <td
                        key={i}
                        className={cn(
                          "w-12 h-12 border border-white/50 text-center align-middle rounded-sm",
                          heatCellColor(p, i)
                        )}
                        title={ids.length > 0 ? ids.join(", ") : `${p}×${i}=${p * i}`}
                      >
                        {ids.length > 0 && (
                          <div className="flex flex-col items-center">
                            <span className="text-xs font-bold">{ids.length}</span>
                            <span className="text-[8px] leading-tight">{ids.join(",")}</span>
                          </div>
                        )}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Edit Sheet */}
      <Sheet open={!!editing} onOpenChange={(open) => !open && setEditing(null)}>
        <SheetContent className="sm:max-w-lg overflow-y-auto">
          <SheetHeader>
            <SheetTitle>{isNew ? "Add" : "Edit"} Risk</SheetTitle>
            <SheetDescription>Define the risk details.</SheetDescription>
          </SheetHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>Description</Label>
              <Textarea value={draft.description} onChange={(e) => setDraft({ ...draft, description: e.target.value })} rows={3} />
            </div>
            <div className="space-y-2">
              <Label>Category</Label>
              <Select value={draft.category} onValueChange={(v) => setDraft({ ...draft, category: v as RiskCategory })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {CATEGORIES.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label>Probability</Label>
                <Select value={String(draft.probability)} onValueChange={(v) => setDraft({ ...draft, probability: Number(v) })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {P_I_VALUES.map((v) => <SelectItem key={v} value={String(v)}>{v}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Impact</Label>
                <Select value={String(draft.impact)} onValueChange={(v) => setDraft({ ...draft, impact: Number(v) })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {P_I_VALUES.map((v) => <SelectItem key={v} value={String(v)}>{v}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Score</Label>
                <div className={cn("h-9 flex items-center justify-center rounded-md border text-sm font-semibold", scoreColor(draft.probability * draft.impact))}>
                  {draft.probability * draft.impact}
                </div>
              </div>
            </div>
            <div className="space-y-2">
              <Label>Mitigation</Label>
              <Textarea value={draft.mitigation} onChange={(e) => setDraft({ ...draft, mitigation: e.target.value })} rows={2} />
            </div>
            <div className="space-y-2">
              <Label>Owner</Label>
              <Input value={draft.owner} onChange={(e) => setDraft({ ...draft, owner: e.target.value })} />
            </div>
            <div className="space-y-2">
              <Label>Status</Label>
              <Select value={draft.status} onValueChange={(v) => setDraft({ ...draft, status: v as RiskStatus })}>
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
            <AlertDialogTitle>Delete Risk</AlertDialogTitle>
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
