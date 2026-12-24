"use client";

import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/states";
import { errorMessage, t } from "@/lib/strings";

export default function SiteError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <EmptyState
      page
      icon="alert"
      title={t.error.pageTitle}
      body={errorMessage(error)}
      action={
        <Button variant="secondary" onClick={reset}>
          {t.action.retry}
        </Button>
      }
    />
  );
}
