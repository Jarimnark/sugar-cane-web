import type { Game } from "@/types/api";

export function gameHref(game: Pick<Game, "id" | "slug">): string {
  return `/games/${game.id}`;
}

export function editGameHref(id: string): string {
  return `/games/mine/${id}/edit`;
}

export function userHref(id: string): string {
  return `/u/${id}`;
}

export type BrowseSort = "popular" | "most_liked" | "newest";

export interface BrowseParams {
  sort?: BrowseSort;
  genre?: string[];
  platform?: string[];
  style?: string[];
  players?: string[];
  tag?: string;
  q?: string;
}

/** Browse URLs use option slugs so links from the game page and Home rows are readable. */
export function browseHref(params: BrowseParams = {}): string {
  const sp = new URLSearchParams();
  if (params.q) sp.set("q", params.q);
  for (const key of ["genre", "platform", "style", "players"] as const) {
    for (const v of params[key] ?? []) sp.append(key, v);
  }
  if (params.tag) sp.set("tag", params.tag);
  if (params.sort) sp.set("sort", params.sort);
  const qs = sp.toString();
  return qs ? `/browse?${qs}` : "/browse";
}

export type Platform = "web" | "android" | "ios";

/** Every platform the game can be played on, in the Play set's order: Web, Android, iOS. */
export function playLinks(game: Pick<Game, "link_web" | "link_android" | "link_ios">): { platform: Platform; href: string }[] {
  const all: [Platform, string | undefined][] = [
    ["web", game.link_web],
    ["android", game.link_android],
    ["ios", game.link_ios],
  ];
  return all.filter((e): e is [Platform, string] => Boolean(e[1])).map(([platform, href]) => ({ platform, href }));
}
