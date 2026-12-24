"use client";

import { IconButton } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";
import { track } from "@/lib/analytics";
import { errorMessage, t } from "@/lib/strings";

/** The phone share sheet where there is one; otherwise copies the link. */
export function ShareButton({ title }: { title: string }) {
  const toast = useToast();

  async function share() {
    const url = window.location.href;
    track("share");
    if (navigator.share) {
      try {
        await navigator.share({ title, url });
      } catch {
        // Closing the share sheet is not an error.
      }
      return;
    }
    try {
      await navigator.clipboard.writeText(url);
      toast(t.toast.linkCopied);
    } catch (err) {
      toast(errorMessage(err), { type: "error" });
    }
  }

  return (
    <IconButton icon="share" label={t.action.share} outline onClick={share} />
  );
}
