import { headers } from "next/headers";

/** Public origin for absolute links (sitemap, robots). SITE_URL wins; otherwise the host Caddy forwarded. */
export async function publicOrigin(): Promise<string> {
  if (process.env.SITE_URL) return new URL(process.env.SITE_URL).origin;
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host") ?? "localhost";
  const proto = h.get("x-forwarded-proto")?.split(",")[0] ?? "http";
  return `${proto}://${host}`;
}

/** Only production sets ALLOW_INDEXING=true, so staging and local stay out of search engines. */
export function indexingAllowed(): boolean {
  return process.env.ALLOW_INDEXING === "true";
}
