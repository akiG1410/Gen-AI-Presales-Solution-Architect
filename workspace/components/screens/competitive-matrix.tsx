"use client";

import { useState, useEffect } from "react";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import type {
  CompetitorScore,
  Competitor,
  EvaluationCriterion,
  CompetitiveStatus,
  CompetitorSummary,
  OverallPositioning,
  Impact,
} from "@/lib/data";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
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
import { Progress } from "@/components/ui/progress";
import { Plus, BarChart3, Trophy } from "lucide-react";

interface CompetitiveMatrixProps {
  onSave?: () => void;
  onPendingChange?: () => void;
}

function StatusBadge({ status }: { status: CompetitiveStatus }) {
  const styles: Record<CompetitiveStatus, string> = {
    Advantage: "bg-green-100 text-green-700 border-green-200",
    Parity: "bg-amber-100 text-amber-700 border-amber-200",
    Disadvantage: "bg-red-100 text-red-700 border-red-200",
  };
  return (
    <Badge variant="outline" className={cn("text-xs font-medium", styles[status])}>
      {status}
    </Badge>
  );
}

function ScoreBadge({ score }: { score: number }) {
  const color =
    score >= 4
      ? "bg-green-100 text-green-700 border-green-200"
      : score >= 3
        ? "bg-amber-100 text-amber-700 border-amber-200"
        : "bg-red-100 text-red-700 border-red-200";
  return (
    <Badge variant="outline" className={cn("text-xs font-mono font-medium", color)}>
      {score}/5
    </Badge>
  );
}

function PositioningBadge({ positioning }: { positioning: OverallPositioning }) {
  const styles: Record<OverallPositioning, string> = {
    Advantaged: "bg-green-100 text-green-700 border-green-200",
    Competitive: "bg-amber-100 text-amber-700 border-amber-200",
    Disadvantaged: "bg-red-100 text-red-700 border-red-200",
  };
  return (
    <Badge variant="outline" className={cn("text-xs font-semibold", styles[positioning])}>
      {positioning}
    </Badge>
  );
}

function ThreatBadge({ level }: { level: Impact }) {
  const styles: Record<Impact, string> = {
    High: "bg-red-100 text-red-700 border-red-200",
    Medium: "bg-amber-100 text-amber-700 border-amber-200",
    Low: "bg-green-100 text-green-700 border-green-200",
  };
  return (
    <Badge variant="outline" className={cn("text-[10px] font-normal", styles[level])}>
      Threat: {level}
    </Badge>
  );
}

