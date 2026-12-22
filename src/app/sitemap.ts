import type { MetadataRoute } from "next";
import { serverApi } from "@/lib/api";
import { gameHref } from "@/lib/routes";
import { indexingAllowed, publicOrigin } from "@/lib/site-url";
import type { Game } from "@/types/api";

export const dynamic = "force-dynamic";

const PAGE_SIZE = 100; // the API's maximum
const MAX_PAGES = 50; // 5,000 games is far past launch size; stops a runaway loop

async function publishedGames(): Promise<Game[]> {
  const games: Game[] = [];
  for (let page = 1; page <= MAX_PAGES; page++) {
    const res = await serverApi.listGames({ sort: "newest", page, limit: PAGE_SIZE });
    games.push(...res.items);
    if (res.items.length < PAGE_SIZE || games.length >= res.total) break;
  }
  return games;
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  if (!indexingAllowed()) return [];
  const origin = await publicOrigin();
  const pages: MetadataRoute.Sitemap = [
    { url: `${origin}/`, changeFrequency: "daily", priority: 1 },
    { url: `${origin}/browse`, changeFrequency: "daily", priority: 0.8 },
  ];
  const games = await publishedGames();
  return [
    ...pages,
    ...games.map((g) => ({
      url: `${origin}${gameHref(g)}`,
      lastModified: g.updated_at ?? g.created_at,
      changeFrequency: "weekly" as const,
      priority: 0.6,
    })),
  ];
}
