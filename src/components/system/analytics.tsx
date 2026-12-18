import Script from "next/script";
import { connection } from "next/server";

/** Umami (cookieless). Read at request time so one image works for staging and prod. */
export async function Analytics() {
  await connection();
  const src = process.env.UMAMI_SCRIPT_URL;
  const websiteId = process.env.UMAMI_WEBSITE_ID;
  if (!src || !websiteId) return null;
  return (
    <Script src={src} data-website-id={websiteId} strategy="afterInteractive" />
  );
}
