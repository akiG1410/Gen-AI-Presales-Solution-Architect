"use client";

import { useState, useEffect } from "react";
import { cn } from "@/lib/utils";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type {
  ComponentMapping,
  SharedComponent,
  TechConstraint,
  AIPattern,
  Framework,
  ComponentMappingData,
} from "@/lib/data";

/* ------------------------------------------------------------------ */
/*  Constants                                                          */
/* ------------------------------------------------------------------ */

const PATTERN_COLORS: Record<AIPattern, { fill: string; badge: string }> = {
  "Prompt Engineering": {
    fill: "#6B7280",
    badge: "bg-gray-100 text-gray-700 border-gray-200",
  },
  RAG: {
    fill: "#2563EB",
    badge: "bg-blue-100 text-blue-700 border-blue-200",
  },
  "Fine-Tuning": {
    fill: "#7C3AED",
    badge: "bg-purple-100 text-purple-700 border-purple-200",
  },
  "Single Agent + Tools": {
    fill: "#D97706",
    badge: "bg-amber-100 text-amber-700 border-amber-200",
  },
  "Multi-Agent System": {
    fill: "#E11D48",
    badge: "bg-rose-100 text-rose-700 border-rose-200",
  },
  "Hybrid (RAG + Agents)": {
    fill: "#0D9488",
    badge: "bg-teal-100 text-teal-700 border-teal-200",
  },
};

/* ------------------------------------------------------------------ */
/*  SVG Donut Chart                                                    */
/* ------------------------------------------------------------------ */

interface DonutSlice {
  pattern: AIPattern;
  count: number;
  percentage: number;
}

