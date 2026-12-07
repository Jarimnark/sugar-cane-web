import Link from "next/link";
import type { ReactNode } from "react";
import { compact } from "@/lib/format";
import { gameHref } from "@/lib/routes";
import type { Game } from "@/types/api";
import { Art } from "./art";
import { Icon } from "./icon";

type CardGame = Pick<Game, "id" | "slug" | "name" | "dev" | "banner" | "like_count">;

/** The whole tile is one link; no Play button on cards (D30). */
export function GameCard({ game, badge }: { game: CardGame; badge?: ReactNode }) {
  return (
    <Link href={gameHref(game)} className="hb-gcard">
      <div className="hb-gcard__art">
        <Art src={game.banner} name={game.name} />
        {badge}
      </div>
      <div>
        <div className="hb-gcard__title">{game.name}</div>
        <div className="hb-gcard__meta">
          <span>{game.dev}</span>
          <span className="hb-gcard__likes" aria-label={`Like ${game.like_count}`}>
            <Icon name="heart" />
            {compact(game.like_count)}
          </span>
        </div>
      </div>
    </Link>
  );
}

/** 2 / 3 / 4 / 5 tiles per row by the width of the nearest container. */
export function GameGrid({ games }: { games: CardGame[] }) {
  return (
    <div className="hb-ggrid">
      {games.map((g) => (
        <GameCard key={g.id} game={g} />
      ))}
    </div>
  );
}

/** Swipe row on phones; a one-line grid from 560px wide. */
export function ScrollRow({ games }: { games: CardGame[] }) {
  return (
    <div className="hb-row">
      <div className="hb-row__track">
        {games.map((g) => (
          <GameCard key={g.id} game={g} />
        ))}
      </div>
    </div>
  );
}
