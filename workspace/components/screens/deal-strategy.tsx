"use client";

import { useState, useEffect } from "react";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import type { StrategySection, DealRisk, RiskLevel, RefinedWinTheme, WinThemeMaturity } from "@/lib/data";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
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
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Download, Pencil, Link2, Trophy, Check, X } from "lucide-react";

interface DealStrategyProps {
  onSave?: () => void;
  onPendingChange?: () => void;
}

function RiskLevelBadge({ level }: { level: RiskLevel }) {
  const styles: Record<RiskLevel, string> = {
    Critical: "bg-red-900 text-white border-red-900",
    High: "bg-red-100 text-red-700 border-red-200",
    Medium: "bg-amber-100 text-amber-700 border-amber-200",
    Low: "bg-green-100 text-green-700 border-green-200",
  };
  return (
    <Badge variant="outline" className={cn("text-xs font-semibold", styles[level])}>
      {level}
    </Badge>
  );
}

function MaturityBadge({ level }: { level: WinThemeMaturity }) {
  const config: Record<WinThemeMaturity, { label: string; className: string }> = {
    1: { label: "L1 — Identified", className: "bg-gray-100 text-gray-600 border-gray-200" },
    2: { label: "L2 — Developing", className: "bg-amber-100 text-amber-700 border-amber-200" },
    3: { label: "L3 — Validated", className: "bg-blue-100 text-blue-700 border-blue-200" },
    4: { label: "L4 — Battle-Ready", className: "bg-green-100 text-green-700 border-green-200" },
  };
  const c = config[level];
  return (
    <Badge variant="outline" className={cn("text-xs font-semibold", c.className)}>
      {c.label}
    </Badge>
  );
}

function calcRiskLevel(score: number): RiskLevel {
  if (score >= 16) return "Critical";
  if (score >= 10) return "High";
  if (score >= 5) return "Medium";
  return "Low";
}

