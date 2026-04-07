"use client";

import { useState, useEffect, useRef } from "react";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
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
import { Pencil, ChevronDown, ChevronRight } from "lucide-react";
import type {
  ArchitectureData,
  ArchitectureLayerSection,
  MermaidDiagram,
} from "@/lib/data";

/* ------------------------------------------------------------------ */
/*  Mermaid diagram renderer (CDN-loaded)                              */
/* ------------------------------------------------------------------ */

function MermaidBlock({ diagram }: { diagram: MermaidDiagram }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [svgHtml, setSvgHtml] = useState<string>("");
  const [error, setError] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function render() {
      try {
        // Load mermaid from CDN if not already present
        if (!(window as unknown as Record<string, unknown>).mermaid) {
          await new Promise<void>((resolve, reject) => {
            const script = document.createElement("script");
            script.src =
              "https://cdnjs.cloudflare.com/ajax/libs/mermaid/11.4.1/mermaid.min.js";
            script.onload = () => resolve();
            script.onerror = () => reject(new Error("Failed to load mermaid"));
            document.head.appendChild(script);
          });
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          (window as any).mermaid.initialize({
            startOnLoad: false,
            theme: "neutral",
            securityLevel: "strict",
            flowchart: { useMaxWidth: true, htmlLabels: false },
          });
        }
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const mermaid = (window as any).mermaid;
        const uniqueId = `mermaid-${diagram.id}-${Date.now()}`;
        const { svg } = await mermaid.render(uniqueId, diagram.code);
        if (!cancelled) setSvgHtml(svg);
      } catch {
        if (!cancelled) setError(true);
      }
    }

    render();
    return () => {
      cancelled = true;
    };
  }, [diagram.code, diagram.id]);

  if (error) {
    return (
      <div className="bg-muted rounded-md p-4">
        <p className="text-xs font-semibold text-muted-foreground mb-2">
          {diagram.title} (render failed — raw code)
        </p>
        <pre className="text-xs font-mono text-muted-foreground whitespace-pre-wrap overflow-x-auto">
          {diagram.code}
        </pre>
      </div>
    );
  }

  if (!svgHtml) {
    return (
      <div className="flex items-center justify-center h-24 text-sm text-muted-foreground">
        Rendering diagram...
      </div>
    );
  }

  return (
    <div className="border border-border rounded-md p-4 bg-white">
      <p className="text-xs font-semibold text-muted-foreground mb-2">
        {diagram.title}
      </p>
      <div
        ref={containerRef}
        className="overflow-x-auto"
        dangerouslySetInnerHTML={{ __html: svgHtml }}
      />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Main component                                                     */
/* ------------------------------------------------------------------ */

interface ArchitectureOverviewProps {
  onSave?: () => void;
  onPendingChange?: () => void;
}

export function ArchitectureOverview({
  onSave,
  onPendingChange,
}: ArchitectureOverviewProps) {
  const [archData, setArchData] = useState<ArchitectureData | null>(null);
  const [loading, setLoading] = useState(true);

  // Collapsible state
  const [summaryOpen, setSummaryOpen] = useState(true);
  const [layerOpen, setLayerOpen] = useState<Record<number, boolean>>({});
  const [deployOpen, setDeployOpen] = useState(false);

  // Narrative editing (Sheet)
  const [editingLayer, setEditingLayer] = useState<ArchitectureLayerSection | null>(null);
  const [editDraft, setEditDraft] = useState({ narrative: "" });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetch("/api/architecture")
      .then((r) => r.json())
      .then((data: ArchitectureData) => {
        setArchData(data);
        const open: Record<number, boolean> = {};
        data.layers.forEach((l) => {
          open[l.layerNumber] = true;
        });
        setLayerOpen(open);
      })
      .catch(() => toast.error("Failed to load architecture"))
      .finally(() => setLoading(false));
  }, []);

  const handleOpenEdit = (layer: ArchitectureLayerSection) => {
    setEditingLayer(layer);
    setEditDraft({ narrative: layer.narrative });
  };

  const handleSave = async () => {
    if (!editingLayer) return;
    setSaving(true);
    try {
      const res = await fetch(
        `/api/architecture/layers/${editingLayer.layerNumber}`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ narrative: editDraft.narrative }),
        }
      );
      if (res.ok) {
        const result = await res.json();
        setArchData((prev) => {
          if (!prev) return prev;
          return {
            ...prev,
            layers: prev.layers.map((l) =>
              l.layerNumber === editingLayer.layerNumber ? result.updated : l
            ),
          };
        });
        setEditingLayer(null);
        toast.success(`Updated Layer ${editingLayer.layerNumber} narrative`);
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

  return (
    <div className="flex flex-col h-full">
      {/* Metadata Bar */}
      {archData?.metadata && (
        <div className="p-4 border-b border-border bg-white">
          <div className="flex items-center gap-3 flex-wrap">
            <Badge variant="outline" className="text-xs">
              {archData.metadata.cloudPlatform}
            </Badge>
            <Badge variant="outline" className="text-xs">
              {archData.metadata.architecturePattern}
            </Badge>
            <Badge
              variant="outline"
              className={cn(
                "text-xs",
                archData.metadata.status === "Draft"
                  ? "bg-amber-50 text-amber-700 border-amber-200"
                  : "bg-green-50 text-green-700 border-green-200"
              )}
            >
              {archData.metadata.status}
            </Badge>
            <span className="text-xs text-muted-foreground ml-auto">
              {archData.metadata.engagement} &middot; {archData.metadata.date}
            </span>
          </div>
        </div>
      )}

      {/* Scrollable Content */}
      <div className="flex-1 overflow-auto p-4 space-y-4">
        {loading ? (
          <div className="flex items-center justify-center h-32 text-sm text-muted-foreground">
            Loading architecture...
          </div>
        ) : !archData ? (
          <div className="flex items-center justify-center h-32 text-sm text-muted-foreground">
            No data found in 04-architecture.md
          </div>
        ) : (
          <>
            {/* Executive Summary */}
            <Collapsible open={summaryOpen} onOpenChange={setSummaryOpen}>
              <Card>
                <CollapsibleTrigger asChild>
                  <button
                    type="button"
                    className="flex items-center gap-2 w-full p-4 text-left hover:bg-muted/50 transition-colors"
                  >
                    {summaryOpen ? (
                      <ChevronDown className="w-4 h-4 text-muted-foreground" />
                    ) : (
                      <ChevronRight className="w-4 h-4 text-muted-foreground" />
                    )}
                    <span className="text-sm font-semibold text-foreground">
                      Executive Summary
                    </span>
                  </button>
                </CollapsibleTrigger>
                <CollapsibleContent>
                  <CardContent className="pt-0 pb-4 px-4">
                    <p className="text-sm text-muted-foreground whitespace-pre-wrap">
                      {archData.executiveSummary}
                    </p>
                  </CardContent>
                </CollapsibleContent>
              </Card>
            </Collapsible>

            {/* Layer Cards */}
            {archData.layers
              .sort((a, b) => a.layerNumber - b.layerNumber)
              .map((layer) => (
                <Collapsible
                  key={layer.layerNumber}
                  open={layerOpen[layer.layerNumber] ?? true}
                  onOpenChange={(open) =>
                    setLayerOpen((prev) => ({
                      ...prev,
                      [layer.layerNumber]: open,
                    }))
                  }
                >
                  <Card className="border-l-4 border-l-[#2563EB]">
                    <CollapsibleTrigger asChild>
                      <button
                        type="button"
                        className="flex items-center gap-2 w-full p-4 text-left hover:bg-muted/50 transition-colors group"
                      >
                        {layerOpen[layer.layerNumber] ? (
                          <ChevronDown className="w-4 h-4 text-muted-foreground" />
                        ) : (
                          <ChevronRight className="w-4 h-4 text-muted-foreground" />
                        )}
                        <Badge
                          variant="outline"
                          className="text-xs font-mono"
                        >
                          Layer {layer.layerNumber}
                        </Badge>
                        <span className="text-sm font-semibold text-foreground">
                          {layer.layer}
                        </span>
                        <Badge variant="outline" className="text-xs ml-auto mr-2">
                          {layer.techSelections.length} tech
                        </Badge>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          className="h-7 w-7 text-muted-foreground hover:text-[#2563EB] opacity-0 group-hover:opacity-100 transition-opacity"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleOpenEdit(layer);
                          }}
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </Button>
                      </button>
                    </CollapsibleTrigger>
                    <CollapsibleContent>
                      <CardContent className="pt-0 pb-4 px-4 space-y-4">
                        {/* Narrative */}
                        <p className="text-sm text-muted-foreground whitespace-pre-wrap">
                          {layer.narrative}
                        </p>

                        {/* Mermaid Diagram */}
                        {layer.diagram && (
                          <MermaidBlock diagram={layer.diagram} />
                        )}

                        {/* Tech Selection Badges */}
                        {layer.techSelections.length > 0 && (
                          <div className="flex flex-wrap gap-2">
                            {layer.techSelections.map((ts) => (
                              <Badge
                                key={ts.id}
                                variant="outline"
                                className="text-xs"
                              >
                                {ts.component}: {ts.selectedTechnology}
                              </Badge>
                            ))}
                          </div>
                        )}
                      </CardContent>
                    </CollapsibleContent>
                  </Card>
                </Collapsible>
              ))}

            {/* Deployment Notes */}
            {archData.deploymentNotes && (
              <Collapsible open={deployOpen} onOpenChange={setDeployOpen}>
                <Card>
                  <CollapsibleTrigger asChild>
                    <button
                      type="button"
                      className="flex items-center gap-2 w-full p-4 text-left hover:bg-muted/50 transition-colors"
                    >
                      {deployOpen ? (
                        <ChevronDown className="w-4 h-4 text-muted-foreground" />
                      ) : (
                        <ChevronRight className="w-4 h-4 text-muted-foreground" />
                      )}
                      <span className="text-sm font-semibold text-foreground">
                        Deployment Notes
                      </span>
                    </button>
                  </CollapsibleTrigger>
                  <CollapsibleContent>
                    <CardContent className="pt-0 pb-4 px-4 space-y-4">
                      <div>
                        <h4 className="text-xs font-semibold text-foreground uppercase tracking-wider mb-2">
                          Environments
                        </h4>
                        <p className="text-sm text-muted-foreground whitespace-pre-wrap">
                          {archData.deploymentNotes.environments}
                        </p>
                      </div>
                      <div>
                        <h4 className="text-xs font-semibold text-foreground uppercase tracking-wider mb-2">
                          Scaling Considerations
                        </h4>
                        <p className="text-sm text-muted-foreground whitespace-pre-wrap">
                          {archData.deploymentNotes.scalingConsiderations}
                        </p>
                      </div>
                      <div>
                        <h4 className="text-xs font-semibold text-foreground uppercase tracking-wider mb-2">
                          Cost Optimization
                        </h4>
                        <p className="text-sm text-muted-foreground whitespace-pre-wrap">
                          {archData.deploymentNotes.costOptimization}
                        </p>
                      </div>
                    </CardContent>
                  </CollapsibleContent>
                </Card>
              </Collapsible>
            )}
          </>
        )}
      </div>

      {/* Edit Sheet for Layer Narrative */}
      <Sheet
        open={editingLayer !== null}
        onOpenChange={(open) => !open && setEditingLayer(null)}
      >
        <SheetContent className="w-[400px] sm:w-[540px] overflow-y-auto">
          <SheetHeader>
            <SheetTitle>Edit Layer Narrative</SheetTitle>
            <SheetDescription>
              Layer {editingLayer?.layerNumber}: {editingLayer?.layer}.
              Changes are saved to disk and tracked in the audit log.
            </SheetDescription>
          </SheetHeader>
          {editingLayer && (
            <div className="mt-6 space-y-4">
              <div className="space-y-2">
                <Label>Layer</Label>
                <p className="text-sm text-muted-foreground">
                  Layer {editingLayer.layerNumber} — {editingLayer.layer}
                </p>
              </div>
              <div className="space-y-2">
                <Label>Narrative</Label>
                <Textarea
                  value={editDraft.narrative}
                  onChange={(e) =>
                    setEditDraft({ narrative: e.target.value })
                  }
                  rows={12}
                />
              </div>
            </div>
          )}
          <SheetFooter className="mt-6">
            <Button
              type="button"
              variant="outline"
              onClick={() => setEditingLayer(null)}
            >
              Cancel
            </Button>
            <Button
              type="button"
              className="bg-[#2563EB] hover:bg-[#1D4ED8] text-white"
              disabled={saving}
              onClick={handleSave}
            >
              {saving ? "Saving..." : "Save"}
            </Button>
          </SheetFooter>
        </SheetContent>
      </Sheet>
    </div>
  );
}
