"use client";

import { useRouter } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import { Art } from "@/components/ui/art";
import { Icon } from "@/components/ui/icon";
import { track } from "@/lib/analytics";
import { browserApi } from "@/lib/api";
import { browseHref, gameHref } from "@/lib/routes";
import { t } from "@/lib/strings";
import type { SuggestItem } from "@/types/api";

const DEBOUNCE_MS = 180;

/** Header search combobox: art suggestions, arrow keys, Enter opens the game or Browse results. */
export function SearchBox({
  autoFocus,
  onDone,
}: {
  autoFocus?: boolean;
  onDone?: () => void;
}) {
  const router = useRouter();
  const [q, setQ] = useState("");
  const [items, setItems] = useState<SuggestItem[]>([]);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const wrapRef = useRef<HTMLDivElement>(null);
  const listId = useId();

  const term = q.trim();

  useEffect(() => {
    if (!term) {
      setItems([]);
      setOpen(false);
      return;
    }
    const controller = new AbortController();
    const timer = setTimeout(() => {
      browserApi
        .suggestGames(term, controller.signal)
        .then((data) => {
          setItems(data);
          setActive(-1);
          setOpen(true);
        })
        .catch(() => {});
    }, DEBOUNCE_MS);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [term]);

  useEffect(() => {
    const onDown = (e: PointerEvent) => {
      if (!wrapRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, []);

  function go(href: string) {
    setOpen(false);
    setQ("");
    onDone?.();
    router.push(href);
  }

  function onKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "ArrowDown" && items.length) {
      e.preventDefault();
      setOpen(true);
      setActive((i) => (i + 1) % items.length);
    } else if (e.key === "ArrowUp" && items.length) {
      e.preventDefault();
      setActive((i) => (i <= 0 ? items.length - 1 : i - 1));
    } else if (e.key === "Escape") {
      setOpen(false);
    } else if (e.key === "Enter") {
      e.preventDefault();
      const hit = items[active];
      if (hit) go(gameHref(hit));
      else if (term) {
        track("search");
        go(browseHref({ q: term }));
      }
    }
  }

  return (
    <div
      ref={wrapRef}
      className={`hb-search${open ? " is-open" : ""}`}
      role="search"
    >
      <Icon name="search" />
      <input
        className="hb-input"
        type="search"
        placeholder={t.nav.search}
        aria-label={t.nav.search}
        role="combobox"
        aria-expanded={open}
        aria-controls={listId}
        aria-autocomplete="list"
        aria-activedescendant={active >= 0 ? `${listId}-${active}` : undefined}
        autoFocus={autoFocus}
        value={q}
        onChange={(e) => setQ(e.target.value)}
        onFocus={() => term && setOpen(true)}
        onKeyDown={onKeyDown}
      />
      <div className="hb-suggest" id={listId} role="listbox">
        {items.length ? (
          items.map((it, i) => (
            <a
              key={it.id}
              id={`${listId}-${i}`}
              href={gameHref(it)}
              role="option"
              aria-selected={i === active}
              className={i === active ? "is-active" : undefined}
              onMouseEnter={() => setActive(i)}
              onClick={(e) => {
                e.preventDefault();
                go(gameHref(it));
              }}
            >
              <span className="thumb">
                <Art src={it.banner} name={it.name} />
              </span>
              <span>
                <b>{it.name}</b>
                <small>{[it.dev, it.genre].filter(Boolean).join(", ")}</small>
              </span>
            </a>
          ))
        ) : (
          <p className="none">
            {t.empty.search(term)} {t.empty.searchHint}
          </p>
        )}
      </div>
    </div>
  );
}
