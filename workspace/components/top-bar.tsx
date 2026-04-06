"use client";

import { useEffect, useState } from "react";
import { cn, cleanSaName } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Save, Bell, Settings, HelpCircle, Loader2, Check, AlertTriangle, Sun, Moon } from "lucide-react";
import { useTheme } from "next-themes";
import type { EngagementContext } from "@/lib/parsers/engagement-context";

interface TopBarProps {
  className?: string;
  pendingChanges?: number;
  onSave?: () => Promise<void>;
}

function relativeTime(iso: string | null): string {
  if (!iso) return "never";
  const diffMs = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  return `${Math.floor(hours / 24)}d ago`;
}

export function TopBar({ className, pendingChanges = 0, onSave }: TopBarProps) {
  const [engagement, setEngagement] = useState<EngagementContext | null>(null);
  const [lastRun, setLastRun] = useState<string | null>(null);
  const [saveState, setSaveState] = useState<"idle" | "saving" | "success" | "error">("idle");
  const { setTheme } = useTheme();

  const handleSave = async () => {
    if (!onSave || pendingChanges === 0) return;
    setSaveState("saving");
    try {
      await onSave();
      setSaveState("success");
      setTimeout(() => setSaveState("idle"), 2000);
    } catch {
      setSaveState("error");
      setTimeout(() => setSaveState("idle"), 3000);
    }
  };

  useEffect(() => {
    fetch("/api/engagement")
      .then((r) => r.ok ? r.json() : null)
      .then(setEngagement)
      .catch(() => null);

    fetch("/api/phase-status")
      .then((r) => r.ok ? r.json() : null)
      .then((data) => data?.lastRun && setLastRun(data.lastRun))
      .catch(() => null);
  }, []);

  const dealLabel = engagement
    ? `${engagement.client} — ${engagement.opportunity}`
    : "Loading\u2026";

  return (
    <header
      className={cn(
        "h-14 bg-white border-b border-border flex items-center justify-between px-4",
        className
      )}
    >
      {/* Left — Breadcrumb */}
      <div className="flex items-center gap-2 min-w-0">
        <span className="text-sm text-muted-foreground shrink-0">PSA Workspace</span>
        <span className="text-muted-foreground shrink-0">/</span>
        <span className="text-sm font-medium text-foreground truncate">
          {dealLabel}
        </span>
      </div>

      {/* Right — Actions */}
      <div className="flex items-center gap-2 shrink-0">
        <span className="text-xs text-muted-foreground mr-3">
          Last run: {relativeTime(lastRun)}
        </span>

        <Button
          type="button"
          size="sm"
          className={cn(
            "font-medium text-white",
            saveState === "success" ? "bg-green-600 hover:bg-green-700" :
            saveState === "error" ? "bg-red-600 hover:bg-red-700" :
            "bg-[#2563EB] hover:bg-[#1D4ED8]"
          )}
          disabled={pendingChanges === 0 && saveState === "idle"}
          onClick={handleSave}
        >
          {saveState === "saving" ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              Saving...
            </>
          ) : saveState === "success" ? (
            <>
              <Check className="w-4 h-4 mr-2" />
              Saved
            </>
          ) : saveState === "error" ? (
            <>
              <AlertTriangle className="w-4 h-4 mr-2" />
              Save failed — retry
            </>
          ) : (
            <>
              <Save className="w-4 h-4 mr-2" />
              {pendingChanges > 0 ? `Save (${pendingChanges} changes)` : "Saved"}
            </>
          )}
        </Button>

        <div className="w-px h-6 bg-border mx-2" />

        {/* FIX #41 — Bell dropdown */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="text-muted-foreground hover:text-foreground"
            >
              <Bell className="w-4 h-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-64">
            <div className="p-4 text-center text-sm text-muted-foreground">
              No notifications
            </div>
          </DropdownMenuContent>
        </DropdownMenu>

        {/* FIX #43 — Help dropdown */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="text-muted-foreground hover:text-foreground"
            >
              <HelpCircle className="w-4 h-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem>PSA Agent Docs</DropdownMenuItem>
            <DropdownMenuItem disabled>
              Keyboard Shortcuts (Coming soon)
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem disabled className="text-xs text-muted-foreground">
              PSA Workspace v1.0
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        {/* FIX #42 — Settings dropdown */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="text-muted-foreground hover:text-foreground"
            >
              <Settings className="w-4 h-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuLabel>Settings</DropdownMenuLabel>
            <DropdownMenuSeparator />
            {engagement && (
              <>
                <DropdownMenuItem disabled className="text-xs">
                  Deal: {engagement.client} — {engagement.opportunity}
                </DropdownMenuItem>
                <DropdownMenuSeparator />
              </>
            )}
            <DropdownMenuItem onClick={() => setTheme("light")}>
              <Sun className="w-4 h-4 mr-2" />
              Light
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => setTheme("dark")}>
              <Moon className="w-4 h-4 mr-2" />
              Dark
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        <div className="w-px h-6 bg-border mx-2" />

        <Avatar className="h-8 w-8">
          <AvatarFallback className="bg-[#2563EB] text-white text-xs font-medium">
            {engagement?.sa ? cleanSaName(engagement.sa).slice(0, 2).toUpperCase() : "SA"}
          </AvatarFallback>
        </Avatar>
      </div>
    </header>
  );
}
