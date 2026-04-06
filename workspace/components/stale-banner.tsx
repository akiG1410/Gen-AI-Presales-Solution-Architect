"use client";

import { AlertTriangle, RefreshCw, X } from "lucide-react";
import { Button } from "@/components/ui/button";

interface StaleBannerProps {
  onRefresh: () => void;
  onDismiss: () => void;
}

export function StaleBanner({ onRefresh, onDismiss }: StaleBannerProps) {
  return (
    <div className="flex items-center justify-between px-4 py-2 bg-amber-50 border-b border-amber-200 text-amber-800 text-sm shrink-0">
      <div className="flex items-center gap-2">
        <AlertTriangle className="w-4 h-4 text-amber-600 flex-shrink-0" />
        <span>Agent output has been updated. Reload to see the latest data.</span>
      </div>
      <div className="flex items-center gap-2">
        <Button
          type="button"
          size="sm"
          variant="outline"
          className="h-7 border-amber-300 bg-white hover:bg-amber-50 text-amber-800 text-xs"
          onClick={onRefresh}
        >
          <RefreshCw className="w-3.5 h-3.5 mr-1.5" />
          Reload
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="h-7 w-7 text-amber-600 hover:text-amber-800 hover:bg-amber-100"
          onClick={onDismiss}
        >
          <X className="w-3.5 h-3.5" />
        </Button>
      </div>
    </div>
  );
}
