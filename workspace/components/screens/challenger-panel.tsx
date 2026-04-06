"use client";

import { useState, useEffect } from "react";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import type { ChallengerNarrative, StakeholderTailoring, ObjectionCounter } from "@/lib/data";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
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
  Accordion,
  AccordionItem,
  AccordionTrigger,
  AccordionContent,
} from "@/components/ui/accordion";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Download, Pencil, ArrowRight, MessageSquareWarning, Shield } from "lucide-react";

interface ChallengerPanelProps {
  onSave?: () => void;
  onPendingChange?: () => void;
}

const stepConfig: { key: keyof ChallengerNarrative["steps"]; label: string; color: string }[] = [
  { key: "warmer", label: "Warmer", color: "bg-blue-500" },
  { key: "reframe", label: "Reframe", color: "bg-purple-500" },
  { key: "rationalDrowning", label: "Rational Drowning", color: "bg-amber-500" },
  { key: "emotionalImpact", label: "Emotional Impact", color: "bg-red-500" },
  { key: "newWay", label: "New Way", color: "bg-green-500" },
];

export function ChallengerPanel({ onPendingChange }: ChallengerPanelProps) {
  const [narrative, setNarrative] = useState<ChallengerNarrative | null>(null);
  const [stakeholders, setStakeholders] = useState<StakeholderTailoring[]>([]);
  const [objections, setObjections] = useState<ObjectionCounter[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/challenger")
      .then((r) => (r.ok ? r.json() : { narrative: null, stakeholders: [], objections: [] }))
      .then((data) => {
        setNarrative(data.narrative);
        setStakeholders(data.stakeholders);
        setObjections(data.objections);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  // Reframe edit state
  const [editingReframe, setEditingReframe] = useState(false);
  const [reframeDraft, setReframeDraft] = useState({ currentBelief: "", shouldBelieve: "" });

  // Step edit state
  const [editingStep, setEditingStep] = useState<keyof ChallengerNarrative["steps"] | null>(null);
  const [stepDraft, setStepDraft] = useState("");

  // Stakeholder edit state
  const [editingStakeholder, setEditingStakeholder] = useState<number | null>(null);
  const [stakeholderDraft, setStakeholderDraft] = useState({
    stakeholder: "",
    primaryConcern: "",
    howToFrame: "",
    whatToAvoid: "",
  });

  // Objection edit state
  const [editingObjection, setEditingObjection] = useState<ObjectionCounter | null>(null);
  const [objectionDraft, setObjectionDraft] = useState({
    objection: "",
    counterArgument: "",
    supportingEvidence: "",
  });

  // --- Reframe handlers ---
  function openReframeEdit() {
    if (!narrative) return;
    setEditingReframe(true);
    setReframeDraft({ currentBelief: narrative.reframe.currentBelief, shouldBelieve: narrative.reframe.shouldBelieve });
  }

  async function handleReframeSave() {
    if (!narrative || !reframeDraft.currentBelief.trim() || !reframeDraft.shouldBelieve.trim()) return;
    const updated: ChallengerNarrative = {
      ...narrative,
      reframe: { currentBelief: reframeDraft.currentBelief.trim(), shouldBelieve: reframeDraft.shouldBelieve.trim() },
    };
    try {
      const res = await fetch("/api/challenger/narrative", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updated),
      });
      if (!res.ok) throw new Error("Failed to update");
      const { updated: saved } = await res.json();
      setNarrative(saved);
      onPendingChange?.();
      toast.success("Reframe updated");
      setEditingReframe(false);
    } catch {
      toast.error("Failed to save reframe");
    }
  }

  // --- Step handlers ---
  function openStepEdit(key: keyof ChallengerNarrative["steps"]) {
    if (!narrative) return;
    setEditingStep(key);
    setStepDraft(narrative.steps[key]);
  }

  async function handleStepSave() {
    if (!narrative || !editingStep || !stepDraft.trim()) return;
    const updated: ChallengerNarrative = {
      ...narrative,
      steps: { ...narrative.steps, [editingStep]: stepDraft.trim() },
    };
    try {
      const res = await fetch("/api/challenger/narrative", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updated),
      });
      if (!res.ok) throw new Error("Failed to update");
      const { updated: saved } = await res.json();
      setNarrative(saved);
      onPendingChange?.();
      toast.success("Narrative step updated");
      setEditingStep(null);
    } catch {
      toast.error("Failed to save narrative step");
    }
  }

  // --- Stakeholder handlers ---
  function openStakeholderEdit(index: number) {
    setEditingStakeholder(index);
    const s = stakeholders[index];
    setStakeholderDraft({
      stakeholder: s.stakeholder,
      primaryConcern: s.primaryConcern,
      howToFrame: s.howToFrame,
      whatToAvoid: s.whatToAvoid,
    });
  }

  async function handleStakeholderSave() {
    if (editingStakeholder === null || !stakeholderDraft.stakeholder.trim()) return;
    const original = stakeholders[editingStakeholder];
    const updated: StakeholderTailoring = {
      stakeholder: stakeholderDraft.stakeholder.trim(),
      primaryConcern: stakeholderDraft.primaryConcern.trim(),
      howToFrame: stakeholderDraft.howToFrame.trim(),
      whatToAvoid: stakeholderDraft.whatToAvoid.trim(),
    };
    try {
      const res = await fetch(
        `/api/challenger/stakeholders/${encodeURIComponent(original.stakeholder)}`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(updated),
        }
      );
      if (!res.ok) throw new Error("Failed to update");
      const { updated: saved } = await res.json();
      setStakeholders((prev) =>
        prev.map((s, i) => (i === editingStakeholder ? saved : s))
      );
      onPendingChange?.();
      toast.success("Stakeholder tailoring saved");
      setEditingStakeholder(null);
    } catch {
      toast.error("Failed to save stakeholder tailoring");
    }
  }

  // --- Objection handlers ---
  function openObjectionEdit(obj: ObjectionCounter) {
    setEditingObjection(obj);
    setObjectionDraft({
      objection: obj.objection,
      counterArgument: obj.counterArgument,
      supportingEvidence: obj.supportingEvidence,
    });
  }

  async function handleObjectionSave() {
    if (!editingObjection || !objectionDraft.objection.trim()) return;
    const updated: ObjectionCounter = {
      ...editingObjection,
      objection: objectionDraft.objection.trim(),
      counterArgument: objectionDraft.counterArgument.trim(),
      supportingEvidence: objectionDraft.supportingEvidence.trim(),
    };
    try {
      const res = await fetch(`/api/challenger/objections/${editingObjection.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updated),
      });
      if (!res.ok) throw new Error("Failed to update");
      const { updated: saved } = await res.json();
      setObjections((prev) =>
        prev.map((o) => (o.id === editingObjection.id ? saved : o))
      );
      onPendingChange?.();
      toast.success("Objection counter saved");
      setEditingObjection(null);
    } catch {
      toast.error("Failed to save objection counter");
    }
  }

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="p-4 border-b border-border bg-white">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold text-foreground">Challenger Narrative</h2>
            <p className="text-sm text-muted-foreground mt-1">
              Challenger Sale methodology — reframe, teach, and tailor
            </p>
          </div>
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <span tabIndex={0}>
                  <Button variant="outline" disabled className="gap-2">
                    <Download className="w-4 h-4" />
                    Export
                  </Button>
                </span>
              </TooltipTrigger>
              <TooltipContent>
                <p>Coming soon</p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-auto p-4">
        {loading && (
          <div className="flex-1 flex items-center justify-center text-sm text-muted-foreground h-32">
            Loading challenger narrative...
          </div>
        )}
        {!loading && !narrative && (
          <div className="flex-1 flex items-center justify-center text-sm text-muted-foreground h-32">
            No challenger narrative found. Run psa-strategize in Claude Code to generate.
          </div>
        )}
        {!loading && narrative && <div className="space-y-6 max-w-4xl">

          {/* 1. Reframe Card */}
          <div>
            <h3 className="text-sm font-semibold text-foreground mb-3 flex items-center gap-2">
              <MessageSquareWarning className="w-4 h-4 text-purple-600" />
              The Reframe
            </h3>
            <Card className="group border-l-4 border-l-purple-400 hover:shadow-md transition-shadow">
              <CardContent className="py-4">
                <div className="flex items-start justify-between mb-3">
                  <Badge variant="outline" className="text-xs text-purple-700 bg-purple-50 border-purple-200">
                    Belief Shift
                  </Badge>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="h-7 w-7 text-muted-foreground hover:text-purple-600 opacity-0 group-hover:opacity-100 transition-opacity"
                    onClick={openReframeEdit}
                  >
                    <Pencil className="w-3.5 h-3.5" />
                  </Button>
                </div>
                <div className="flex items-stretch gap-3">
                  {/* Current Belief */}
                  <div className="flex-1 rounded-md border border-red-200 bg-red-50/50 p-3">
                    <p className="text-[10px] font-medium text-red-600 uppercase tracking-wide mb-1">Client believes...</p>
                    <p className="text-sm text-foreground leading-relaxed">&ldquo;{narrative.reframe.currentBelief}&rdquo;</p>
                  </div>
                  {/* Arrow */}
                  <div className="flex items-center shrink-0">
                    <div className="w-10 h-10 rounded-full bg-purple-100 flex items-center justify-center">
                      <ArrowRight className="w-5 h-5 text-purple-600" />
                    </div>
                  </div>
                  {/* Should Believe */}
                  <div className="flex-1 rounded-md border border-green-200 bg-green-50/50 p-3">
                    <p className="text-[10px] font-medium text-green-600 uppercase tracking-wide mb-1">Should believe...</p>
                    <p className="text-sm text-foreground leading-relaxed">&ldquo;{narrative.reframe.shouldBelieve}&rdquo;</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* 2. 5-Step Narrative */}
          <div>
            <h3 className="text-sm font-semibold text-foreground mb-3">5-Step Narrative</h3>
            <div className="relative space-y-0">
              {stepConfig.map((step, i) => (
                <div key={step.key} className="relative flex gap-4 group">
                  {/* Timeline line */}
                  {i < stepConfig.length - 1 && (
                    <div className="absolute left-[15px] top-[32px] bottom-0 w-0.5 bg-border" />
                  )}
                  {/* Number circle */}
                  <div className={cn("w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold shrink-0 z-10", step.color)}>
                    {i + 1}
                  </div>
                  {/* Content card */}
                  <Card className="flex-1 mb-3 hover:shadow-sm transition-shadow">
                    <CardContent className="py-3">
                      <div className="flex items-start justify-between mb-1">
                        <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">{step.label}</p>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          className="h-6 w-6 text-muted-foreground hover:text-[#2563EB] opacity-0 group-hover:opacity-100 transition-opacity"
                          onClick={() => openStepEdit(step.key)}
                        >
                          <Pencil className="w-3 h-3" />
                        </Button>
                      </div>
                      <p className="text-sm text-foreground leading-relaxed">{narrative.steps[step.key]}</p>
                    </CardContent>
                  </Card>
                </div>
              ))}
            </div>
          </div>

          {/* 3. Stakeholder Tailoring Matrix */}
          <div>
            <h3 className="text-sm font-semibold text-foreground mb-3">Stakeholder Tailoring</h3>
            <div className="border rounded-md overflow-hidden">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-muted/50 border-b">
                    <th className="text-left p-3 font-medium text-muted-foreground w-36">Stakeholder</th>
                    <th className="text-left p-3 font-medium text-muted-foreground">Primary Concern</th>
                    <th className="text-left p-3 font-medium text-muted-foreground">How to Frame</th>
                    <th className="text-left p-3 font-medium text-muted-foreground">What to Avoid</th>
                    <th className="w-10" />
                  </tr>
                </thead>
                <tbody>
                  {stakeholders.map((s, i) => (
                    <tr key={i} className="group/row border-b last:border-b-0 hover:bg-muted/30 transition-colors">
                      <td className="p-3 font-medium text-foreground">{s.stakeholder}</td>
                      <td className="p-3 text-muted-foreground text-xs">{s.primaryConcern}</td>
                      <td className="p-3 text-muted-foreground text-xs">{s.howToFrame}</td>
                      <td className="p-3 text-red-600/80 text-xs">{s.whatToAvoid}</td>
                      <td className="p-3">
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          className="h-7 w-7 text-muted-foreground hover:text-[#2563EB] opacity-0 group-hover/row:opacity-100 transition-opacity"
                          onClick={() => openStakeholderEdit(i)}
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* 4. Objection Counters */}
          <div>
            <h3 className="text-sm font-semibold text-foreground mb-3 flex items-center gap-2">
              <Shield className="w-4 h-4 text-[#2563EB]" />
              Objection Counters
            </h3>
            <Accordion type="multiple" className="border rounded-md">
              {objections.map((obj) => (
                <AccordionItem key={obj.id} value={obj.id}>
                  <AccordionTrigger className="px-4 hover:no-underline">
                    <div className="flex items-center gap-2 text-left">
                      <Badge variant="outline" className="text-[10px] font-mono shrink-0">{obj.id}</Badge>
                      <span className="text-sm font-medium">&ldquo;{obj.objection}&rdquo;</span>
                    </div>
                  </AccordionTrigger>
                  <AccordionContent className="px-4">
                    <div className="space-y-3">
                      <div>
                        <p className="text-[10px] font-medium text-muted-foreground uppercase tracking-wide mb-1">Counter-Argument</p>
                        <p className="text-sm text-foreground">{obj.counterArgument}</p>
                      </div>
                      <div>
                        <p className="text-[10px] font-medium text-muted-foreground uppercase tracking-wide mb-1">Supporting Evidence</p>
                        <p className="text-sm text-muted-foreground italic">{obj.supportingEvidence}</p>
                      </div>
                      <div className="flex justify-end">
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          className="h-7 text-xs gap-1"
                          onClick={() => openObjectionEdit(obj)}
                        >
                          <Pencil className="w-3 h-3" />
                          Edit
                        </Button>
                      </div>
                    </div>
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </div>

        </div>}
      </div>

      {/* Footer */}
      <div className="p-4 border-t border-border bg-white">
        <p className="text-xs text-muted-foreground">
          5-step narrative • {stakeholders.length} stakeholders tailored • {objections.length} objection counters
        </p>
      </div>

      {/* Reframe Edit Sheet */}
      <Sheet open={editingReframe} onOpenChange={(open) => !open && setEditingReframe(false)}>
        <SheetContent className="sm:max-w-lg overflow-y-auto">
          <SheetHeader>
            <SheetTitle>Edit Reframe</SheetTitle>
            <SheetDescription>The core belief shift for the Challenger narrative</SheetDescription>
          </SheetHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="rf-current">Client currently believes...</Label>
              <Textarea id="rf-current" rows={3} value={reframeDraft.currentBelief} onChange={(e) => setReframeDraft((d) => ({ ...d, currentBelief: e.target.value }))} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="rf-should">Client should believe...</Label>
              <Textarea id="rf-should" rows={3} value={reframeDraft.shouldBelieve} onChange={(e) => setReframeDraft((d) => ({ ...d, shouldBelieve: e.target.value }))} />
            </div>
          </div>
          <SheetFooter>
            <Button type="button" variant="outline" onClick={() => setEditingReframe(false)}>Cancel</Button>
            <Button type="button" className="bg-[#2563EB] hover:bg-[#1D4ED8] text-white" onClick={handleReframeSave} disabled={!reframeDraft.currentBelief.trim() || !reframeDraft.shouldBelieve.trim()}>Save Changes</Button>
          </SheetFooter>
        </SheetContent>
      </Sheet>

      {/* Step Edit Sheet */}
      <Sheet open={!!editingStep} onOpenChange={(open) => !open && setEditingStep(null)}>
        <SheetContent className="sm:max-w-lg overflow-y-auto">
          <SheetHeader>
            <SheetTitle>Edit Narrative Step</SheetTitle>
            <SheetDescription>
              {editingStep && stepConfig.find((s) => s.key === editingStep)?.label}
            </SheetDescription>
          </SheetHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="step-content">Content</Label>
              <Textarea id="step-content" rows={5} value={stepDraft} onChange={(e) => setStepDraft(e.target.value)} placeholder="Narrative step content..." />
            </div>
          </div>
          <SheetFooter>
            <Button type="button" variant="outline" onClick={() => setEditingStep(null)}>Cancel</Button>
            <Button type="button" className="bg-[#2563EB] hover:bg-[#1D4ED8] text-white" onClick={handleStepSave} disabled={!stepDraft.trim()}>Save Changes</Button>
          </SheetFooter>
        </SheetContent>
      </Sheet>

      {/* Stakeholder Edit Sheet */}
      <Sheet open={editingStakeholder !== null} onOpenChange={(open) => !open && setEditingStakeholder(null)}>
        <SheetContent className="sm:max-w-lg overflow-y-auto">
          <SheetHeader>
            <SheetTitle>Edit Stakeholder Tailoring</SheetTitle>
            <SheetDescription>
              {editingStakeholder !== null && stakeholders[editingStakeholder]?.stakeholder}
            </SheetDescription>
          </SheetHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="sh-name">Stakeholder</Label>
              <Input id="sh-name" value={stakeholderDraft.stakeholder} onChange={(e) => setStakeholderDraft((d) => ({ ...d, stakeholder: e.target.value }))} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="sh-concern">Primary Concern</Label>
              <Textarea id="sh-concern" rows={2} value={stakeholderDraft.primaryConcern} onChange={(e) => setStakeholderDraft((d) => ({ ...d, primaryConcern: e.target.value }))} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="sh-frame">How to Frame</Label>
              <Textarea id="sh-frame" rows={2} value={stakeholderDraft.howToFrame} onChange={(e) => setStakeholderDraft((d) => ({ ...d, howToFrame: e.target.value }))} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="sh-avoid">What to Avoid</Label>
              <Textarea id="sh-avoid" rows={2} value={stakeholderDraft.whatToAvoid} onChange={(e) => setStakeholderDraft((d) => ({ ...d, whatToAvoid: e.target.value }))} />
            </div>
          </div>
          <SheetFooter>
            <Button type="button" variant="outline" onClick={() => setEditingStakeholder(null)}>Cancel</Button>
            <Button type="button" className="bg-[#2563EB] hover:bg-[#1D4ED8] text-white" onClick={handleStakeholderSave} disabled={!stakeholderDraft.stakeholder.trim()}>Save Changes</Button>
          </SheetFooter>
        </SheetContent>
      </Sheet>

      {/* Objection Edit Sheet */}
      <Sheet open={!!editingObjection} onOpenChange={(open) => !open && setEditingObjection(null)}>
        <SheetContent className="sm:max-w-lg overflow-y-auto">
          <SheetHeader>
            <SheetTitle>Edit Objection Counter</SheetTitle>
            <SheetDescription>{editingObjection?.id}</SheetDescription>
          </SheetHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="obj-objection">Objection</Label>
              <Textarea id="obj-objection" rows={2} value={objectionDraft.objection} onChange={(e) => setObjectionDraft((d) => ({ ...d, objection: e.target.value }))} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="obj-counter">Counter-Argument</Label>
              <Textarea id="obj-counter" rows={3} value={objectionDraft.counterArgument} onChange={(e) => setObjectionDraft((d) => ({ ...d, counterArgument: e.target.value }))} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="obj-evidence">Supporting Evidence</Label>
              <Textarea id="obj-evidence" rows={2} value={objectionDraft.supportingEvidence} onChange={(e) => setObjectionDraft((d) => ({ ...d, supportingEvidence: e.target.value }))} />
            </div>
          </div>
          <SheetFooter>
            <Button type="button" variant="outline" onClick={() => setEditingObjection(null)}>Cancel</Button>
            <Button type="button" className="bg-[#2563EB] hover:bg-[#1D4ED8] text-white" onClick={handleObjectionSave} disabled={!objectionDraft.objection.trim()}>Save Changes</Button>
          </SheetFooter>
        </SheetContent>
      </Sheet>
    </div>
  );
}
