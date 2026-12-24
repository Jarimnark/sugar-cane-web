"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { StatusBadge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { GameRow } from "@/components/ui/game-row";
import { Icon } from "@/components/ui/icon";
import { Menu, type MenuItem } from "@/components/ui/menu";
import { Tabs } from "@/components/ui/tabs";
import { usePendingActions, useToast } from "@/components/ui/toast";
import { ApiError, browserApi } from "@/lib/api";
import { isPublished } from "@/lib/catalog";
import { compact, relTime } from "@/lib/format";
import { editGameHref, gameHref } from "@/lib/routes";
import { errorMessage, t } from "@/lib/strings";
import type { MyGame } from "@/types/api";

type Tab = "all" | "published" | "draft";

export function MyGamesView({ initial }: { initial: MyGame[] }) {
  const toast = useToast();
  const pending = usePendingActions();
  const router = useRouter();
  const [games, setGames] = useState(initial);
  const [tab, setTab] = useState<Tab>("all");
  const [deleting, setDeleting] = useState<MyGame | null>(null);
  const [busy, setBusy] = useState(false);

  const published = games.filter(isPublished).length;
  const shown = games.filter((g) => tab === "all" || (tab === "published") === isPublished(g));

  const replace = (next: MyGame) =>
    setGames((cur) => [next, ...cur.filter((g) => g.id !== next.id)]);

  async function publish(game: MyGame) {
    try {
      const next = await browserApi.publishMyGame(game.id);
      replace({ ...game, status: next.status, updated_at: next.updated_at });
      toast(t.toast.published);
    } catch (err) {
      const incomplete = err instanceof ApiError && err.code === "publish_incomplete";
      toast(incomplete ? t.myGames.publishIncomplete : errorMessage(err), { type: "error" });
    }
  }

  // Shown as Draft at once, sent when the Undo toast ends (or at once if the person leaves the page).
  // Undo must not go through Publish: an older game missing a required field could never be published again.
  function unpublish(game: MyGame) {
    setGames((cur) => cur.map((g) => (g.id === game.id ? { ...g, status: "drafted" } : g)));
    const restore = () => setGames((cur) => cur.map((g) => (g.id === game.id ? game : g)));
    pending.schedule(game.id, async (leaving) => {
      try {
        const next = await browserApi.unpublishMyGame(game.id, leaving);
        replace({ ...game, status: next.status, updated_at: next.updated_at });
      } catch (err) {
        restore();
        toast(errorMessage(err), { type: "error" });
      }
    });
    toast(t.toast.unpublished, {
      action: t.action.undo,
      onAction: () => {
        if (!pending.cancel(game.id)) return;
        restore();
        toast(t.toast.restored);
      },
    });
  }

  async function copyLink(game: MyGame) {
    try {
      await navigator.clipboard.writeText(new URL(gameHref(game), location.origin).toString());
      toast(t.toast.linkCopied);
    } catch {
      toast(t.error.generic, { type: "error" });
    }
  }

  async function confirmDelete() {
    if (!deleting) return;
    setBusy(true);
    try {
      await browserApi.deleteMyGame(deleting.id);
      setGames((cur) => cur.filter((g) => g.id !== deleting.id));
      toast(t.toast.deleted(deleting.name));
      setDeleting(null);
    } catch (err) {
      toast(errorMessage(err), { type: "error" });
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <Tabs
        label={t.myGames.tabs}
        value={tab}
        onChange={setTab}
        items={[
          { value: "all", label: t.action.all, count: games.length },
          { value: "published", label: "Published", count: published },
          { value: "draft", label: "Draft", count: games.length - published },
        ]}
      />
      {shown.length === 0 ? (
        <p className="hb-gpage__empty">{t.myGames.emptyTab}</p>
      ) : (
        <div className="hb-grows">
          {shown.map((g) => {
            const pub = isPublished(g);
            const items: MenuItem[] = [
              { label: t.action.edit, icon: "edit", onSelect: () => router.push(editGameHref(g.id)) },
              pub
                ? { label: t.action.unpublish, icon: "eye-off", onSelect: () => unpublish(g) }
                : { label: t.action.publish, icon: "eye", onSelect: () => publish(g) },
              ...(pub ? [{ label: t.action.copyLink, icon: "link" as const, onSelect: () => copyLink(g) }] : []),
              { label: t.action.delete, icon: "trash", danger: true, separated: true, onSelect: () => setDeleting(g) },
            ];
            return (
              <GameRow
                key={g.id}
                href={pub ? gameHref(g) : editGameHref(g.id)}
                name={g.name}
                banner={g.banner}
                badge={<StatusBadge published={pub} />}
                meta={
                  <>
                    {g.genres?.[0] && <span>{g.genres[0].name}</span>}
                    {pub ? (
                      <>
                        <span>
                          <Icon name="eye" />
                          {t.myGames.views(compact(g.visit_count))}
                        </span>
                        <span>
                          <Icon name="heart" />
                          {compact(g.like_count)}
                        </span>
                      </>
                    ) : (
                      <span suppressHydrationWarning>{t.myGames.edited(relTime(g.updated_at ?? g.created_at))}</span>
                    )}
                  </>
                }
                actions={
                  <>
                    <ButtonLink href={editGameHref(g.id)} variant="secondary" size="sm">
                      <Icon name="edit" />
                      {t.action.edit}
                    </ButtonLink>
                    <Menu label={t.myGames.more(g.name)} items={items} />
                  </>
                }
              />
            );
          })}
        </div>
      )}
      <Dialog
        open={!!deleting}
        onClose={() => setDeleting(null)}
        title={deleting ? t.myGames.deleteTitle(deleting.name) : ""}
        confirmLabel={t.action.delete}
        onConfirm={confirmDelete}
        busy={busy}
      >
        {t.myGames.deleteBody}
      </Dialog>
    </>
  );
}
