"use client";

import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { LikePill, SavePill } from "@/components/ui/toggle-pill";
import { useToast } from "@/components/ui/toast";
import { track } from "@/lib/analytics";
import { browserApi } from "@/lib/api";
import { errorMessage, t } from "@/lib/strings";

export interface ReactionState {
  gameId: string;
  likeCount: number;
  /** Undefined means a guest: pressing Like or Save offers Login instead. */
  liked?: boolean;
  saved?: boolean;
}

/** Like and Save with optimistic updates; a failed request rolls back and explains why. */
export function useReactions({
  gameId,
  likeCount,
  liked,
  saved,
}: ReactionState) {
  const router = useRouter();
  const pathname = usePathname();
  const toast = useToast();
  const isGuest = liked === undefined;
  const [isLiked, setLiked] = useState(Boolean(liked));
  const [isSaved, setSaved] = useState(Boolean(saved));
  const [count, setCount] = useState(likeCount);
  const [busy, setBusy] = useState(false);

  function askLogin() {
    toast(t.toast.loginToLike, {
      action: t.nav.login,
      onAction: () =>
        router.push(`/login?next=${encodeURIComponent(pathname)}`),
    });
  }

  async function toggleLike() {
    if (isGuest) return askLogin();
    if (busy) return;
    const next = !isLiked;
    setBusy(true);
    setLiked(next);
    setCount((c) => Math.max(0, c + (next ? 1 : -1)));
    try {
      await (next
        ? browserApi.likeGame(gameId)
        : browserApi.unlikeGame(gameId));
      if (next) track("like");
    } catch (err) {
      setLiked(!next);
      setCount((c) => Math.max(0, c + (next ? -1 : 1)));
      toast(errorMessage(err), { type: "error" });
    } finally {
      setBusy(false);
    }
  }

  async function toggleSave() {
    if (isGuest) return askLogin();
    if (busy) return;
    const next = !isSaved;
    setBusy(true);
    setSaved(next);
    try {
      await (next
        ? browserApi.addToMyList(gameId)
        : browserApi.removeFromMyList(gameId));
      if (next) {
        track("save");
        toast(t.toast.savedToList);
      }
    } catch (err) {
      setSaved(!next);
      toast(errorMessage(err), { type: "error" });
    } finally {
      setBusy(false);
    }
  }

  return { isLiked, isSaved, count, toggleLike, toggleSave };
}

export function Reactions(props: ReactionState) {
  const r = useReactions(props);
  return (
    <>
      <LikePill pressed={r.isLiked} count={r.count} onToggle={r.toggleLike} />
      <SavePill pressed={r.isSaved} onToggle={r.toggleSave} />
    </>
  );
}
