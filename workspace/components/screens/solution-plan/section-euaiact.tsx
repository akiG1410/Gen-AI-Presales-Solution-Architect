"use client";

import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import type { EUAIActEntry } from "@/lib/data";

interface SectionEUAIActProps {
  entries: EUAIActEntry[];
}

const STATUS_STYLES: Record<string, string> = {
  Addressed: "bg-green-100 text-green-700 border-green-200",
  Partial: "bg-amber-100 text-amber-700 border-amber-200",
  "Not Addressed": "bg-red-100 text-red-700 border-red-200",
};

export function SectionEUAIAct({ entries }: SectionEUAIActProps) {
  if (entries.length === 0) {
    return <p className="text-sm text-muted-foreground">No EU AI Act entries.</p>;
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b">
            <th className="text-left p-2 text-xs font-medium text-muted-foreground">SP Section</th>
            <th className="text-left p-2 text-xs font-medium text-muted-foreground">Touchpoint</th>
            <th className="text-left p-2 text-xs font-medium text-muted-foreground">Status</th>
          </tr>
        </thead>
        <tbody>
          {entries.map((entry, i) => (
            <tr key={i} className="border-b last:border-0">
              <td className="p-2 font-mono text-xs">{entry.spSection}</td>
              <td className="p-2">{entry.touchpoint}</td>
              <td className="p-2">
                <Badge variant="outline" className={cn("text-xs font-medium", STATUS_STYLES[entry.status] ?? "")}>
                  {entry.status}
                </Badge>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
