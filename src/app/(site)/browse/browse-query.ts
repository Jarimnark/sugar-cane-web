import type { BrowseParams } from "@/lib/routes";
import type { GameListFilter, GameSort } from "@/types/api";

export const PAGE_SIZE = 20;

export type BrowseState = BrowseParams & { sort: GameSort };

/** Browse URL params (slugs, short keys) → the API's list filter. */
export function toFilter(p: BrowseState): GameListFilter {
  return {
    sort: p.sort,
    genres: p.genre,
    platforms: p.platform,
    play_styles: p.style,
    players: p.players,
    tag: p.tag,
    q: p.q,
  };
}
