"use client";

import { useEffect, useState } from "react";
import { cn, cleanSaName } from "@/lib/utils";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { AlertTriangle } from "lucide-react";
import type { EngagementContext } from "@/lib/parsers/engagement-context";

interface PhaseStatus {
  number: number;
  name: string;
  status: "complete" | "in-progress" | "not-started";
  mvp: boolean;
}

const DISABLED_PHASES = new Set([0]);

const PHASE_DESCRIPTIONS: Record<number, string> = {
  0: "Engagement Setup — Automatically populated when a new deal is created via the PSA agent.",
};

interface AppSidebarProps {
  className?: string;
  stalePhases?: number[];
  activePhase?: number;
  onPhaseChange?: (phase: number) => void;
}

export function AppSidebar({ className, stalePhases = [], activePhase, onPhaseChange }: AppSidebarProps) {
  const [engagement, setEngagement] = useState<EngagementContext | null>(null);
  const [phases, setPhases] = useState<PhaseStatus[]>([]);

  useEffect(() => {
    fetch("/api/engagement")
      .then((r) => r.ok ? r.json() : null)
      .then(setEngagement)
      .catch(() => null);

    fetch("/api/phase-status")
      .then((r) => r.ok ? r.json() : null)
      .then((data) => data?.phases && setPhases(data.phases))
      .catch(() => null);
  }, []);

  const dealLabel = engagement
    ? `${engagement.client} — ${engagement.opportunity}`
    : "Loading…";

  // FIX #44 — Compute active phase from data
  const activePhaseNumber = (() => {
    const eligible = phases.filter(
      (p) => !DISABLED_PHASES.has(p.number) && (p.status === "complete" || p.status === "in-progress")
    );
    if (eligible.length === 0) return 1; // fallback
    return Math.max(...eligible.map((p) => p.number));
  })();

  const resolvedActivePhase = activePhase ?? activePhaseNumber;

  // FIX #45 — Phase click handler
  const handlePhaseClick = (phase: PhaseStatus) => {
    const disabled = DISABLED_PHASES.has(phase.number);
    if (disabled || phase.number === resolvedActivePhase) return;

    // Phases 1 & 2 are navigable
    if ((phase.number === 1 || phase.number === 2 || phase.number === 3 || phase.number === 4 || phase.number === 5 || phase.number === 6 || phase.number === 7) && onPhaseChange) {
      onPhaseChange(phase.number);
      return;
    }

    toast.info(
      `Phase ${phase.number}: ${phase.name} — No output yet. Run psa-strategize in Claude Code to generate.`
    );
  };

  return (
    <TooltipProvider>
      <aside
        className={cn(
          "w-60 bg-white border-r border-border flex flex-col h-full",
          className
        )}
      >
        {/* Deal Header */}
        <div className="p-4 border-b border-border">
          <div className="flex items-center gap-2 mb-2">
            <span className="w-2 h-2 rounded-full bg-[#16A34A] flex-shrink-0" />
            <h1 className="font-semibold text-sm text-foreground leading-tight line-clamp-2">
              {dealLabel}
            </h1>
          </div>
          {engagement?.industry && (
            <Badge
              variant="secondary"
              className="text-xs font-medium bg-muted text-muted-foreground"
            >
              {engagement.industry}
            </Badge>
          )}
        </div>

        {/* Phase Navigation */}
        <nav className="flex-1 p-4 overflow-y-auto">
          <h2 className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-3">
            Phases
          </h2>
          {phases.length === 0 ? (
            <p className="text-xs text-muted-foreground">Loading…</p>
          ) : (
            <ul className="space-y-1">
              {phases.map((phase) => {
                const disabled = DISABLED_PHASES.has(phase.number);
                const active = phase.number === resolvedActivePhase;

                const phaseContent = (
                  <div
                    className={cn(
                      "flex items-center gap-3 px-3 py-2 rounded-md text-sm transition-colors",
                      disabled
                        ? "opacity-50 cursor-default"
                        : active
                        ? "bg-[#2563EB]/10 text-foreground"
                        : "text-muted-foreground cursor-pointer hover:bg-muted/50"
                    )}
                    onClick={() => handlePhaseClick(phase)}
                    role={!disabled && !active ? "button" : undefined}
                  >
                    <span
                      className={cn(
                        "w-3 h-3 rounded-full border-2 flex-shrink-0",
                        disabled
                          ? "border-gray-300 bg-transparent"
                          : active
                          ? "bg-[#16A34A] border-[#16A34A]"
                          : phase.status === "complete"
                          ? "bg-[#16A34A] border-[#16A34A]"
                          : phase.status === "in-progress"
                          ? "border-[#2563EB] bg-[#2563EB]/20"
                          : "border-border bg-transparent"
                      )}
                    />
                    <div className="flex flex-col flex-1 min-w-0">
                      <span className={cn("text-xs", disabled ? "text-gray-400" : "text-muted-foreground")}>
                        Phase {phase.number}
                      </span>
                      <span className={cn("font-medium text-sm leading-tight", disabled && "text-gray-400")}>
                        {phase.name}
                      </span>
                    </div>
                    {disabled && (
                      <span className="text-[10px] text-gray-400 whitespace-nowrap">
                        Coming Soon
                      </span>
                    )}
                    {!disabled && stalePhases.includes(phase.number) && (
                      <AlertTriangle
                        className="w-3.5 h-3.5 text-amber-500 flex-shrink-0"
                        title="Upstream phase re-ran — data may be outdated"
                      />
                    )}
                  </div>
                );

                return (
                  <li key={phase.number}>
                    {disabled ? (
                      <Tooltip>
                        <TooltipTrigger asChild>
                          {phaseContent}
                        </TooltipTrigger>
                        <TooltipContent side="right" className="max-w-xs">
                          <p className="text-xs">{PHASE_DESCRIPTIONS[phase.number]}</p>
                        </TooltipContent>
                      </Tooltip>
                    ) : (
                      phaseContent
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </nav>

        {/* Footer */}
        {engagement?.date && (
          <div className="p-4 border-t border-border">
            <div className="text-xs text-muted-foreground">
              <p>Date: {engagement.date}</p>
              {engagement.sa && <p className="mt-1">SA: {cleanSaName(engagement.sa)}</p>}
            </div>
          </div>
        )}
      </aside>
    </TooltipProvider>
  );
}
