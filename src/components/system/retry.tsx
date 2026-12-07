"use client";

import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { t } from "@/lib/strings";

/** Re-runs the server component that failed to load. */
export function RetryButton() {
  const router = useRouter();
  return (
    <Button variant="ghost" size="sm" onClick={() => router.refresh()}>
      {t.action.retry}
    </Button>
  );
}
