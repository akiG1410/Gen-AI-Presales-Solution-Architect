"use client";

import { useState, useEffect, useCallback } from "react";
import { toast } from "sonner";
import { CheckCircle2, AlertTriangle, XCircle, Download, RefreshCw, Loader2 } from "lucide-react";
import type { QAReport, QACheckResult, QACategory } from "@/lib/data";

interface ReviewExportProps {
  onSave?: () => void;
  onPendingChange?: () => void;
}

const CATEGORY_LABELS: Record<QACategory, string> = {
  completeness: "Completeness",
  consistency: "Consistency",
  "cross-reference": "Cross-Reference",
  compliance: "Compliance",
};

const CATEGORY_ORDER: QACategory[] = ["completeness", "consistency", "cross-reference", "compliance"];

function StatusIcon({ status }: { status: string }) {
  if (status === "pass") return <CheckCircle2 className="h-4 w-4 text-green-600 shrink-0" />;
  if (status === "warn") return <AlertTriangle className="h-4 w-4 text-amber-600 shrink-0" />;
  return <XCircle className="h-4 w-4 text-red-600 shrink-0" />;
}

function categoryBorderColor(checks: QACheckResult[]): string {
  if (checks.some((c) => c.status === "fail")) return "border-red-400";
  if (checks.some((c) => c.status === "warn")) return "border-amber-400";
  return "border-green-400";
}

function categorySummary(checks: QACheckResult[]): string {
  const pass = checks.filter((c) => c.status === "pass").length;
  return `${pass}/${checks.length} pass`;
}

export function ReviewExport({ onSave, onPendingChange }: ReviewExportProps) {
  const [qaReport, setQaReport] = useState<QAReport | null>(null);
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);

  const runQA = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/solution-plan/qa");
      if (!res.ok) throw new Error("QA check failed");
      const data: QAReport = await res.json();
      setQaReport(data);
    } catch {
      toast.error("Failed to run QA checks");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    runQA();
  }, [runQA]);

  const handleExport = async () => {
    setExporting(true);
    try {
      const res = await fetch("/api/solution-plan/export");
      if (!res.ok) throw new Error("Export failed");
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      // Extract filename from Content-Disposition or use default
      const disposition = res.headers.get("Content-Disposition");
      const match = disposition?.match(/filename="(.+)"/);
      a.download = match?.[1] ?? "Solution-Plan.docx";
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      toast.success("DOCX exported successfully");
    } catch {
      toast.error("Failed to export DOCX");
    } finally {
      setExporting(false);
    }
  };

  if (loading && !qaReport) {
    return (
      <div className="flex items-center justify-center h-full">
        <Loader2 className="h-5 w-5 animate-spin text-muted-foreground mr-2" />
        <p className="text-sm text-muted-foreground">Running QA checks…</p>
      </div>
    );
  }

  const grouped = new Map<QACategory, QACheckResult[]>();
  for (const cat of CATEGORY_ORDER) {
    grouped.set(cat, qaReport?.checks.filter((c) => c.category === cat) ?? []);
  }

  return (
    <div className="h-full overflow-y-auto" data-testid="qa-report">
      <div className="p-6 space-y-8 max-w-4xl">
        {/* ── Zone A: QA Checker ──────────────────────────────── */}
        <section>
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-lg font-semibold">Proposal QA Checker</h2>
              <p className="text-sm text-muted-foreground">
                Automated quality validation across all phase outputs.
              </p>
            </div>
            <button
              onClick={runQA}
              disabled={loading}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-sm border rounded-md hover:bg-muted transition-colors disabled:opacity-50"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
              Re-run QA
            </button>
          </div>

          {/* Summary Bar */}
          {qaReport && (
            <div className="flex items-center gap-4 mb-6" data-testid="qa-summary">
              {/* Overall status */}
              <div
                className={`flex items-center gap-2 px-3 py-2 rounded-lg ${
                  qaReport.overallStatus === "pass"
                    ? "bg-green-50 text-green-700"
                    : qaReport.overallStatus === "warn"
                      ? "bg-amber-50 text-amber-700"
                      : "bg-red-50 text-red-700"
                }`}
                data-testid="qa-overall-status"
              >
                <StatusIcon status={qaReport.overallStatus} />
                <span className="text-sm font-medium capitalize">{qaReport.overallStatus}</span>
              </div>

              <div className="flex items-center gap-3 text-sm">
                <span className="inline-flex items-center gap-1 text-green-700">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  <span data-testid="qa-pass-count">{qaReport.summary.pass}</span> pass
                </span>
                <span className="inline-flex items-center gap-1 text-amber-700">
                  <AlertTriangle className="h-3.5 w-3.5" />
                  <span data-testid="qa-warn-count">{qaReport.summary.warn}</span> warn
                </span>
                <span className="inline-flex items-center gap-1 text-red-700">
                  <XCircle className="h-3.5 w-3.5" />
                  <span data-testid="qa-fail-count">{qaReport.summary.fail}</span> fail
                </span>
              </div>
            </div>
          )}

          {/* Category Groups */}
          <div className="space-y-4">
            {CATEGORY_ORDER.map((cat) => {
              const checks = grouped.get(cat) ?? [];
              if (checks.length === 0) return null;
              return (
                <div
                  key={cat}
                  className={`border-l-4 ${categoryBorderColor(checks)} rounded-lg bg-card p-4`}
                  data-testid={`qa-category-${cat}`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="text-sm font-semibold">{CATEGORY_LABELS[cat]}</h3>
                    <span className="text-xs text-muted-foreground">{categorySummary(checks)}</span>
                  </div>
                  <div className="space-y-2">
                    {checks.map((check) => (
                      <div
                        key={check.id}
                        className="flex items-start gap-2"
                        data-testid={`qa-check-${check.id}`}
                      >
                        <StatusIcon status={check.status} />
                        <div className="min-w-0">
                          <p className="text-sm">{check.check}</p>
                          <p className="text-xs text-muted-foreground">{check.details}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* ── Zone B: Export Controls ─────────────────────────── */}
        <section className="border-t pt-6">
          <div className="mb-4">
            <h2 className="text-lg font-semibold">Document Export</h2>
            <p className="text-sm text-muted-foreground">
              Export the full 14-section Solution Plan as a formatted DOCX document.
            </p>
          </div>

          {qaReport && qaReport.summary.fail > 0 && (
            <div className="flex items-start gap-2 p-3 mb-4 rounded-lg bg-amber-50 border border-amber-200 text-amber-800 text-sm">
              <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
              <p>QA checks have failures. You may still export, but review the issues above first.</p>
            </div>
          )}

          <button
            onClick={handleExport}
            disabled={exporting}
            className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-md hover:bg-blue-700 transition-colors disabled:opacity-50"
            data-testid="export-docx"
          >
            {exporting ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Download className="h-4 w-4" />
            )}
            {exporting ? "Exporting…" : "Export DOCX"}
          </button>
        </section>
      </div>
    </div>
  );
}