function DonutChart({ slices }: { slices: DonutSlice[] }) {
  const size = 200;
  const cx = size / 2;
  const cy = size / 2;
  const outerRadius = 90;
  const innerRadius = 55;
  const total = slices.reduce((sum, s) => sum + s.count, 0);

  // Build arc paths
  let startAngle = -Math.PI / 2; // start from top
  const paths: { d: string; fill: string; pattern: AIPattern }[] = [];

  for (const slice of slices) {
    if (slice.count === 0) continue;
    const sweepAngle = (slice.count / total) * Math.PI * 2;
    const endAngle = startAngle + sweepAngle;

    // Outer arc
    const x1Outer = cx + outerRadius * Math.cos(startAngle);
    const y1Outer = cy + outerRadius * Math.sin(startAngle);
    const x2Outer = cx + outerRadius * Math.cos(endAngle);
    const y2Outer = cy + outerRadius * Math.sin(endAngle);

    // Inner arc (reversed)
    const x1Inner = cx + innerRadius * Math.cos(endAngle);
    const y1Inner = cy + innerRadius * Math.sin(endAngle);
    const x2Inner = cx + innerRadius * Math.cos(startAngle);
    const y2Inner = cy + innerRadius * Math.sin(startAngle);

    const largeArc = sweepAngle > Math.PI ? 1 : 0;

    const d = [
      `M ${x1Outer} ${y1Outer}`,
      `A ${outerRadius} ${outerRadius} 0 ${largeArc} 1 ${x2Outer} ${y2Outer}`,
      `L ${x1Inner} ${y1Inner}`,
      `A ${innerRadius} ${innerRadius} 0 ${largeArc} 0 ${x2Inner} ${y2Inner}`,
      "Z",
    ].join(" ");

    paths.push({ d, fill: PATTERN_COLORS[slice.pattern].fill, pattern: slice.pattern });
    startAngle = endAngle;
  }

  return (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${size} ${size}`}
      className="mx-auto"
      data-testid="donut-chart"
    >
      {paths.map((p) => (
        <path key={p.pattern} d={p.d} fill={p.fill} stroke="white" strokeWidth="2" />
      ))}
      {/* Center text */}
      <text
        x={cx}
        y={cy - 6}
        textAnchor="middle"
        className="text-2xl font-bold fill-foreground"
        fontSize="24"
        fontWeight="700"
      >
        {total}
      </text>
      <text
        x={cx}
        y={cy + 14}
        textAnchor="middle"
        className="fill-muted-foreground"
        fontSize="11"
      >
        mappings
      </text>
    </svg>
  );
}

/* ------------------------------------------------------------------ */
/*  Stat Card                                                          */
/* ------------------------------------------------------------------ */

function StatCard({
  label,
  value,
  color,
}: {
  label: string;
  value: string | number;
  color?: string;
}) {
  return (
    <Card>
      <CardContent className="p-4">
        <p className="text-sm text-muted-foreground">{label}</p>
        <p className={cn("text-2xl font-bold", color ?? "text-foreground")}>{value}</p>
      </CardContent>
    </Card>
  );
}

/* ------------------------------------------------------------------ */
/*  Framework Bar                                                      */
/* ------------------------------------------------------------------ */

function FrameworkBar({
  framework,
  count,
  maxCount,
}: {
  framework: string;
  count: number;
  maxCount: number;
}) {
  const pct = maxCount > 0 ? (count / maxCount) * 100 : 0;
  return (
    <div className="flex items-center gap-3">
      <span className="text-xs text-muted-foreground w-32 truncate text-right">
        {framework}
      </span>
      <div className="flex-1 h-5 bg-muted rounded-full overflow-hidden">
        <div
          className="h-full bg-[#2563EB] rounded-full transition-all"
          style={{ width: `${pct}%` }}
        />
      </div>
      <span className="text-xs font-medium text-foreground w-6 text-right">{count}</span>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Main component                                                     */
/* ------------------------------------------------------------------ */

export function PatternDistribution() {
  const [mappings, setMappings] = useState<ComponentMapping[]>([]);
  const [sharedComponents, setSharedComponents] = useState<SharedComponent[]>([]);
  const [techConstraints, setTechConstraints] = useState<TechConstraint[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/component-mappings")
      .then((r) => r.json())
      .then((data: ComponentMappingData) => {
        setMappings(data.mappings);
        setSharedComponents(data.sharedComponents);
        setTechConstraints(data.techConstraints);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-32 text-sm text-muted-foreground">
        Loading pattern distribution...
      </div>
    );
  }

  if (mappings.length === 0) {
    return (
      <div className="flex items-center justify-center h-32 text-sm text-muted-foreground">
        No data found in 03-component-mapping.md
      </div>
    );
  }

  // Pattern distribution
  const patternCounts = new Map<AIPattern, number>();
  const patternUseCases = new Map<AIPattern, string[]>();
  for (const m of mappings) {
    patternCounts.set(m.aiPattern, (patternCounts.get(m.aiPattern) ?? 0) + 1);
    const cases = patternUseCases.get(m.aiPattern) ?? [];
    cases.push(m.useCase);
    patternUseCases.set(m.aiPattern, cases);
  }

  const donutSlices: DonutSlice[] = Array.from(patternCounts.entries())
    .sort((a, b) => b[1] - a[1])
    .map(([pattern, count]) => ({
      pattern,
      count,
      percentage: Math.round((count / mappings.length) * 100),
    }));

  // Framework distribution
  const frameworkCounts = new Map<string, number>();
  for (const m of mappings) {
    frameworkCounts.set(m.framework, (frameworkCounts.get(m.framework) ?? 0) + 1);
  }
  const frameworkEntries = Array.from(frameworkCounts.entries()).sort(
    (a, b) => b[1] - a[1]
  );
  const maxFrameworkCount = frameworkEntries.length > 0 ? frameworkEntries[0][1] : 0;

  // Stats
  const uniquePatterns = new Set(mappings.map((m) => m.aiPattern));
  const sharedCount = mappings.filter((m) => m.shared).length;

  return (
    <div className="flex flex-col h-full overflow-auto">
      {/* Stats Cards */}
      <div className="p-4 border-b border-border bg-white">
        <div className="grid grid-cols-4 gap-4">
          <StatCard label="Total Mappings" value={mappings.length} color="text-[#2563EB]" />
          <StatCard label="AI Patterns Used" value={uniquePatterns.size} />
          <StatCard label="Shared Components" value={sharedComponents.length} />
          <StatCard label="Tech Constraints" value={techConstraints.length} />
        </div>
      </div>

      {/* Charts Area */}
      <div className="flex-1 p-4">
        <div className="grid grid-cols-2 gap-6">
          {/* Left: Donut Chart + Pattern Breakdown */}
          <Card>
            <CardContent className="p-6">
              <h3 className="text-sm font-semibold text-foreground mb-4">
                AI Pattern Distribution
              </h3>

              <DonutChart slices={donutSlices} />

              {/* Pattern breakdown list */}
              <div className="mt-6 space-y-3">
                {donutSlices.map((slice) => (
                  <div key={slice.pattern} className="space-y-1">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span
                          className="inline-block w-3 h-3 rounded-sm"
                          style={{
                            backgroundColor: PATTERN_COLORS[slice.pattern].fill,
                          }}
                        />
                        <Badge
                          variant="outline"
                          className={cn(
                            "text-xs font-medium",
                            PATTERN_COLORS[slice.pattern].badge
                          )}
                        >
                          {slice.pattern}
                        </Badge>
                      </div>
                      <span className="text-xs font-medium text-foreground">
                        {slice.count} ({slice.percentage}%)
                      </span>
                    </div>
                    <p className="text-xs text-muted-foreground pl-5">
                      {patternUseCases.get(slice.pattern)?.join(", ")}
                    </p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Right: Framework Distribution + Extra stats */}
          <div className="space-y-6">
            <Card>
              <CardContent className="p-6">
                <h3 className="text-sm font-semibold text-foreground mb-4">
                  Framework Distribution
                </h3>
                <div className="space-y-3">
                  {frameworkEntries.map(([framework, count]) => (
                    <FrameworkBar
                      key={framework}
                      framework={framework}
                      count={count}
                      maxCount={maxFrameworkCount}
                    />
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <h3 className="text-sm font-semibold text-foreground mb-4">
                  Architecture Coverage
                </h3>
                <div className="space-y-2">
                  {(() => {
                    const layerCounts = new Map<string, number>();
                    for (const m of mappings) {
                      for (const layer of m.architectureLayers) {
                        layerCounts.set(layer, (layerCounts.get(layer) ?? 0) + 1);
                      }
                    }
                    const maxLayer = Math.max(...layerCounts.values(), 1);
                    return Array.from(layerCounts.entries())
                      .sort((a, b) => b[1] - a[1])
                      .map(([layer, count]) => (
                        <div key={layer} className="flex items-center gap-3">
                          <span className="text-xs text-muted-foreground w-24 text-right">
                            {layer}
                          </span>
                          <div className="flex-1 h-4 bg-muted rounded-full overflow-hidden">
                            <div
                              className="h-full bg-[#2563EB]/60 rounded-full"
                              style={{
                                width: `${(count / maxLayer) * 100}%`,
                              }}
                            />
                          </div>
                          <span className="text-xs font-medium text-foreground w-6 text-right">
                            {count}
                          </span>
                        </div>
                      ));
                  })()}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <h3 className="text-sm font-semibold text-foreground mb-3">
                  Quick Stats
                </h3>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Shared components</span>
                    <span className="font-medium">
                      {sharedCount} of {mappings.length} mappings
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Discount-eligible</span>
                    <span className="font-medium">
                      {sharedComponents.filter((sc) => sc.discountEligible).length} of{" "}
                      {sharedComponents.length} components
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Active constraints</span>
                    <span className="font-medium">{techConstraints.length}</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
