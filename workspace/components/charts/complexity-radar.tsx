"use client";

import type { ComplexityScore } from "@/lib/data";

interface ComplexityRadarProps {
  scores: ComplexityScore[];
  size?: number;
  className?: string;
}

const MAX_SCORE = 4;
const GRID_RINGS = [1, 2, 3, 4];

export function ComplexityRadar({
  scores,
  size = 380,
  className,
}: ComplexityRadarProps) {
  const n = scores.length;
  if (n === 0) return null;

  const cx = size / 2;
  const cy = size / 2;
  const maxR = size / 2 - 60;
  const angleStep = (2 * Math.PI) / n;

  const pointAt = (index: number, radius: number) => {
    const angle = -Math.PI / 2 + index * angleStep;
    return {
      x: cx + radius * Math.cos(angle),
      y: cy + radius * Math.sin(angle),
    };
  };

  // Build grid ring polygons
  const ringPaths = GRID_RINGS.map((ring) => {
    const r = (ring / MAX_SCORE) * maxR;
    const pts = Array.from({ length: n }, (_, i) => {
      const p = pointAt(i, r);
      return `${p.x},${p.y}`;
    }).join(" ");
    return pts;
  });

  // Build axis lines
  const axes = Array.from({ length: n }, (_, i) => {
    const outer = pointAt(i, maxR);
    return { x1: cx, y1: cy, x2: outer.x, y2: outer.y };
  });

  // Data polygon
  const dataPoints = scores.map((s, i) => {
    const r = (s.score / MAX_SCORE) * maxR;
    return pointAt(i, r);
  });
  const dataPath = dataPoints.map((p) => `${p.x},${p.y}`).join(" ");

  // Labels
  const labelOffset = 18;
  const labels = scores.map((s, i) => {
    const p = pointAt(i, maxR + labelOffset);
    const angle = -Math.PI / 2 + i * angleStep;
    const deg = (angle * 180) / Math.PI;

    let textAnchor: "start" | "middle" | "end" = "middle";
    if (deg > -80 && deg < 80) textAnchor = "middle"; // top
    else if (deg >= 80 && deg <= 100) textAnchor = "start"; // right-ish
    else if (deg > 100 && deg < 180) textAnchor = "start";
    else if (deg >= 180 || deg <= -170) textAnchor = "middle"; // bottom
    else if (deg < -100) textAnchor = "end";
    else if (deg >= -100 && deg <= -80) textAnchor = "end";

    // Simpler approach: left half = end, right half = start, top/bottom = middle
    const normDeg = ((deg % 360) + 360) % 360;
    if (normDeg > 350 || normDeg < 10) textAnchor = "middle";
    else if (normDeg >= 170 && normDeg <= 190) textAnchor = "middle";
    else if (normDeg >= 10 && normDeg < 170) textAnchor = "start";
    else textAnchor = "end";

    return {
      x: p.x,
      y: p.y,
      text: s.dimension,
      score: s.score,
      textAnchor,
    };
  });

  return (
    <svg
      viewBox={`0 0 ${size} ${size}`}
      className={className}
      role="img"
      aria-label="Complexity radar chart"
    >
      {/* Grid rings */}
      {ringPaths.map((pts, i) => (
        <polygon
          key={`ring-${i}`}
          points={pts}
          fill="none"
          stroke="#e5e7eb"
          strokeWidth="1"
        />
      ))}

      {/* Axis lines */}
      {axes.map((a, i) => (
        <line
          key={`axis-${i}`}
          x1={a.x1}
          y1={a.y1}
          x2={a.x2}
          y2={a.y2}
          stroke="#e5e7eb"
          strokeWidth="1"
        />
      ))}

      {/* Ring score labels (small, at top axis) */}
      {GRID_RINGS.map((ring) => {
        const r = (ring / MAX_SCORE) * maxR;
        return (
          <text
            key={`rlabel-${ring}`}
            x={cx + 4}
            y={cy - r - 2}
            fontSize="9"
            fill="#9ca3af"
            textAnchor="start"
          >
            {ring}
          </text>
        );
      })}

      {/* Data polygon */}
      <polygon
        points={dataPath}
        fill="rgba(37,99,235,0.15)"
        stroke="#2563EB"
        strokeWidth="2"
        data-testid="radar-polygon"
      />

      {/* Score dots */}
      {dataPoints.map((p, i) => (
        <circle
          key={`dot-${i}`}
          cx={p.x}
          cy={p.y}
          r="5"
          fill="#2563EB"
          data-testid={`radar-dot-${i}`}
        />
      ))}

      {/* Axis labels */}
      {labels.map((l, i) => (
        <text
          key={`label-${i}`}
          x={l.x}
          y={l.y}
          fontSize="11"
          fontWeight="500"
          fill="#374151"
          textAnchor={l.textAnchor}
          dominantBaseline="central"
          data-testid={`radar-label-${i}`}
        >
          {l.text}
        </text>
      ))}
    </svg>
  );
}
