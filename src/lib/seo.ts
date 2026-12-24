import type { Metadata } from "next";
import { headers } from "next/headers";
import { t } from "./strings";

/** The share card from the design system (Imagery: Share card), 1200 x 630. */
export const SHARE_IMAGE = {
  url: "/hopbu/og.png",
  width: 1200,
  height: 630,
  alt: `${t.brand}: ${t.site.description}`,
};

/** Absolute site origin for share links. SITE_URL wins; otherwise the host the request came in on (Caddy keeps it). */
export async function siteOrigin(): Promise<URL | undefined> {
  if (process.env.SITE_URL) return new URL(process.env.SITE_URL);
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host");
  if (!host) return undefined;
  const proto = h.get("x-forwarded-proto")?.split(",")[0] ?? "http";
  try {
    return new URL(`${proto}://${host}`);
  } catch {
    return undefined;
  }
}

/** Open Graph for any page; a page passes its own title, description and image. */
export function openGraph(
  o: {
    title?: string;
    description?: string;
    image?: string;
    type?: "website" | "article";
  } = {},
): Metadata["openGraph"] {
  return {
    type: o.type ?? "website",
    siteName: t.brand,
    locale: "th_TH",
    title: o.title ?? t.brand,
    description: o.description ?? t.site.description,
    images: o.image ? [o.image] : [SHARE_IMAGE],
  };
}
