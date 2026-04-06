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
import { Pencil, Users, TrendingUp, Clock, Layers } from "lucide-react";
import type {
  StaffingData,
  StaffingRole,
  NamedPosition,
  LocationType,
  NamedStatus,
} from "@/lib/data";

/* ------------------------------------------------------------------ */
/*  Summary Card                                                       */
/* ------------------------------------------------------------------ */

function SummaryCard({
  label,
  value,
  icon: Icon,
}: {
  label: string;
  value: string | number;
  icon: React.ComponentType<{ className?: string }>;
}) {
  return (
    <Card className="border border-border rounded-lg">
      <CardContent className="p-4">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-md bg-blue-50">
            <Icon className="h-4 w-4 text-blue-600" />
          </div>
          <div>
            <p className="text-xs text-muted-foreground">{label}</p>
            <p className="text-lg font-semibold">{value}</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

/* ------------------------------------------------------------------ */
/*  Main component                                                     */
/* ------------------------------------------------------------------ */

interface StaffingMatrixProps {
  onSave?: () => void;
  onPendingChange?: () => void;
}

export function StaffingMatrix({
  onSave,
  onPendingChange,
}: StaffingMatrixProps) {
  const [data, setData] = useState<StaffingData | null>(null);
  const [loading, setLoading] = useState(true);

  // Role edit state
  const [editingRole, setEditingRole] = useState<StaffingRole | null>(null);
  const [roleDraft, setRoleDraft] = useState({ thisDeal: 0, location: "Offshore" as LocationType, named: "TBD" as NamedStatus });
  const [saving, setSaving] = useState(false);

  // Named position edit state
  const [editingPosition, setEditingPosition] = useState<NamedPosition | null>(null);
  const [positionDraft, setPositionDraft] = useState({ status: "TBD" as NamedStatus, name: "", notes: "" });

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
  /*  Role editing handlers                                            */
  /* ---------------------------------------------------------------- */

  const handleOpenRoleEdit = (role: StaffingRole) => {
    setEditingRole(role);
    setRoleDraft({ thisDeal: role.thisDeal, location: role.location, named: role.named });
  };

  const handleSaveRole = async () => {
    if (!editingRole) return;
    setSaving(true);
    try {
      const res = await fetch(`/api/staffing/roles/${editingRole.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(roleDraft),
      });
      if (res.ok) {
        setEditingRole(null);
        toast.success(`Updated ${editingRole.role}`);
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
  /*  Named position editing handlers                                  */
  /* ---------------------------------------------------------------- */

  const handleOpenPositionEdit = (pos: NamedPosition) => {
    setEditingPosition(pos);
    setPositionDraft({ status: pos.status, name: pos.name, notes: pos.notes });
  };

  const handleSavePosition = async () => {
    if (!editingPosition) return;
    setSaving(true);
    try {
      const res = await fetch(`/api/staffing/named-positions/${editingPosition.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(positionDraft),
      });
      if (res.ok) {
        setEditingPosition(null);
        toast.success(`Updated ${editingPosition.position}`);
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
  /*  Render                                                           */
  /* ---------------------------------------------------------------- */

  return (
    <div className="flex flex-col h-full">
      {/* Scrollable content */}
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
            {/* ─── Summary Cards ─── */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <SummaryCard label="Total FTE" value={data.metadata.totalFte} icon={Users} />
              <SummaryCard label="Peak Team Size" value={data.metadata.peakTeamSize} icon={TrendingUp} />
              <SummaryCard label="Duration" value={data.metadata.duration} icon={Clock} />
              <SummaryCard label="Project Size" value={data.metadata.projectSize} icon={Layers} />
            </div>

            {/* ─── Staffing Matrix Table ─── */}
            <Card>
              <div className="p-4 pb-0">
                <h3 className="text-sm font-semibold text-foreground">
                  Team Composition
                </h3>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Role allocation with benchmark ranges
                </p>
              </div>
              <CardContent className="pt-3">
                <div className="rounded-md border">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className="text-xs w-[220px]">Role</TableHead>
                        <TableHead className="text-xs text-muted-foreground">Small (1–2 UC)</TableHead>
                        <TableHead className="text-xs text-muted-foreground">Medium (3–5 UC)</TableHead>
                        <TableHead className="text-xs text-muted-foreground">Large (6+ UC)</TableHead>
                        <TableHead className="text-xs font-semibold">This Deal</TableHead>
                        <TableHead className="text-xs">Location</TableHead>
                        <TableHead className="text-xs">Named</TableHead>
                        <TableHead className="text-xs w-[40px]"></TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {data.roles.map((role) => (
                        <TableRow key={role.id} className="group">
                          <TableCell className="text-xs font-medium">
                            <div className="flex items-center gap-1.5">
                              {role.role}
                              {role.modifiedBy === "SA" && (
                                <span className="inline-block h-2 w-2 rounded-full bg-amber-400" title="SA-modified" />
                              )}
                            </div>
                          </TableCell>
                          <TableCell className="text-xs text-muted-foreground">{role.smallBenchmark}</TableCell>
                          <TableCell className="text-xs text-muted-foreground">{role.mediumBenchmark}</TableCell>
                          <TableCell className="text-xs text-muted-foreground">{role.largeBenchmark}</TableCell>
                          <TableCell className="text-xs font-bold">{role.thisDeal}</TableCell>
                          <TableCell className="text-xs">
                            <Badge
                              variant="outline"
                              className={cn(
                                "text-[10px]",
                                role.location === "Onshore"
                                  ? "bg-blue-50 text-blue-700 border-blue-200"
                                  : "bg-green-50 text-green-700 border-green-200"
                              )}
                            >
                              {role.location}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-xs">
                            <Badge
                              variant={role.named === "Named" ? "default" : "outline"}
                              className={cn(
                                "text-[10px]",
                                role.named === "Named"
                                  ? "bg-foreground text-background"
                                  : ""
                              )}
                            >
                              {role.named}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              className="h-6 w-6 opacity-0 group-hover:opacity-100 transition-opacity"
                              onClick={() => handleOpenRoleEdit(role)}
                            >
                              <Pencil className="h-3 w-3" />
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                      {/* Total row */}
                      <TableRow className="bg-muted/50 font-semibold">
                        <TableCell className="text-xs font-bold">Total</TableCell>
                        <TableCell className="text-xs text-muted-foreground">{data.totalRow.smallBenchmark}</TableCell>
                        <TableCell className="text-xs text-muted-foreground">{data.totalRow.mediumBenchmark}</TableCell>
                        <TableCell className="text-xs text-muted-foreground">{data.totalRow.largeBenchmark}</TableCell>
                        <TableCell className="text-xs font-bold">{data.totalRow.thisDeal}</TableCell>
                        <TableCell></TableCell>
                        <TableCell></TableCell>
                        <TableCell></TableCell>
                      </TableRow>
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>

            {/* ─── Named Positions ─── */}
            <Card>
              <div className="p-4 pb-0">
                <h3 className="text-sm font-semibold text-foreground">
                  Named Positions
                </h3>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Key staffing assignments
                </p>
              </div>
              <CardContent className="pt-3">
                <div className="rounded-md border">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className="text-xs">Position</TableHead>
                        <TableHead className="text-xs">Status</TableHead>
                        <TableHead className="text-xs">Name</TableHead>
                        <TableHead className="text-xs">Notes</TableHead>
                        <TableHead className="text-xs w-[40px]"></TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {data.namedPositions.map((pos) => (
                        <TableRow key={pos.id} className="group">
                          <TableCell className="text-xs font-medium">{pos.position}</TableCell>
                          <TableCell className="text-xs">
                            <Badge
                              variant={pos.status === "Named" ? "default" : "outline"}
                              className={cn(
                                "text-[10px]",
                                pos.status === "Named"
                                  ? "bg-green-100 text-green-700 border-green-200"
                                  : ""
                              )}
                            >
                              {pos.status}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-xs">{pos.name}</TableCell>
                          <TableCell className="text-xs text-muted-foreground">{pos.notes}</TableCell>
                          <TableCell>
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon"
                              className="h-6 w-6 opacity-0 group-hover:opacity-100 transition-opacity"
                              onClick={() => handleOpenPositionEdit(pos)}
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

      {/* ─── Role Edit Sheet ─── */}
      <Sheet open={!!editingRole} onOpenChange={(open) => !open && setEditingRole(null)}>
        <SheetContent>
          <SheetHeader>
            <SheetTitle>Edit Role Allocation</SheetTitle>
            <SheetDescription>
              Adjust FTE allocation for {editingRole?.role}
            </SheetDescription>
          </SheetHeader>
          <div className="p-4 space-y-4">
            <div>
              <Label className="text-xs">This Deal (FTE)</Label>
              <Input
                type="number"
                step="0.25"
                min="0"
                value={roleDraft.thisDeal}
                onChange={(e) => setRoleDraft((d) => ({ ...d, thisDeal: parseFloat(e.target.value) || 0 }))}
              />
            </div>
            <div>
              <Label className="text-xs">Location</Label>
              <Select
                value={roleDraft.location}
                onValueChange={(v) => setRoleDraft((d) => ({ ...d, location: v as LocationType }))}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Onshore">Onshore</SelectItem>
                  <SelectItem value="Offshore">Offshore</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label className="text-xs">Named Status</Label>
              <Select
                value={roleDraft.named}
                onValueChange={(v) => setRoleDraft((d) => ({ ...d, named: v as NamedStatus }))}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Named">Named</SelectItem>
                  <SelectItem value="TBD">TBD</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <SheetFooter className="p-4">
            <Button type="button" variant="outline" onClick={() => setEditingRole(null)}>
              Cancel
            </Button>
            <Button type="button" onClick={handleSaveRole} disabled={saving}>
              {saving ? "Saving..." : "Save"}
            </Button>
          </SheetFooter>
        </SheetContent>
      </Sheet>

      {/* ─── Named Position Edit Sheet ─── */}
      <Sheet open={!!editingPosition} onOpenChange={(open) => !open && setEditingPosition(null)}>
        <SheetContent>
          <SheetHeader>
            <SheetTitle>Edit Named Position</SheetTitle>
            <SheetDescription>
              Update staffing assignment for {editingPosition?.position}
            </SheetDescription>
          </SheetHeader>
          <div className="p-4 space-y-4">
            <div>
              <Label className="text-xs">Status</Label>
              <Select
                value={positionDraft.status}
                onValueChange={(v) => setPositionDraft((d) => ({ ...d, status: v as NamedStatus }))}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Named">Named</SelectItem>
                  <SelectItem value="TBD">TBD</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label className="text-xs">Name</Label>
              <Input
                value={positionDraft.name}
                onChange={(e) => setPositionDraft((d) => ({ ...d, name: e.target.value }))}
              />
            </div>
            <div>
              <Label className="text-xs">Notes</Label>
              <Input
                value={positionDraft.notes}
                onChange={(e) => setPositionDraft((d) => ({ ...d, notes: e.target.value }))}
              />
            </div>
          </div>
          <SheetFooter className="p-4">
            <Button type="button" variant="outline" onClick={() => setEditingPosition(null)}>
              Cancel
            </Button>
            <Button type="button" onClick={handleSavePosition} disabled={saving}>
              {saving ? "Saving..." : "Save"}
            </Button>
          </SheetFooter>
        </SheetContent>
      </Sheet>
    </div>
  );
}