export function DealStrategy({ onPendingChange }: DealStrategyProps) {
  const [sections, setSections] = useState<StrategySection[]>([]);
  const [risks, setRisks] = useState<DealRisk[]>([]);
  const [themes, setThemes] = useState<RefinedWinTheme[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      fetch("/api/deal-strategy").then((r) => (r.ok ? r.json() : [])),
      fetch("/api/deal-risks").then((r) => (r.ok ? r.json() : [])),
      fetch("/api/win-themes-refined").then((r) => (r.ok ? r.json() : [])),
    ])
      .then(([sData, rData, tData]) => {
        setSections(sData);
        setRisks(rData);
        setThemes(tData);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  // Section edit state
  const [editingSection, setEditingSection] = useState<StrategySection | null>(null);
  const [sectionDraft, setSectionDraft] = useState({ title: "", content: "" });

  // Risk edit state
  const [editingRisk, setEditingRisk] = useState<DealRisk | null>(null);
  const [riskDraft, setRiskDraft] = useState({
    risk: "",
    probability: 3,
    impact: 3,
    responseStrategy: "",
    owner: "",
  });

  // Win theme edit state
  const [editingTheme, setEditingTheme] = useState<RefinedWinTheme | null>(null);
  const [themeDraft, setThemeDraft] = useState({
    title: "",
    executiveSoundBite: "",
    resonate: { statedNeed: "", unstatedNeed: "", businessImpact: "" },
    differentiate: { uniqueCapability: "", onlyWeTest: true, competitiveContrast: "" },
    substantiate: { proofPoints: [""], quantifiedImpact: "" },
  });

  function openSectionEdit(section: StrategySection) {
    setEditingSection(section);
    setSectionDraft({ title: section.title, content: section.content });
  }

  async function handleSectionSave() {
    if (!editingSection || !sectionDraft.title.trim()) return;
    const updated = {
      ...editingSection,
      title: sectionDraft.title.trim(),
      content: sectionDraft.content.trim(),
      modifiedBy: "SA" as const,
    };
    try {
      const res = await fetch(`/api/deal-strategy/${editingSection.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updated),
      });
      if (!res.ok) throw new Error("Failed to update");
      const { updated: saved } = await res.json();
      setSections((prev) =>
        prev.map((s) => (s.id === editingSection.id ? saved : s))
      );
      onPendingChange?.();
      toast.success("Strategy section saved");
      setEditingSection(null);
    } catch {
      toast.error("Failed to save strategy section");
    }
  }

  function openRiskEdit(row: DealRisk) {
    setEditingRisk(row);
    setRiskDraft({
      risk: row.risk,
      probability: row.probability,
      impact: row.impact,
      responseStrategy: row.responseStrategy,
      owner: row.owner,
    });
  }

  async function handleRiskSave() {
    if (!editingRisk || !riskDraft.risk.trim()) return;
    const score = riskDraft.probability * riskDraft.impact;
    const level = calcRiskLevel(score);
    const updated: DealRisk = {
      ...editingRisk,
      risk: riskDraft.risk.trim(),
      probability: riskDraft.probability,
      impact: riskDraft.impact,
      score,
      level,
      responseStrategy: riskDraft.responseStrategy.trim(),
      owner: riskDraft.owner.trim(),
      modifiedBy: "SA" as const,
    };
    try {
      const res = await fetch(`/api/deal-risks/${editingRisk.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updated),
      });
      if (!res.ok) throw new Error("Failed to update");
      const { updated: saved } = await res.json();
      setRisks((prev) =>
        prev.map((r) => (r.id === editingRisk.id ? saved : r))
      );
      onPendingChange?.();
      toast.success("Risk updated");
      setEditingRisk(null);
    } catch {
      toast.error("Failed to save risk");
    }
  }

  function openThemeEdit(theme: RefinedWinTheme) {
    setEditingTheme(theme);
    setThemeDraft({
      title: theme.title,
      executiveSoundBite: theme.executiveSoundBite,
      resonate: { ...theme.resonate },
      differentiate: { ...theme.differentiate },
      substantiate: { proofPoints: [...theme.substantiate.proofPoints], quantifiedImpact: theme.substantiate.quantifiedImpact },
    });
  }

  async function handleThemeSave() {
    if (!editingTheme || !themeDraft.title.trim()) return;
    const updated: RefinedWinTheme = {
      ...editingTheme,
      title: themeDraft.title.trim(),
      executiveSoundBite: themeDraft.executiveSoundBite.trim(),
      resonate: themeDraft.resonate,
      differentiate: themeDraft.differentiate,
      substantiate: {
        proofPoints: themeDraft.substantiate.proofPoints.filter((p) => p.trim()),
        quantifiedImpact: themeDraft.substantiate.quantifiedImpact.trim(),
      },
      modifiedBy: "SA" as const,
    };
    try {
      const res = await fetch(`/api/win-themes-refined/${editingTheme.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updated),
      });
      if (!res.ok) throw new Error("Failed to update");
      const { updated: saved } = await res.json();
      setThemes((prev) =>
        prev.map((t) => (t.id === editingTheme.id ? saved : t))
      );
      onPendingChange?.();
      toast.success("Win theme saved");
      setEditingTheme(null);
    } catch {
      toast.error("Failed to save win theme");
    }
  }

  const totalSections = sections.length;
  const saModifiedCount = sections.filter((s) => s.modifiedBy === "SA").length;
  const highRiskCount = risks.filter((r) => r.level === "Critical" || r.level === "High").length;

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="p-4 border-b border-border bg-white">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold text-foreground">Deal Strategy</h2>
            <p className="text-sm text-muted-foreground mt-1">
              Comprehensive strategy for winning this deal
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
            Loading deal strategy...
          </div>
        )}
        {!loading && sections.length === 0 && (
          <div className="flex-1 flex items-center justify-center text-sm text-muted-foreground h-32">
            No deal strategy data. Run psa-strategize in Claude Code to generate.
          </div>
        )}
        {!loading && sections.length > 0 && <div className="space-y-4 max-w-5xl">
          {/* Strategy Sections */}
          {sections.map((section) => (
            <Card key={section.id} className="group hover:shadow-md transition-shadow hover:border-[#2563EB]/30">
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-[#2563EB]/10 text-[#2563EB] flex items-center justify-center text-sm font-semibold shrink-0">
                      {section.sectionNumber}
                    </div>
                    <h3 className="text-base font-semibold text-foreground">{section.title}</h3>
                    {section.modifiedBy === "SA" && (
                      <Badge className="bg-[#2563EB] hover:bg-[#2563EB] text-white text-xs">
                        SA-modified
                      </Badge>
                    )}
                  </div>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="h-7 w-7 text-muted-foreground hover:text-[#2563EB] opacity-0 group-hover:opacity-100 transition-opacity"
                    onClick={() => openSectionEdit(section)}
                  >
                    <Pencil className="w-3.5 h-3.5" />
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                {section.sectionNumber === 6 ? (
                  /* Enriched Risk Table with P×I scoring */
                  <div className="border rounded-md overflow-hidden overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="bg-muted/50 border-b">
                          <th className="text-left p-3 font-medium text-muted-foreground">Risk</th>
                          <th className="text-center p-3 font-medium text-muted-foreground w-12">P</th>
                          <th className="text-center p-3 font-medium text-muted-foreground w-12">I</th>
                          <th className="text-center p-3 font-medium text-muted-foreground w-16">Score</th>
                          <th className="text-left p-3 font-medium text-muted-foreground w-24">Level</th>
                          <th className="text-left p-3 font-medium text-muted-foreground">Response Strategy</th>
                          <th className="text-left p-3 font-medium text-muted-foreground w-36">Owner</th>
                          <th className="w-10" />
                        </tr>
                      </thead>
                      <tbody>
                        {risks.map((row) => (
                          <tr key={row.id} className="group/row border-b last:border-b-0 hover:bg-muted/30 transition-colors">
                            <td className="p-3 text-foreground font-medium">{row.risk}</td>
                            <td className="p-3 text-center text-muted-foreground">{row.probability}</td>
                            <td className="p-3 text-center text-muted-foreground">{row.impact}</td>
                            <td className="p-3 text-center font-semibold">{row.score}</td>
                            <td className="p-3"><RiskLevelBadge level={row.level} /></td>
                            <td className="p-3 text-muted-foreground text-xs">{row.responseStrategy}</td>
                            <td className="p-3 text-muted-foreground text-xs">{row.owner}</td>
                            <td className="p-3">
                              <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                className="h-7 w-7 text-muted-foreground hover:text-[#2563EB] opacity-0 group-hover/row:opacity-100 transition-opacity"
                                onClick={() => openRiskEdit(row)}
                              >
                                <Pencil className="w-3.5 h-3.5" />
                              </Button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <p className="text-sm text-foreground leading-relaxed whitespace-pre-line">
                    {section.content}
                  </p>
                )}
              </CardContent>
            </Card>
          ))}

          {/* Refined Win Themes */}
          <div className="pt-4">
            <div className="flex items-center gap-2 mb-3">
              <Trophy className="w-5 h-5 text-[#2563EB]" />
              <h3 className="text-base font-semibold text-foreground">Win Themes</h3>
              <Badge variant="outline" className="text-xs text-muted-foreground">
                Resonate / Differentiate / Substantiate
              </Badge>
            </div>
            <div className="space-y-4">
              {themes.map((theme) => (
                <Card key={theme.id} className="group border-l-4 border-l-[#2563EB]/40 hover:shadow-md transition-shadow">
                  <CardContent className="py-4">
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h4 className="text-sm font-semibold text-foreground">{theme.title}</h4>
                        <MaturityBadge level={theme.maturityLevel} />
                        {theme.differentiate.onlyWeTest ? (
                          <Badge variant="outline" className="text-xs bg-green-50 text-green-700 border-green-200 gap-1">
                            <Check className="w-3 h-3" /> Only We
                          </Badge>
                        ) : (
                          <Badge variant="outline" className="text-xs bg-red-50 text-red-600 border-red-200 gap-1">
                            <X className="w-3 h-3" /> Only We
                          </Badge>
                        )}
                        {theme.modifiedBy === "SA" && (
                          <Badge className="bg-[#2563EB] hover:bg-[#2563EB] text-white text-xs">SA-modified</Badge>
                        )}
                      </div>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="h-7 w-7 text-muted-foreground hover:text-[#2563EB] opacity-0 group-hover:opacity-100 transition-opacity shrink-0"
                        onClick={() => openThemeEdit(theme)}
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </Button>
                    </div>

                    {/* Executive Sound Bite */}
                    <p className="text-sm italic text-[#2563EB] mb-3">
                      &ldquo;{theme.executiveSoundBite}&rdquo;
                    </p>

                    {/* R/D/S Sections */}
                    <div className="grid grid-cols-3 gap-3">
                      {/* Resonate */}
                      <div className="rounded-md border bg-green-50/50 p-3 space-y-1.5">
                        <p className="text-xs font-semibold text-green-700 uppercase tracking-wide">Resonate</p>
                        <div>
                          <p className="text-[10px] font-medium text-muted-foreground uppercase">Stated Need</p>
                          <p className="text-xs text-foreground">{theme.resonate.statedNeed}</p>
                        </div>
                        <div>
                          <p className="text-[10px] font-medium text-muted-foreground uppercase">Unstated Need</p>
                          <p className="text-xs text-foreground">{theme.resonate.unstatedNeed}</p>
                        </div>
                        <div>
                          <p className="text-[10px] font-medium text-muted-foreground uppercase">Business Impact</p>
                          <p className="text-xs text-foreground">{theme.resonate.businessImpact}</p>
                        </div>
                      </div>
                      {/* Differentiate */}
                      <div className="rounded-md border bg-blue-50/50 p-3 space-y-1.5">
                        <p className="text-xs font-semibold text-blue-700 uppercase tracking-wide">Differentiate</p>
                        <div>
                          <p className="text-[10px] font-medium text-muted-foreground uppercase">Unique Capability</p>
                          <p className="text-xs text-foreground">{theme.differentiate.uniqueCapability}</p>
                        </div>
                        <div>
                          <p className="text-[10px] font-medium text-muted-foreground uppercase">Competitive Contrast</p>
                          <p className="text-xs text-foreground">{theme.differentiate.competitiveContrast}</p>
                        </div>
                      </div>
                      {/* Substantiate */}
                      <div className="rounded-md border bg-amber-50/50 p-3 space-y-1.5">
                        <p className="text-xs font-semibold text-amber-700 uppercase tracking-wide">Substantiate</p>
                        <div>
                          <p className="text-[10px] font-medium text-muted-foreground uppercase">Proof Points</p>
                          <ul className="text-xs text-foreground list-disc list-inside">
                            {theme.substantiate.proofPoints.map((pp, i) => (
                              <li key={i}>{pp}</li>
                            ))}
                          </ul>
                        </div>
                        <div>
                          <p className="text-[10px] font-medium text-muted-foreground uppercase">Quantified Impact</p>
                          <p className="text-xs text-foreground font-medium">{theme.substantiate.quantifiedImpact}</p>
                        </div>
                      </div>
                    </div>

                    {/* Linked Requirements */}
                    {theme.linkedRequirements.length > 0 && (
                      <div className="flex flex-wrap items-center gap-1 mt-3">
                        <Link2 className="w-3.5 h-3.5 text-muted-foreground" />
                        {theme.linkedRequirements.map((reqId) => (
                          <Badge key={reqId} variant="outline" className="text-xs font-mono">
                            {reqId}
                          </Badge>
                        ))}
                      </div>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </div>}
      </div>

      {/* Footer */}
      <div className="p-4 border-t border-border bg-white">
        <p className="text-xs text-muted-foreground">
          {totalSections} strategy sections • {risks.length} risks ({highRiskCount} high/critical) • {themes.length} win themes
          {saModifiedCount > 0 && ` • ${saModifiedCount} SA-modified`}
        </p>
      </div>

      {/* Section Edit Sheet */}
      <Sheet open={!!editingSection} onOpenChange={(open) => !open && setEditingSection(null)}>
        <SheetContent className="sm:max-w-lg overflow-y-auto">
          <SheetHeader>
            <SheetTitle>Edit Strategy Section</SheetTitle>
            <SheetDescription>
              Editing Section {editingSection?.sectionNumber}: {editingSection?.title}
            </SheetDescription>
          </SheetHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="section-title">Title</Label>
              <Input id="section-title" value={sectionDraft.title} onChange={(e) => setSectionDraft((d) => ({ ...d, title: e.target.value }))} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="section-content">Content</Label>
              <Textarea id="section-content" value={sectionDraft.content} onChange={(e) => setSectionDraft((d) => ({ ...d, content: e.target.value }))} rows={8} placeholder="Strategy section content..." />
            </div>
          </div>
          <SheetFooter>
            <Button type="button" variant="outline" onClick={() => setEditingSection(null)}>Cancel</Button>
            <Button type="button" className="bg-[#2563EB] hover:bg-[#1D4ED8] text-white" onClick={handleSectionSave} disabled={!sectionDraft.title.trim()}>Save Changes</Button>
          </SheetFooter>
        </SheetContent>
      </Sheet>

      {/* Risk Edit Sheet */}
      <Sheet open={!!editingRisk} onOpenChange={(open) => !open && setEditingRisk(null)}>
        <SheetContent className="sm:max-w-lg overflow-y-auto">
          <SheetHeader>
            <SheetTitle>Edit Risk</SheetTitle>
            <SheetDescription>
              {editingRisk?.id} — Score: {riskDraft.probability * riskDraft.impact} ({calcRiskLevel(riskDraft.probability * riskDraft.impact)})
            </SheetDescription>
          </SheetHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="risk-desc">Risk Description</Label>
              <Input id="risk-desc" value={riskDraft.risk} onChange={(e) => setRiskDraft((d) => ({ ...d, risk: e.target.value }))} />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="risk-prob">Probability (1-5)</Label>
                <Input id="risk-prob" type="number" min={1} max={5} value={riskDraft.probability} onChange={(e) => setRiskDraft((d) => ({ ...d, probability: Math.min(5, Math.max(1, parseInt(e.target.value) || 1)) }))} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="risk-impact">Impact (1-5)</Label>
                <Input id="risk-impact" type="number" min={1} max={5} value={riskDraft.impact} onChange={(e) => setRiskDraft((d) => ({ ...d, impact: Math.min(5, Math.max(1, parseInt(e.target.value) || 1)) }))} />
              </div>
            </div>
            <div className="rounded-md bg-muted/50 p-3 text-sm flex items-center gap-2">
              <span className="text-muted-foreground">Auto-calculated:</span>
              <span className="font-semibold">{riskDraft.probability * riskDraft.impact}</span>
              <span className="text-muted-foreground">—</span>
              <RiskLevelBadge level={calcRiskLevel(riskDraft.probability * riskDraft.impact)} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="risk-response">Response Strategy</Label>
              <Textarea id="risk-response" value={riskDraft.responseStrategy} onChange={(e) => setRiskDraft((d) => ({ ...d, responseStrategy: e.target.value }))} rows={3} placeholder="How to respond to this risk..." />
            </div>
            <div className="space-y-2">
              <Label htmlFor="risk-owner">Owner</Label>
              <Input id="risk-owner" value={riskDraft.owner} onChange={(e) => setRiskDraft((d) => ({ ...d, owner: e.target.value }))} placeholder="Risk owner..." />
            </div>
          </div>
          <SheetFooter>
            <Button type="button" variant="outline" onClick={() => setEditingRisk(null)}>Cancel</Button>
            <Button type="button" className="bg-[#2563EB] hover:bg-[#1D4ED8] text-white" onClick={handleRiskSave} disabled={!riskDraft.risk.trim()}>Save Changes</Button>
          </SheetFooter>
        </SheetContent>
      </Sheet>

      {/* Win Theme Edit Sheet */}
      <Sheet open={!!editingTheme} onOpenChange={(open) => !open && setEditingTheme(null)}>
        <SheetContent className="sm:max-w-xl overflow-y-auto">
          <SheetHeader>
            <SheetTitle>Edit Win Theme</SheetTitle>
            <SheetDescription>
              {editingTheme?.id}: {editingTheme?.title}
            </SheetDescription>
          </SheetHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="theme-title">Title</Label>
              <Input id="theme-title" value={themeDraft.title} onChange={(e) => setThemeDraft((d) => ({ ...d, title: e.target.value }))} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="theme-soundbite">Executive Sound Bite</Label>
              <Input id="theme-soundbite" value={themeDraft.executiveSoundBite} onChange={(e) => setThemeDraft((d) => ({ ...d, executiveSoundBite: e.target.value }))} placeholder="15 words or fewer" />
            </div>

            {/* Resonate */}
            <div className="border rounded-md p-3 space-y-3">
              <p className="text-xs font-semibold text-green-700 uppercase">Resonate</p>
              <div className="space-y-2">
                <Label className="text-xs">Stated Need</Label>
                <Textarea rows={2} value={themeDraft.resonate.statedNeed} onChange={(e) => setThemeDraft((d) => ({ ...d, resonate: { ...d.resonate, statedNeed: e.target.value } }))} />
              </div>
              <div className="space-y-2">
                <Label className="text-xs">Unstated Need</Label>
                <Textarea rows={2} value={themeDraft.resonate.unstatedNeed} onChange={(e) => setThemeDraft((d) => ({ ...d, resonate: { ...d.resonate, unstatedNeed: e.target.value } }))} />
              </div>
              <div className="space-y-2">
                <Label className="text-xs">Business Impact</Label>
                <Textarea rows={2} value={themeDraft.resonate.businessImpact} onChange={(e) => setThemeDraft((d) => ({ ...d, resonate: { ...d.resonate, businessImpact: e.target.value } }))} />
              </div>
            </div>

            {/* Differentiate */}
            <div className="border rounded-md p-3 space-y-3">
              <p className="text-xs font-semibold text-blue-700 uppercase">Differentiate</p>
              <div className="space-y-2">
                <Label className="text-xs">Unique Capability</Label>
                <Textarea rows={2} value={themeDraft.differentiate.uniqueCapability} onChange={(e) => setThemeDraft((d) => ({ ...d, differentiate: { ...d.differentiate, uniqueCapability: e.target.value } }))} />
              </div>
              <div className="flex items-center gap-2">
                <Label className="text-xs">Passes &ldquo;Only We&rdquo; Test</Label>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className={cn("h-7 text-xs", themeDraft.differentiate.onlyWeTest ? "border-green-300 text-green-700" : "border-red-300 text-red-600")}
                  onClick={() => setThemeDraft((d) => ({ ...d, differentiate: { ...d.differentiate, onlyWeTest: !d.differentiate.onlyWeTest } }))}
                >
                  {themeDraft.differentiate.onlyWeTest ? "Yes" : "No"}
                </Button>
              </div>
              <div className="space-y-2">
                <Label className="text-xs">Competitive Contrast</Label>
                <Textarea rows={2} value={themeDraft.differentiate.competitiveContrast} onChange={(e) => setThemeDraft((d) => ({ ...d, differentiate: { ...d.differentiate, competitiveContrast: e.target.value } }))} />
              </div>
            </div>

            {/* Substantiate */}
            <div className="border rounded-md p-3 space-y-3">
              <p className="text-xs font-semibold text-amber-700 uppercase">Substantiate</p>
              <div className="space-y-2">
                <Label className="text-xs">Proof Points</Label>
                {themeDraft.substantiate.proofPoints.map((pp, i) => (
                  <div key={i} className="flex gap-2">
                    <Input
                      value={pp}
                      onChange={(e) => {
                        const newPP = [...themeDraft.substantiate.proofPoints];
                        newPP[i] = e.target.value;
                        setThemeDraft((d) => ({ ...d, substantiate: { ...d.substantiate, proofPoints: newPP } }));
                      }}
                      placeholder={`Proof point ${i + 1}`}
                    />
                    {themeDraft.substantiate.proofPoints.length > 1 && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="h-9 w-9 shrink-0 text-muted-foreground"
                        onClick={() => {
                          const newPP = themeDraft.substantiate.proofPoints.filter((_, j) => j !== i);
                          setThemeDraft((d) => ({ ...d, substantiate: { ...d.substantiate, proofPoints: newPP } }));
                        }}
                      >
                        <X className="w-3.5 h-3.5" />
                      </Button>
                    )}
                  </div>
                ))}
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="text-xs"
                  onClick={() => setThemeDraft((d) => ({ ...d, substantiate: { ...d.substantiate, proofPoints: [...d.substantiate.proofPoints, ""] } }))}
                >
                  + Add Proof Point
                </Button>
              </div>
              <div className="space-y-2">
                <Label className="text-xs">Quantified Impact</Label>
                <Input value={themeDraft.substantiate.quantifiedImpact} onChange={(e) => setThemeDraft((d) => ({ ...d, substantiate: { ...d.substantiate, quantifiedImpact: e.target.value } }))} />
              </div>
            </div>
          </div>
          <SheetFooter>
            <Button type="button" variant="outline" onClick={() => setEditingTheme(null)}>Cancel</Button>
            <Button type="button" className="bg-[#2563EB] hover:bg-[#1D4ED8] text-white" onClick={handleThemeSave} disabled={!themeDraft.title.trim()}>Save Changes</Button>
          </SheetFooter>
        </SheetContent>
      </Sheet>
    </div>
  );
}
