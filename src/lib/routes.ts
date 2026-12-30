import type { Game } from "@/types/api";

/** Game pages use the slug (D34); the API also accepts the id, so old links keep working. */
/** A same-site path to return to after Login, or "/" (the API checks again before redirecting). */
export function safeNext(next: string | string[] | undefined | null): string {
  const v = Array.isArray(next) ? next[0] : next;
  return v && v.startsWith("/") && !v.startsWith("//") && !v.startsWith("/\\") ? v : "/";
}

export function gameHref(game: Pick<Game, "id" | "slug">): string {
  return `/games/${encodeURIComponent(game.slug || game.id)}`;
}

/** The developer form on Contact, filled in with this game. */
export function listingRequestHref(game: Pick<Game, "id" | "slug">): string {
  return `/contact?game=${encodeURIComponent(game.slug || game.id)}#developers`;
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

type SearchParams = Record<string, string | string[] | undefined>;

const list = (v: string | string[] | undefined) => (Array.isArray(v) ? v : v ? [v] : []).filter(Boolean);
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v)?.trim() || undefined;
const SORTS: BrowseSort[] = ["popular", "most_liked", "newest"];

/** Reads a Browse URL back into params; the inverse of browseHref. Unknown sorts fall back to Popular. */
export function parseBrowseParams(sp: SearchParams): BrowseParams & { sort: BrowseSort } {
  const sort = one(sp.sort) as BrowseSort | undefined;
  return {
    q: one(sp.q),
    genre: list(sp.genre),
    platform: list(sp.platform),
    style: list(sp.style),
    players: list(sp.players),
    tag: one(sp.tag),
    sort: sort && SORTS.includes(sort) ? sort : "popular",
  };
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

/** Developer-entered links are only followed when they are plain http(s) URLs (no javascript: etc.). */
export function isHttpUrl(url: string | undefined | null): url is string {
  if (!url) return false;
  try {
    const { protocol } = new URL(url);
    return protocol === "https:" || protocol === "http:";
  } catch {
    return false;
  }
}

export type Platform = "web" | "android" | "ios";

/** Every platform the game can be played on, in the Play set's order: Web, Android, iOS. */
export function playLinks(game: Pick<Game, "link_web" | "link_android" | "link_ios">): { platform: Platform; href: string }[] {
  const all: [Platform, string | undefined][] = [
    ["web", game.link_web],
    ["android", game.link_android],
    ["ios", game.link_ios],
  ];
  return all.filter((e): e is [Platform, string] => isHttpUrl(e[1])).map(([platform, href]) => ({ platform, href }));
}

/** Nav highlight: Home only on "/", other items also on their sub-pages. */
export function isCurrent(pathname: string, href: string): boolean {
  return href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);
}
