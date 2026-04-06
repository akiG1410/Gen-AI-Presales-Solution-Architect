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
import { Pencil, Clock, Users, DollarSign, BarChart3 } from "lucide-react";
import type { ExecutiveSummary, DeliveryApproach, GovernanceModel } from "@/lib/data";

interface SectionNarrativeProps {
  sectionNumber: 1 | 4 | 13;
  data: ExecutiveSummary | DeliveryApproach | GovernanceModel;
  onRefetch: () => void;
  onPendingChange?: () => void;
}

const SECTION_TITLES: Record<number, string> = {
  1: "Executive Summary",
  4: "Delivery Approach",
  13: "Governance Model",
};

const METRIC_ICONS = [
  { key: "duration" as const, label: "Duration", icon: Clock },
  { key: "totalEffort" as const, label: "Total Effort", icon: BarChart3 },
  { key: "costRange" as const, label: "Cost Range", icon: DollarSign },
  { key: "teamSize" as const, label: "Team Size", icon: Users },
];

export function SectionNarrative({ sectionNumber, data, onRefetch, onPendingChange }: SectionNarrativeProps) {
  const [editOpen, setEditOpen] = useState(false);
  const [draft, setDraft] = useState({ narrative: "", duration: "", totalEffort: "", costRange: "", teamSize: "" });
  const [saving, setSaving] = useState(false);

  const isExecSummary = sectionNumber === 1;
  const execData = isExecSummary ? (data as ExecutiveSummary) : null;

  function openEdit() {
    setDraft({
      narrative: data.narrative,
      duration: execData?.keyMetrics.duration ?? "",
      totalEffort: execData?.keyMetrics.totalEffort ?? "",
      costRange: execData?.keyMetrics.costRange ?? "",
      teamSize: execData?.keyMetrics.teamSize ?? "",
    });
    setEditOpen(true);
  }

  async function handleSave() {
    setSaving(true);
    try {
      const body: Record<string, unknown> = { narrative: draft.narrative };
      if (isExecSummary) {
        body.keyMetrics = {
          duration: draft.duration,
          totalEffort: draft.totalEffort,
          costRange: draft.costRange,
          teamSize: draft.teamSize,
        };
      }
      const res = await fetch(`/api/solution-plan/sections/${sectionNumber}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      if (!res.ok) throw new Error("Failed to save");
      setEditOpen(false);
      toast.success(`${SECTION_TITLES[sectionNumber]} updated`);
      onRefetch();
      onPendingChange?.();
    } catch {
      toast.error("Failed to save section");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-4">
      {/* Narrative display */}
      <div className="relative group">
        <div className="whitespace-pre-wrap text-sm text-foreground leading-relaxed pr-8">
          {data.narrative}
        </div>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="absolute top-0 right-0 opacity-0 group-hover:opacity-100 transition-opacity h-7 w-7"
          data-testid={`sp-edit-narrative-${sectionNumber}`}
          onClick={openEdit}
        >
          <Pencil className="w-3.5 h-3.5" />
        </Button>
      </div>

      {/* Key Metrics for Section 1 */}
      {isExecSummary && execData && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3" data-testid="sp-key-metrics">
          {METRIC_ICONS.map(({ key, label, icon: Icon }) => (
            <div key={key} className="flex items-center gap-2 p-3 rounded-lg border bg-white">
              <Icon className="w-4 h-4 text-muted-foreground flex-shrink-0" />
              <div>
                <p className="text-[10px] text-muted-foreground uppercase tracking-wider">{label}</p>
                <p className="text-sm font-medium">{execData.keyMetrics[key]}</p>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Key Success Factors & Critical Dependencies for Section 1 */}
      {isExecSummary && execData?.keySuccessFactors && (
        <div className="mt-3">
          <p className="text-[10px] text-muted-foreground uppercase tracking-wider mb-1">Key Success Factors</p>
          <p className="text-sm text-foreground leading-relaxed">{execData.keySuccessFactors}</p>
        </div>
      )}
      {isExecSummary && execData?.criticalDependencies && (
        <div className="mt-3">
          <p className="text-[10px] text-muted-foreground uppercase tracking-wider mb-1">Critical Dependencies</p>
          <p className="text-sm text-foreground leading-relaxed">{execData.criticalDependencies}</p>
        </div>
      )}

      {/* Edit Sheet */}
      <Sheet open={editOpen} onOpenChange={(open) => !open && setEditOpen(false)}>
        <SheetContent className="sm:max-w-lg overflow-y-auto">
          <SheetHeader>
            <SheetTitle>Edit {SECTION_TITLES[sectionNumber]}</SheetTitle>
            <SheetDescription>Update the section narrative{isExecSummary ? " and key metrics" : ""}.</SheetDescription>
          </SheetHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>Narrative</Label>
              <Textarea
                value={draft.narrative}
                onChange={(e) => setDraft({ ...draft, narrative: e.target.value })}
                rows={12}
                className="font-mono text-sm"
              />
            </div>
            {isExecSummary && (
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-2">
                  <Label>Duration</Label>
                  <Input value={draft.duration} onChange={(e) => setDraft({ ...draft, duration: e.target.value })} />
                </div>
                <div className="space-y-2">
                  <Label>Total Effort</Label>
                  <Input value={draft.totalEffort} onChange={(e) => setDraft({ ...draft, totalEffort: e.target.value })} />
                </div>
                <div className="space-y-2">
                  <Label>Cost Range</Label>
                  <Input value={draft.costRange} onChange={(e) => setDraft({ ...draft, costRange: e.target.value })} />
                </div>
                <div className="space-y-2">
                  <Label>Team Size</Label>
                  <Input value={draft.teamSize} onChange={(e) => setDraft({ ...draft, teamSize: e.target.value })} />
                </div>
              </div>
            )}
          </div>
          <SheetFooter>
            <Button type="button" variant="outline" onClick={() => setEditOpen(false)}>Cancel</Button>
            <Button type="button" onClick={handleSave} disabled={saving}>
              {saving ? "Saving…" : "Save"}
            </Button>
          </SheetFooter>
        </SheetContent>
      </Sheet>
    </div>
  );
}
