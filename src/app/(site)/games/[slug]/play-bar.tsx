"use client";

import { useEffect, useRef, useState } from "react";
import { PlaySet } from "@/components/game/play-set";
import { Art } from "@/components/ui/art";
import type { Game } from "@/types/api";

export const PLAY_ANCHOR_ID = "play";

type BarGame = Pick<Game, "id" | "name" | "banner" | "link_web" | "link_android" | "link_ios">;

/** Phones: slides up once the Play set scrolls out of view, so Play is always one tap away. Hidden on desktop by CSS. */
export function PlayBar({ game }: { game: BarGame }) {
  const [hidden, setHidden] = useState(true);
  const bar = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const anchor = document.getElementById(PLAY_ANCHOR_ID);
    if (!anchor) return;
    const io = new IntersectionObserver(([entry]) => {
      // Only once Play has scrolled up past the top, not while it is still below the fold.
      setHidden(entry.isIntersecting || entry.boundingClientRect.top > 0);
    });
    io.observe(anchor);
    return () => io.disconnect();
  }, []);

  // Off-screen links must not take keyboard focus (React 18 has no `inert` prop).
  useEffect(() => {
    if (bar.current) bar.current.inert = hidden;
  }, [hidden]);

  return (
    <div ref={bar} className={`hb-actionbar${hidden ? " is-hidden" : ""}`}>
      <span className="hb-actionbar__thumb">
        <Art src={game.banner} name={game.name} />
      </span>
      <span className="hb-actionbar__name">{game.name}</span>
      <PlaySet game={game} iconsOnly />
    </div>
  );
}
