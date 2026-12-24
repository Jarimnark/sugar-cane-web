"use client";

import { useEffect } from "react";
import { browserApi } from "@/lib/api";

/** Counts one page view. Repeats are de-duplicated by the API (30 minutes per viewer). */
export function ViewTracker({ gameId }: { gameId: string }) {
  useEffect(() => {
    void browserApi.trackGameEvent(gameId, "view").catch(() => {});
  }, [gameId]);
  return null;
}
