"use client";

import { useState, useEffect } from "react";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
  SheetFooter,
} from "@/components/ui/sheet";
import { Pencil } from "lucide-react";
import type {
  StaffingData,
  OffshoreDistribution,
  RampUpEntry,
} from "@/lib/data";

/* ------------------------------------------------------------------ */
/*  Main component                                                     */
/* ------------------------------------------------------------------ */

interface TeamDistributionProps {
  onSave?: () => void;
  onPendingChange?: () => void;
}

export function TeamDistribution({
  onSave,
  onPendingChange,
}: TeamDistributionProps) {
  const [data, setData] = useState<StaffingData | null>(null);
  const [loading, setLoading] = useState(true);

  // Distribution edit state
  const [editingDist, setEditingDist] = useState<OffshoreDistribution | null>(null);
  const [distDraft, setDistDraft] = useState({ onshorePercent: 50, rationale: "" });
  const [saving, setSaving] = useState(false);

  // Ramp-up edit state
  const [editingRampUp, setEditingRampUp] = useState<RampUpEntry | null>(null);
  const [rampDraft, setRampDraft] = useState({ capacityPercent: 0, teamSize: 0, durationWeeks: "" });

  const fetchData = () => {
    fetch("/api/staffing")
      .then((r) => r.json())
      .then((d: StaffingData) => setData(d))
      .catch(() => toast.error("Failed to load staffing data"))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchData();
  }, []);

  /* ---------------------------------------------------------------- */
  /*  Distribution editing handlers                                    */
  /* ---------------------------------------------------------------- */

  const handleOpenDistEdit = (dist: OffshoreDistribution) => {
    setEditingDist(dist);
    setDistDraft({ onshorePercent: dist.onshorePercent, rationale: dist.rationale });
  };

  const handleSaveDist = async () => {
    if (!editingDist) return;
    setSaving(true);
    try {
      const res = await fetch(`/api/staffing/distribution/${editingDist.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(distDraft),
      });
      if (res.ok) {
        setEditingDist(null);
        toast.success(`Updated ${editingDist.phase} distribution`);
        fetchData();
        onSave?.();
        onPendingChange?.();
      } else {
        toast.error("Failed to save changes");
      }
    } catch {
      toast.error("Failed to save changes");
    } finally {
      setSaving(false);
    }
  };

  /* ---------------------------------------------------------------- */
  /*  Ramp-up editing handlers                                         */
  /* ---------------------------------------------------------------- */

  const handleOpenRampEdit = (entry: RampUpEntry) => {
    setEditingRampUp(entry);
    setRampDraft({ capacityPercent: entry.capacityPercent, teamSize: entry.teamSize, durationWeeks: entry.durationWeeks });
  };

  const handleSaveRamp = async () => {
    if (!editingRampUp) return;
    setSaving(true);
    try {
      const res = await fetch(`/api/staffing/ramp-up/${editingRampUp.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(rampDraft),
      });
      if (res.ok) {
        setEditingRampUp(null);
        toast.success(`Updated ${editingRampUp.phase} ramp-up`);
        fetchData();
        onSave?.();
        onPendingChange?.();
      } else {
        toast.error("Failed to save changes");
      }
    } catch {
      toast.error("Failed to save changes");
    } finally {
      setSaving(false);
    }
  };

  /* ---------------------------------------------------------------- */
  /*  Derived values                                                   */
  /* ---------------------------------------------------------------- */

  const maxTeamSize = data ? Math.max(...data.rampUp.map((r) => r.teamSize)) : 1;

  /* ---------------------------------------------------------------- */
  /*  Render                                                           */
  /* ---------------------------------------------------------------- */

  return (
    <div className="flex flex-col h-full">
      <div className="flex-1 overflow-auto p-4 space-y-6">
        {loading ? (
          <div className="flex items-center justify-center h-32 text-sm text-muted-foreground">
            Loading staffing data...
          </div>
        ) : !data ? (
          <div className="flex items-center justify-center h-32 text-sm text-muted-foreground">
            No data found in 06-staffing.md
          </div>
        ) : (
          <>
            {/* ─── Section 1: Onshore/Offshore Distribution ─── */}
            <Card>
              <div className="p-4 pb-0">
                <h3 className="text-sm font-semibold text-foreground">
                  Onshore / Offshore Distribution
                </h3>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Location mix by engagement phase
                </p>
              </div>
              <CardContent className="pt-3 space-y-4">
                {/* Stacked horizontal bar chart */}
                <div className="space-y-2" data-testid="distribution-bars">
                  {data.offshoreDistribution.map((d) => (
                    <div key={d.id} className="flex items-center gap-3">
                      <span className="text-xs w-24 text-right shrink-0">{d.phase}</span>
                      <div className="flex-1 flex h-7 rounded overflow-hidden">
                        <div
                          className="flex items-center justify-center text-[10px] font-medium text-white"
                          style={{ width: `${d.onshorePercent}%`, backgroundColor: "#2563EB" }}
                        >
                          {d.onshorePercent > 10 ? `${d.onshorePercent}%` : ""}
                        </div>
                        <div
                          className="flex items-center justify-center text-[10px] font-medium text-white"
                          style={{ width: `${d.offshorePercent}%`, backgroundColor: "#16A34A" }}
                        >
                          {d.offshorePercent > 10 ? `${d.offshorePercent}%` : ""}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Legend */}
                <div className="flex items-center gap-4 text-xs">
                  <div className="flex items-center gap-1.5">
                    <div className="h-3 w-3 rounded" style={{ backgroundColor: "#2563EB" }} />
                    <span>Onshore</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <div className="h-3 w-3 rounded" style={{ backgroundColor: "#16A34A" }} />
                    <span>Offshore</span>
                  </div>
                </div>

                {/* Must-onshore / typically-offshore badges */}
                <div className="space-y-2">
                  <div className="flex flex-wrap gap-1.5 items-center">
                    <span className="text-xs font-medium text-muted-foreground mr-1">Must-Onshore:</span>
                    {data.mustOnshoreRoles.map((role) => (
                      <Badge key={role} variant="outline" className="text-[10px] bg-blue-50 text-blue-700 border-blue-200">
                        {role}
                      </Badge>
                    ))}
                  </div>
                  <div className="flex flex-wrap gap-1.5 items-center">
                    <span className="text-xs font-medium text-muted-foreground mr-1">Typically Offshore:</span>
                    {data.typicallyOffshoreRoles.map((role) => (
                      <Badge key={role} variant="outline" className="text-[10px] bg-green-50 text-green-700 border-green-200">
                        {role}
                      </Badge>
                    ))}
                  </div>
                </div>

                {/* Distribution table */}
                <div className="rounded-md border">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className="text-xs">Phase</TableHead>
                        <TableHead className="text-xs">Onshore %</TableHead>
                        <TableHead className="text-xs">Offshore %</TableHead>
                        <TableHead className="text-xs">Rationale</TableHead>
                        <TableHead className="text-xs w-[40px]"></TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {data.offshoreDistribution.map((d) => (
                        <TableRow key={d.id} className="group">
                          <TableCell className="text-xs font-medium">
                            <div className="flex items-center gap-1.5">
                              {d.phase}
                              {d.modifiedBy === "SA" && (
                                <span className="inline-block h-2 w-2 rounded-full bg-amber-400" title="SA-modified" />
                              )}
                            </div>
                          </TableCell>
                          <TableCell className="text-xs">{d.onshorePercent}%</TableCell>
                          <TableCell className="text-xs">{d.offshorePercent}%</TableCell>
                          <TableCell className="text-xs text-muted-foreground">{d.rationale}</TableCell>
                          <TableCell>
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              className="h-6 w-6 opacity-0 group-hover:opacity-100 transition-opacity"
                              onClick={() => handleOpenDistEdit(d)}
                            >
                              <Pencil className="h-3 w-3" />
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>

            {/* ─── Section 2: Ramp-Up Schedule ─── */}
            <Card>
              <div className="p-4 pb-0">
                <h3 className="text-sm font-semibold text-foreground">
                  Ramp-Up Schedule
                </h3>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Team capacity by engagement phase
                </p>
              </div>
              <CardContent className="pt-3 space-y-4">
                {/* Bar chart */}
                <div className="flex items-end gap-2 h-48" data-testid="rampup-bars">
                  {data.rampUp.map((entry) => {
                    const heightPercent = maxTeamSize > 0 ? (entry.teamSize / maxTeamSize) * 100 : 0;
                    return (
                      <div key={entry.id} className="flex-1 flex flex-col items-center gap-1">
                        {/* Capacity label on top */}
                        <span className="text-[10px] font-medium text-muted-foreground">
                          {entry.capacityPercent}%
                        </span>
                        {/* Bar */}
                        <div className="w-full flex items-end justify-center" style={{ height: "160px" }}>
                          <div
                            className="w-full max-w-[48px] rounded-t flex items-center justify-center"
                            style={{
                              height: `${heightPercent}%`,
                              backgroundColor: "#2563EB",
                              minHeight: entry.teamSize > 0 ? "16px" : "0",
                            }}
                          >
                            <span className="text-[10px] font-bold text-white">{entry.teamSize}</span>
                          </div>
                        </div>
                        {/* Phase label */}
                        <span className="text-[9px] text-muted-foreground text-center leading-tight">
                          {entry.phase}
                        </span>
                        {/* Duration */}
                        <span className="text-[9px] text-muted-foreground">
                          {entry.durationWeeks === "Ongoing" ? "Ongoing" : `${entry.durationWeeks}w`}
                        </span>
                      </div>
                    );
                  })}
                </div>

                {/* Ramp-up table */}
                <div className="rounded-md border">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className="text-xs">Phase</TableHead>
                        <TableHead className="text-xs">Capacity %</TableHead>
                        <TableHead className="text-xs">Team Size</TableHead>
                        <TableHead className="text-xs">Duration (weeks)</TableHead>
                        <TableHead className="text-xs">Key Roles</TableHead>
                        <TableHead className="text-xs w-[40px]"></TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {data.rampUp.map((entry) => (
                        <TableRow key={entry.id} className="group">
                          <TableCell className="text-xs font-medium">
                            <div className="flex items-center gap-1.5">
                              {entry.phase}
                              {entry.modifiedBy === "SA" && (
                                <span className="inline-block h-2 w-2 rounded-full bg-amber-400" title="SA-modified" />
                              )}
                            </div>
                          </TableCell>
                          <TableCell className="text-xs">{entry.capacityPercent}%</TableCell>
                          <TableCell className="text-xs">{entry.teamSize}</TableCell>
                          <TableCell className="text-xs">{entry.durationWeeks}</TableCell>
                          <TableCell className="text-xs text-muted-foreground">{entry.keyRoles}</TableCell>
                          <TableCell>
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              className="h-6 w-6 opacity-0 group-hover:opacity-100 transition-opacity"
                              onClick={() => handleOpenRampEdit(entry)}
                            >
                              <Pencil className="h-3 w-3" />
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>
          </>
        )}
      </div>

      {/* ─── Distribution Edit Sheet ─── */}
      <Sheet open={!!editingDist} onOpenChange={(open) => !open && setEditingDist(null)}>
        <SheetContent>
          <SheetHeader>
            <SheetTitle>Edit Distribution</SheetTitle>
            <SheetDescription>
              Adjust onshore/offshore split for {editingDist?.phase}
            </SheetDescription>
          </SheetHeader>
          <div className="p-4 space-y-4">
            <div>
              <Label className="text-xs">Onshore %</Label>
              <Input
                type="number"
                min="0"
                max="100"
                value={distDraft.onshorePercent}
                onChange={(e) => setDistDraft((d) => ({ ...d, onshorePercent: parseInt(e.target.value) || 0 }))}
              />
              <p className="text-xs text-muted-foreground mt-1">
                Offshore: {100 - distDraft.onshorePercent}%
              </p>
            </div>
            <div>
              <Label className="text-xs">Rationale</Label>
              <Input
                value={distDraft.rationale}
                onChange={(e) => setDistDraft((d) => ({ ...d, rationale: e.target.value }))}
              />
            </div>
          </div>
          <SheetFooter className="p-4">
            <Button type="button" variant="outline" onClick={() => setEditingDist(null)}>
              Cancel
            </Button>
            <Button type="button" onClick={handleSaveDist} disabled={saving}>
              {saving ? "Saving..." : "Save"}
            </Button>
          </SheetFooter>
        </SheetContent>
      </Sheet>

      {/* ─── Ramp-Up Edit Sheet ─── */}
      <Sheet open={!!editingRampUp} onOpenChange={(open) => !open && setEditingRampUp(null)}>
        <SheetContent>
          <SheetHeader>
            <SheetTitle>Edit Ramp-Up</SheetTitle>
            <SheetDescription>
              Adjust capacity for {editingRampUp?.phase}
            </SheetDescription>
          </SheetHeader>
          <div className="p-4 space-y-4">
            <div>
              <Label className="text-xs">Capacity %</Label>
              <Input
                type="number"
                min="0"
                max="100"
                value={rampDraft.capacityPercent}
                onChange={(e) => setRampDraft((d) => ({ ...d, capacityPercent: parseInt(e.target.value) || 0 }))}
              />
            </div>
            <div>
              <Label className="text-xs">Team Size</Label>
              <Input
                type="number"
                min="0"
                value={rampDraft.teamSize}
                onChange={(e) => setRampDraft((d) => ({ ...d, teamSize: parseInt(e.target.value) || 0 }))}
              />
            </div>
            <div>
              <Label className="text-xs">Duration (weeks)</Label>
              <Input
                value={rampDraft.durationWeeks}
                onChange={(e) => setRampDraft((d) => ({ ...d, durationWeeks: e.target.value }))}
              />
            </div>
          </div>
          <SheetFooter className="p-4">
            <Button type="button" variant="outline" onClick={() => setEditingRampUp(null)}>
              Cancel
            </Button>
            <Button type="button" onClick={handleSaveRamp} disabled={saving}>
              {saving ? "Saving..." : "Save"}
            </Button>
          </SheetFooter>
        </SheetContent>
      </Sheet>
    </div>
  );
}
