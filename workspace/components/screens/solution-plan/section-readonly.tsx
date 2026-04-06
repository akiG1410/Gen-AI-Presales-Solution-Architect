"use client";

import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import type { RiskEntry, RACIActivity } from "@/lib/data";

interface SectionReadonlyProps {
  sectionNumber: 11 | 12;
  risks?: RiskEntry[];
  raci?: RACIActivity[];
}

const RISK_STATUS_STYLES: Record<string, string> = {
  Active: "bg-red-100 text-red-700 border-red-200",
  Monitoring: "bg-amber-100 text-amber-700 border-amber-200",
  Mitigated: "bg-green-100 text-green-700 border-green-200",
  Closed: "bg-gray-100 text-gray-500 border-gray-200",
};

function RiskTable({ risks }: { risks: RiskEntry[] }) {
  if (risks.length === 0) return <p className="text-sm text-muted-foreground">No risks recorded.</p>;

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b">
            <th className="text-left p-2 text-xs font-medium text-muted-foreground">ID</th>
            <th className="text-left p-2 text-xs font-medium text-muted-foreground">Description</th>
            <th className="text-left p-2 text-xs font-medium text-muted-foreground">Category</th>
            <th className="text-center p-2 text-xs font-medium text-muted-foreground">P</th>
            <th className="text-center p-2 text-xs font-medium text-muted-foreground">I</th>
            <th className="text-center p-2 text-xs font-medium text-muted-foreground">Score</th>
            <th className="text-left p-2 text-xs font-medium text-muted-foreground">Mitigation</th>
            <th className="text-left p-2 text-xs font-medium text-muted-foreground">Owner</th>
            <th className="text-left p-2 text-xs font-medium text-muted-foreground">Status</th>
          </tr>
        </thead>
        <tbody>
          {risks.map((r) => (
            <tr key={r.id} className="border-b last:border-0">
              <td className="p-2 font-mono text-xs">{r.id}</td>
              <td className="p-2 max-w-xs">{r.description}</td>
              <td className="p-2">{r.category}</td>
              <td className="p-2 text-center">{r.probability}</td>
              <td className="p-2 text-center">{r.impact}</td>
              <td className="p-2 text-center font-semibold">{r.score}</td>
              <td className="p-2 max-w-xs">{r.mitigation}</td>
              <td className="p-2">{r.owner}</td>
              <td className="p-2">
                <Badge variant="outline" className={cn("text-xs", RISK_STATUS_STYLES[r.status] ?? "")}>
                  {r.status}
                </Badge>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function RACITable({ raci }: { raci: RACIActivity[] }) {
  if (raci.length === 0) return <p className="text-sm text-muted-foreground">No RACI entries.</p>;

  const roles = Object.keys(raci[0].assignments);

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b">
            <th className="text-left p-2 text-xs font-medium text-muted-foreground">Phase</th>
            <th className="text-left p-2 text-xs font-medium text-muted-foreground">Activity</th>
            {roles.map((role) => (
              <th key={role} className="text-center p-2 text-xs font-medium text-muted-foreground whitespace-nowrap">
                {role}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {raci.map((entry, i) => (
            <tr key={i} className="border-b last:border-0">
              <td className="p-2 text-xs">{entry.phase}</td>
              <td className="p-2">{entry.activity}</td>
              {roles.map((role) => (
                <td key={role} className="p-2 text-center font-mono text-xs">
                  {entry.assignments[role] || "—"}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function SectionReadonly({ sectionNumber, risks, raci }: SectionReadonlyProps) {
  return (
    <div className="space-y-3">
      <Badge variant="outline" className="bg-amber-50 text-amber-700 border-amber-200 text-xs">
        Coming in Block 7B
      </Badge>
      {sectionNumber === 11 && risks && <RiskTable risks={risks} />}
      {sectionNumber === 12 && raci && <RACITable raci={raci} />}
    </div>
  );
}