export function CompetitiveMatrix({ onPendingChange }: CompetitiveMatrixProps) {
  const [competitors, setCompetitors] = useState<Competitor[]>([]);
  const [criteria, setCriteria] = useState<EvaluationCriterion[]>([]);
  const [scores, setScores] = useState<CompetitorScore[]>([]);
  const [summaries, setSummaries] = useState<CompetitorSummary[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/competitive")
      .then((r) => (r.ok ? r.json() : { competitors: [], criteria: [], scores: [], summaries: [] }))
      .then((data) => {
        setCompetitors(data.competitors);
        setCriteria(data.criteria);
        setScores(data.scores);
        setSummaries(data.summaries);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  // Edit score state
  const [editingScore, setEditingScore] = useState<{
    competitorId: string;
    criterionId: string;
  } | null>(null);
  const [scoreDraft, setScoreDraft] = useState({
    score: 3,
    status: "Parity" as CompetitiveStatus,
    rationale: "",
  });

  // Add competitor state
  const [addingCompetitor, setAddingCompetitor] = useState(false);
  const [newCompetitorName, setNewCompetitorName] = useState("");

  // Add criterion state
  const [addingCriterion, setAddingCriterion] = useState(false);
  const [newCriterionDraft, setNewCriterionDraft] = useState({ name: "", weight: 10 });

  function getScore(
    competitorId: string,
    criterionId: string
  ): CompetitorScore | undefined {
    return scores.find(
      (s) => s.competitorId === competitorId && s.criterionId === criterionId
    );
  }

  function openEditScore(competitorId: string, criterionId: string) {
    const existing = getScore(competitorId, criterionId);
    setEditingScore({ competitorId, criterionId });
    setScoreDraft({
      score: existing?.score ?? 3,
      status: existing?.status ?? "Parity",
      rationale: existing?.rationale ?? "",
    });
  }

  async function handleSaveScore() {
    if (!editingScore) return;
    const { competitorId, criterionId } = editingScore;

    try {
      const res = await fetch(
        `/api/competitive/scores/${competitorId}_${criterionId}`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ score: scoreDraft.score }),
        }
      );
      if (!res.ok) throw new Error("Failed to update score");

      // Re-fetch to get recalculated summaries and derived status
      const refetch = await fetch("/api/competitive");
      if (refetch.ok) {
        const data = await refetch.json();
        setCompetitors(data.competitors);
        setCriteria(data.criteria);
        setScores(data.scores);
        setSummaries(data.summaries);
      }

      toast.success("Score saved");
      onPendingChange?.();
      setEditingScore(null);
    } catch {
      toast.error("Failed to save score");
    }
  }

  function handleAddCompetitor() {
    if (!newCompetitorName.trim()) return;
    const id = newCompetitorName.trim().toLowerCase().replace(/\s+/g, "-");
    setCompetitors((prev) => [
      ...prev,
      {
        id,
        name: newCompetitorName.trim(),
        isUs: false,
        type: "SI",
        relationship: "Unknown",
        keyPlatforms: "",
        threatLevel: "Medium",
        description: "",
      },
    ]);
    setNewCompetitorName("");
    setAddingCompetitor(false);
    onPendingChange?.();
    toast.success("Competitor added");
  }

  function handleAddCriterion() {
    if (!newCriterionDraft.name.trim()) return;
    const num = criteria.length + 1;
    const id = `EC-${String(num).padStart(2, "0")}`;
    setCriteria((prev) => [
      ...prev,
      { id, name: newCriterionDraft.name.trim(), weight: newCriterionDraft.weight },
    ]);
    setNewCriterionDraft({ name: "", weight: 10 });
    setAddingCriterion(false);
    onPendingChange?.();
    toast.success("Criterion added");
  }

  // Compute weighted scores
  function weightedScore(competitorId: string): number {
    let total = 0;
    for (const c of criteria) {
      const s = getScore(competitorId, c.id);
      if (s) total += s.score * c.weight;
    }
    return total / 100;
  }

  // Get summary for competitor (from agent analysis data)
  function getSummary(competitorId: string): CompetitorSummary | undefined {
    return summaries.find((s) => s.competitorId === competitorId);
  }

  // Get competitor and criterion names for edit sheet
  const editCompetitorName = editingScore
    ? (competitors.find((c) => c.id === editingScore.competitorId)?.name ?? "")
    : "";
  const editCriterionName = editingScore
    ? (criteria.find((c) => c.id === editingScore.criterionId)?.name ?? "")
    : "";

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="p-4 border-b border-border bg-white">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold text-foreground">
              Competitive Matrix
            </h2>
            <p className="text-sm text-muted-foreground mt-1">
              Evaluate competitors across weighted criteria
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="outline"
              disabled
              title="Coming soon — competitors and criteria are generated by the agent"
            >
              <Plus className="w-4 h-4 mr-2" />
              Add Criterion
            </Button>
            <Button
              type="button"
              className="bg-[#2563EB] hover:bg-[#1D4ED8] text-white"
              disabled
              title="Coming soon — competitors and criteria are generated by the agent"
            >
              <Plus className="w-4 h-4 mr-2" />
              Add Competitor
            </Button>
          </div>
        </div>
      </div>

      {/* Table + Summary */}
      <div className="flex-1 overflow-auto p-4">
        {loading && (
          <div className="flex-1 flex items-center justify-center text-sm text-muted-foreground h-32">
            Loading competitive analysis...
          </div>
        )}
        {!loading && competitors.length === 0 && (
          <div className="flex-1 flex items-center justify-center text-sm text-muted-foreground h-32">
            No competitive data. Run psa-strategize in Claude Code to generate.
          </div>
        )}
        {!loading && competitors.length > 0 && <div className="max-w-6xl space-y-6">
          {/* Matrix Table */}
          <div className="border border-border rounded-lg overflow-hidden bg-white">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-muted/50 border-b border-border">
                    <th className="text-left p-3 font-medium text-foreground sticky left-0 bg-muted/50 min-w-[200px]">
                      Evaluation Criteria
                    </th>
                    <th className="text-center p-3 font-medium text-foreground w-[80px]">
                      Weight
                    </th>
                    {competitors.map((comp) => (
                      <th
                        key={comp.id}
                        className={cn(
                          "text-left p-3 font-medium text-foreground min-w-[220px]",
                          comp.isUs && "bg-[#2563EB]/5"
                        )}
                      >
                        <div className="space-y-1.5">
                          <div className="flex items-center gap-2">
                            {comp.name}
                            {comp.isUs && (
                              <Badge className="bg-[#2563EB] hover:bg-[#2563EB] text-white text-xs">
                                Us
                              </Badge>
                            )}
                          </div>
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <Badge
                              variant="outline"
                              className="text-[10px] font-normal text-muted-foreground"
                            >
                              {comp.type}
                            </Badge>
                            <Badge
                              variant="outline"
                              className="text-[10px] font-normal text-muted-foreground"
                            >
                              {comp.relationship}
                            </Badge>
                            {!comp.isUs && <ThreatBadge level={comp.threatLevel} />}
                          </div>
                        </div>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {criteria.map((criterion) => (
                    <tr
                      key={criterion.id}
                      className="border-b border-border last:border-b-0 hover:bg-muted/30"
                    >
                      <td className="p-3 font-medium text-foreground sticky left-0 bg-white">
                        {criterion.name}
                      </td>
                      <td className="p-3 text-center text-muted-foreground">
                        {criterion.weight}%
                      </td>
                      {competitors.map((comp) => {
                        const s = getScore(comp.id, criterion.id);
                        return (
                          <td
                            key={comp.id}
                            className={cn(
                              "p-3 cursor-pointer hover:bg-muted/50 transition-colors",
                              comp.isUs && "bg-[#2563EB]/5"
                            )}
                            onClick={() => openEditScore(comp.id, criterion.id)}
                          >
                            {s ? (
                              <div className="space-y-1">
                                <div className="flex items-center gap-2">
                                  <ScoreBadge score={s.score} />
                                  <StatusBadge status={s.status} />
                                </div>
                                <p className="text-xs text-muted-foreground line-clamp-2">
                                  {s.rationale}
                                </p>
                              </div>
                            ) : (
                              <span className="text-xs text-muted-foreground italic">
                                Click to score
                              </span>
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

          {/* Summary Cards */}
          <div className="grid grid-cols-3 gap-4">
            {competitors.map((comp) => {
              const ws = weightedScore(comp.id);
              const summary = getSummary(comp.id);
              return (
                <Card
                  key={comp.id}
                  className={cn(comp.isUs && "border-l-4 border-l-[#2563EB]")}
                >
                  <CardHeader className="pb-2">
                    <div className="flex items-center justify-between">
                      <h3 className="text-sm font-semibold text-foreground">
                        {comp.name}
                      </h3>
                      <div className="flex items-center gap-1.5">
                        {summary && (
                          <PositioningBadge positioning={summary.overallPositioning} />
                        )}
                        {comp.isUs && (
                          <Badge className="bg-[#2563EB] hover:bg-[#2563EB] text-white text-xs">
                            Us
                          </Badge>
                        )}
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      {/* Weighted Score */}
                      <div className="flex items-baseline gap-2">
                        <span className="text-2xl font-bold text-foreground">
                          {ws.toFixed(2)}
                        </span>
                        <span className="text-sm text-muted-foreground">/ 5.00</span>
                      </div>
                      <div className="w-full bg-muted rounded-full h-2">
                        <div
                          className={cn(
                            "h-2 rounded-full transition-all",
                            comp.isUs ? "bg-[#2563EB]" : "bg-muted-foreground/40"
                          )}
                          style={{ width: `${(ws / 5) * 100}%` }}
                        />
                      </div>

                      {/* Win Probability */}
                      {summary && (
                        <div className="space-y-1.5">
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                              <Trophy className="w-3 h-3" />
                              <span>Win Probability</span>
                            </div>
                            <span
                              className={cn(
                                "text-sm font-bold",
                                summary.winProbability >= 50
                                  ? "text-green-600"
                                  : summary.winProbability >= 30
                                    ? "text-amber-600"
                                    : "text-red-600"
                              )}
                            >
                              {summary.winProbability}%
                            </span>
                          </div>
                          <Progress
                            value={summary.winProbability}
                            className={cn(
                              "h-1.5",
                              summary.winProbability >= 50
                                ? "[&>[data-slot=progress-indicator]]:bg-green-500"
                                : summary.winProbability >= 30
                                  ? "[&>[data-slot=progress-indicator]]:bg-amber-500"
                                  : "[&>[data-slot=progress-indicator]]:bg-red-500"
                            )}
                          />
                        </div>
                      )}

                      {/* Positioning Rationale */}
                      {summary && (
                        <p className="text-xs text-muted-foreground leading-relaxed">
                          {summary.positioningRationale}
                        </p>
                      )}
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>}
      </div>

      {/* Footer */}
      <div className="p-4 border-t border-border bg-white">
        <p className="text-xs text-muted-foreground">
          {competitors.length} competitors • {criteria.length} evaluation criteria •
          Weights total {criteria.reduce((sum, c) => sum + c.weight, 0)}%
        </p>
      </div>

      {/* Edit Score Sheet */}
      <Sheet
        open={!!editingScore}
        onOpenChange={(open) => !open && setEditingScore(null)}
      >
        <SheetContent className="sm:max-w-lg overflow-y-auto">
          <SheetHeader>
            <SheetTitle>Edit Score</SheetTitle>
            <SheetDescription>
              {editCompetitorName} — {editCriterionName}
            </SheetDescription>
          </SheetHeader>

          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="score-val">Score (1-5)</Label>
              <Select
                value={String(scoreDraft.score)}
                onValueChange={(v) =>
                  setScoreDraft((d) => ({ ...d, score: parseInt(v) }))
                }
              >
                <SelectTrigger id="score-val">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {[1, 2, 3, 4, 5].map((n) => (
                    <SelectItem key={n} value={String(n)}>
                      {n}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="score-status">Status</Label>
              <Select
                value={scoreDraft.status}
                onValueChange={(v) =>
                  setScoreDraft((d) => ({ ...d, status: v as CompetitiveStatus }))
                }
              >
                <SelectTrigger id="score-status">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Advantage">Advantage</SelectItem>
                  <SelectItem value="Parity">Parity</SelectItem>
                  <SelectItem value="Disadvantage">Disadvantage</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="score-rationale">Rationale</Label>
              <Textarea
                id="score-rationale"
                value={scoreDraft.rationale}
                onChange={(e) =>
                  setScoreDraft((d) => ({ ...d, rationale: e.target.value }))
                }
                placeholder="Brief rationale for this score…"
                rows={2}
              />
            </div>
          </div>

          <SheetFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setEditingScore(null)}
            >
              Cancel
            </Button>
            <Button
              type="button"
              className="bg-[#2563EB] hover:bg-[#1D4ED8] text-white"
              onClick={handleSaveScore}
            >
              Save Score
            </Button>
          </SheetFooter>
        </SheetContent>
      </Sheet>

      {/* Add Competitor Sheet */}
      <Sheet open={addingCompetitor} onOpenChange={setAddingCompetitor}>
        <SheetContent className="sm:max-w-lg overflow-y-auto">
          <SheetHeader>
            <SheetTitle>Add Competitor</SheetTitle>
            <SheetDescription>
              Add a new competitor to the evaluation matrix.
            </SheetDescription>
          </SheetHeader>

          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="comp-name">Competitor Name</Label>
              <Input
                id="comp-name"
                value={newCompetitorName}
                onChange={(e) => setNewCompetitorName(e.target.value)}
                placeholder="e.g., Wipro"
              />
            </div>
          </div>

          <SheetFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setAddingCompetitor(false)}
            >
              Cancel
            </Button>
            <Button
              type="button"
              className="bg-[#2563EB] hover:bg-[#1D4ED8] text-white"
              onClick={handleAddCompetitor}
              disabled={!newCompetitorName.trim()}
            >
              Add Competitor
            </Button>
          </SheetFooter>
        </SheetContent>
      </Sheet>

      {/* Add Criterion Sheet */}
      <Sheet open={addingCriterion} onOpenChange={setAddingCriterion}>
        <SheetContent className="sm:max-w-lg overflow-y-auto">
          <SheetHeader>
            <SheetTitle>Add Evaluation Criterion</SheetTitle>
            <SheetDescription>
              Add a new criterion to the evaluation matrix.
            </SheetDescription>
          </SheetHeader>

          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="crit-name">Criterion Name</Label>
              <Input
                id="crit-name"
                value={newCriterionDraft.name}
                onChange={(e) =>
                  setNewCriterionDraft((d) => ({ ...d, name: e.target.value }))
                }
                placeholder="e.g., Data Security & Privacy"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="crit-weight">Weight (%)</Label>
              <Input
                id="crit-weight"
                type="number"
                min={1}
                max={100}
                value={newCriterionDraft.weight}
                onChange={(e) =>
                  setNewCriterionDraft((d) => ({
                    ...d,
                    weight: parseInt(e.target.value) || 0,
                  }))
                }
              />
            </div>
          </div>

          <SheetFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setAddingCriterion(false)}
            >
              Cancel
            </Button>
            <Button
              type="button"
              className="bg-[#2563EB] hover:bg-[#1D4ED8] text-white"
              onClick={handleAddCriterion}
              disabled={!newCriterionDraft.name.trim()}
            >
              Add Criterion
            </Button>
          </SheetFooter>
        </SheetContent>
      </Sheet>
    </div>
  );
}
