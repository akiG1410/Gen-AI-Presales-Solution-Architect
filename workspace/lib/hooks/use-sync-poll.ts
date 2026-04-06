"use client";

import { useEffect, useState, useRef, useCallback } from "react";

interface PhaseTime {
  number: number;
  lastModified: string | null;
}

export interface SyncStatus {
  phases: PhaseTime[];
  stalePhases: number[];
}

export function useSyncPoll(intervalMs = 10000) {
  const [syncStatus, setSyncStatus] = useState<SyncStatus | null>(null);
  const [hasNewData, setHasNewData] = useState(false);
  const prevTimesRef = useRef<Record<number, string | null>>({});
  const isFirstFetch = useRef(true);

  const fetchStatus = useCallback(async () => {
    try {
      const res = await fetch("/api/sync-status");
      if (!res.ok) return;
      const data: SyncStatus = await res.json();

      if (isFirstFetch.current) {
        // First fetch: record baseline, don't trigger "new data"
        for (const p of data.phases) {
          prevTimesRef.current[p.number] = p.lastModified;
        }
        isFirstFetch.current = false;
      } else {
        // Subsequent fetches: detect any change
        let changed = false;
        for (const p of data.phases) {
          if (
            prevTimesRef.current[p.number] !== undefined &&
            prevTimesRef.current[p.number] !== p.lastModified
          ) {
            changed = true;
          }
          prevTimesRef.current[p.number] = p.lastModified;
        }
        if (changed) setHasNewData(true);
      }

      setSyncStatus(data);
    } catch {
      // ignore transient fetch errors
    }
  }, []);

  useEffect(() => {
    fetchStatus();
    const id = setInterval(fetchStatus, intervalMs);
    return () => clearInterval(id);
  }, [fetchStatus, intervalMs]);

  const rebaseline = useCallback(async () => {
    try {
      const res = await fetch("/api/sync-status");
      if (!res.ok) return;
      const data: SyncStatus = await res.json();
      for (const p of data.phases) {
        prevTimesRef.current[p.number] = p.lastModified;
      }
      setSyncStatus(data);
    } catch {
      // ignore
    }
  }, []);

  return {
    syncStatus,
    hasNewData,
    acknowledgeNewData: () => setHasNewData(false),
    rebaseline,
  };
}
