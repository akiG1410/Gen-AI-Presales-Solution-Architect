"use client";

import { ExternalLink } from "lucide-react";
import type { CrossPhaseReference } from "@/lib/data";

interface SectionReferenceProps {
  reference: CrossPhaseReference;
  onPhaseNavigate?: (phase: number) => void;
}

export function SectionReference({ reference, onPhaseNavigate }: SectionReferenceProps) {
  return (
    <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 space-y-3">
      <p className="text-sm text-foreground whitespace-pre-wrap leading-relaxed">
        {reference.summary}
      </p>
      <button
        type="button"
        className="inline-flex items-center gap-1.5 text-sm text-blue-600 hover:text-blue-800 hover:underline"
        data-testid={`sp-ref-link-${reference.referencePhase}`}
        onClick={() => onPhaseNavigate?.(reference.referencePhase)}
      >
        <ExternalLink className="w-3.5 h-3.5" />
        {reference.referenceLabel}
      </button>
    </div>
  );
}
