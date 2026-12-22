import type { MetadataRoute } from "next";
import { indexingAllowed, publicOrigin } from "@/lib/site-url";

export const dynamic = "force-dynamic";

export default async function robots(): Promise<MetadataRoute.Robots> {
  if (!indexingAllowed()) return { rules: { userAgent: "*", disallow: "/" } };
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/api/", "/settings", "/my-list", "/games/new", "/games/mine", "/first-time"],
    },
    sitemap: `${await publicOrigin()}/sitemap.xml`,
  };
}
