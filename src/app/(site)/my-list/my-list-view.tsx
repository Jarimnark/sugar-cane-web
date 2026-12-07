"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { GameGrid } from "@/components/ui/game-card";
import { useToast } from "@/components/ui/toast";
import { browserApi } from "@/lib/api";
import { errorMessage, t } from "@/lib/strings";
import type { GameListResponse } from "@/types/api";

/** Newest save first. Unsaving a card keeps it in place until reload, so a slip is one tap to undo. */
export function MyListView({ first, pageSize }: { first: GameListResponse; pageSize: number }) {
  const toast = useToast();
  const [items, setItems] = useState(first.items);
  const [total, setTotal] = useState(first.total);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);

  async function loadMore() {
    setLoading(true);
    try {
      const next = await browserApi.getMyList(page + 1, pageSize);
      setItems((cur) => {
        const seen = new Set(cur.map((g) => g.id));
        return [...cur, ...next.items.filter((g) => !seen.has(g.id))];
      });
      setTotal(next.total);
      setPage((p) => p + 1);
    } catch (err) {
      toast(errorMessage(err), { type: "error" });
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <GameGrid games={items} />
      <div className="hb-more">
        <small>{t.browse.shown(items.length, total)}</small>
        {items.length < total && (
          <Button variant="secondary" onClick={loadMore} loading={loading}>
            {t.action.seeMore}
          </Button>
        )}
      </div>
    </>
  );
}
