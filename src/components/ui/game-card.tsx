"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { useReactions } from "@/components/game/reactions";
import { compact } from "@/lib/format";
import { gameHref } from "@/lib/routes";
import { t } from "@/lib/strings";
import type { Game } from "@/types/api";
import { Art } from "./art";
import { Icon } from "./icon";

type CardGame = Pick<Game, "id" | "slug" | "name" | "dev" | "banner" | "like_count" | "liked" | "saved">;

/** Art and title open the game; Like and Save work in place (D35). Still no Play on tiles. */
export function GameCard({ game, badge }: { game: CardGame; badge?: ReactNode }) {
  const r = useReactions({ gameId: game.id, likeCount: game.like_count, liked: game.liked, saved: game.saved });
  return (
    <article className="hb-gcard">
      <Link href={gameHref(game)} className="hb-gcard__link">
        <div className="hb-gcard__art">
          <Art src={game.banner} name={game.name} />
          {badge}
        </div>
        <span className="hb-gcard__plank" aria-hidden="true" />
        <div className="hb-gcard__title">{game.name}</div>
      </Link>
      <button
        type="button"
        className="hb-gcard__save"
        aria-pressed={r.isSaved}
        aria-label={`${t.action.save} ${game.name}`}
        onClick={r.toggleSave}
      >
        <Icon name="bookmark" />
      </button>
      <div className="hb-gcard__meta">
        <span>{game.dev}</span>
        <button
          type="button"
          className="hb-gcard__like"
          aria-pressed={r.isLiked}
          aria-label={`${t.action.like} ${game.name} (${r.count})`}
          onClick={r.toggleLike}
        >
          <Icon name="heart" />
          <span>{compact(r.count)}</span>
        </button>
      </div>
    </article>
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

/** Swipe row on phones; 3 / 4 / 5 tiles filling the row on wider screens. */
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

/** The same tile drawn without links or buttons, for the form's live preview. */
export function GameCardPreview({ game }: { game: Pick<Game, "name" | "dev" | "banner" | "like_count"> }) {
  return (
    <div className="hb-gcard" aria-hidden="true">
      <div className="hb-gcard__link">
        <div className="hb-gcard__art">
          <Art src={game.banner} name={game.name} />
        </div>
        <div className="hb-gcard__title">{game.name}</div>
      </div>
      <span className="hb-gcard__save">
        <Icon name="bookmark" />
      </span>
      <div className="hb-gcard__meta">
        <span>{game.dev}</span>
        <span className="hb-gcard__like">
          <Icon name="heart" />
          <span>{compact(game.like_count)}</span>
        </span>
      </div>
    </div>
  );
}
