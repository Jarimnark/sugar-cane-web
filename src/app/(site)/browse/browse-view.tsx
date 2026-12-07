"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";
import { Button, IconButton } from "@/components/ui/button";
import { ActiveChip } from "@/components/ui/chip";
import { Select } from "@/components/ui/field";
import { GameGrid } from "@/components/ui/game-card";
import { Segmented } from "@/components/ui/tabs";
import { useToast } from "@/components/ui/toast";
import { EmptyState } from "@/components/ui/states";
import { browserApi } from "@/lib/api";
import { browseHref } from "@/lib/routes";
import { errorMessage, t } from "@/lib/strings";
import type { CategoryDetailResponse, GameListResponse, GameSort } from "@/types/api";
import { type BrowseState, PAGE_SIZE, toFilter } from "./browse-query";
import { type FilterKey, FilterGroups, GROUPS } from "./filters";

const SORTS: { value: GameSort; label: string }[] = [
  { value: "popular", label: t.rank.popular },
  { value: "most_liked", label: t.rank.mostLiked },
  { value: "newest", label: t.rank.newest },
];

interface BrowseViewProps {
  /** Canonical URL of these params; a change means the server sent new results. */
  href: string;
  params: BrowseState;
  options: CategoryDetailResponse;
  first: GameListResponse;
}

export function BrowseView({ href, params: serverParams, options, first }: BrowseViewProps) {
  const router = useRouter();
  const toast = useToast();
  const [pending, startTransition] = useTransition();
  const [sheetOpen, setSheetOpen] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);

  // Ticks show at once; results follow when the server re-renders this URL.
  const [view, setView] = useState({ href, params: serverParams, items: first.items, total: first.total, page: 1 });
  if (view.href !== href) {
    setView({ href, params: serverParams, items: first.items, total: first.total, page: 1 });
  }
  const params = view.params;

  function go(next: BrowseState) {
    setView((v) => ({ ...v, params: next }));
    startTransition(() => router.push(browseHref(next), { scroll: false }));
  }

  function toggle(key: FilterKey, slug: string) {
    const cur = params[key] ?? [];
    go({ ...params, [key]: cur.includes(slug) ? cur.filter((s) => s !== slug) : [...cur, slug] });
  }

  const clearAll = () => go({ sort: params.sort });

  async function loadMore() {
    setLoadingMore(true);
    try {
      const next = await browserApi.listGames({ ...toFilter(params), page: view.page + 1, limit: PAGE_SIZE });
      setView((v) => {
        const seen = new Set(v.items.map((g) => g.id));
        return { ...v, items: [...v.items, ...next.items.filter((g) => !seen.has(g.id))], total: next.total, page: v.page + 1 };
      });
    } catch (err) {
      toast(errorMessage(err), { type: "error" });
    } finally {
      setLoadingMore(false);
    }
  }

  const nameOf = (key: FilterKey, slug: string) => {
    const group = GROUPS.find((g) => g.key === key)!;
    return options[group.option].find((o) => o.slug === slug)?.name ?? slug;
  };
  const chips = [
    ...(params.q ? [{ id: "q", label: t.browse.search(params.q), remove: () => go({ ...params, q: undefined }) }] : []),
    ...(params.tag ? [{ id: "tag", label: t.browse.tag(params.tag), remove: () => go({ ...params, tag: undefined }) }] : []),
    ...GROUPS.flatMap(({ key }) =>
      (params[key] ?? []).map((slug) => ({ id: `${key}:${slug}`, label: nameOf(key, slug), remove: () => toggle(key, slug) })),
    ),
  ];

  return (
    <div className="hb-browse">
      <aside className="hb-filters" aria-label={t.action.filter}>
        <FilterGroups options={options} params={params} onToggle={toggle} />
      </aside>

      <div className="hb-browse__results" aria-busy={pending}>
        <div className="hb-browse__bar">
          <Button variant="secondary" size="sm" icon="sliders" className="hb-browse__filterbtn" onClick={() => setSheetOpen(true)}>
            {t.action.filter}
            {chips.length > 0 && <span className="hb-count">{chips.length}</span>}
          </Button>
          <Select
            className="hb-browse__sort"
            aria-label={t.browse.sort}
            value={params.sort}
            onChange={(e) => go({ ...params, sort: e.target.value as GameSort })}
          >
            {SORTS.map((s) => (
              <option key={s.value} value={s.value}>
                {s.label}
              </option>
            ))}
          </Select>
          <div className="hb-chips">
            {chips.map((c) => (
              <ActiveChip key={c.id} onRemove={c.remove} removeLabel={t.browse.remove(c.label)}>
                {c.label}
              </ActiveChip>
            ))}
            {chips.length > 0 && (
              <Button variant="ghost" size="sm" onClick={clearAll}>
                {t.action.clearFilters}
              </Button>
            )}
          </div>
          <Segmented items={SORTS} value={params.sort} onChange={(sort) => go({ ...params, sort })} label={t.browse.sort} />
        </div>

        {view.total === 0 ? (
          <EmptyState
            icon="search"
            title={params.q ? t.empty.search(params.q) : t.empty.browse}
            body={params.q ? t.browse.emptySearchBody : t.browse.emptyBody}
            action={
              chips.length > 0 && (
                <Button variant="secondary" onClick={clearAll}>
                  {t.action.clearFilters}
                </Button>
              )
            }
          />
        ) : (
          <>
            <GameGrid games={view.items} />
            <div className="hb-more">
              <small>{t.browse.shown(view.items.length, view.total)}</small>
              {view.items.length < view.total && (
                <Button variant="secondary" onClick={loadMore} loading={loadingMore}>
                  {t.action.seeMore}
                </Button>
              )}
            </div>
          </>
        )}
      </div>

      <FilterSheet open={sheetOpen} onClose={() => setSheetOpen(false)} total={view.total} onClear={clearAll} canClear={chips.length > 0}>
        <div className="hb-filters">
          <FilterGroups options={options} params={params} onToggle={toggle} />
        </div>
      </FilterSheet>
    </div>
  );
}

interface FilterSheetProps {
  open: boolean;
  onClose: () => void;
  total: number;
  onClear: () => void;
  canClear: boolean;
  children: React.ReactNode;
}

/** Phones: filters in a bottom sheet. Ticks apply right away; the footer shows how many games match. */
function FilterSheet({ open, onClose, total, onClear, canClear, children }: FilterSheetProps) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (open && !el.open) el.showModal();
    if (!open && el.open) el.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      className="hb-dialog hb-sheet"
      aria-labelledby="filter-sheet-title"
      onClose={onClose}
      onClick={(e) => e.target === ref.current && onClose()}
    >
      <div className="hb-sheet__head">
        <h3 id="filter-sheet-title">{t.action.filter}</h3>
        <IconButton icon="x" label={t.action.close} onClick={onClose} />
      </div>
      <div className="hb-sheet__body">{children}</div>
      <div className="actions">
        <Button variant="ghost" onClick={onClear} disabled={!canClear}>
          {t.action.clearFilters}
        </Button>
        <Button variant="primary" onClick={onClose}>
          {t.browse.showResults(total)}
        </Button>
      </div>
    </dialog>
  );
}
