import type { Metadata } from "next";
import { Kanit, IBM_Plex_Sans_Thai, Roboto } from "next/font/google";
import { Analytics } from "@/components/system/analytics";
import { ToastProvider } from "@/components/ui/toast";
import { openGraph, siteOrigin } from "@/lib/seo";
import { t } from "@/lib/strings";
import { IconSprite } from "@/components/ui/icon";
import { THEME_SCRIPT } from "@/lib/theme-key";
import "./globals.css";

// No preload: next/font would preload every weight x subset (10 files) and most are not used on first paint,
// so browsers warn and spend bandwidth on them. The @font-face CSS is in <head>; display: swap avoids blank text.
const kanit = Kanit({
  subsets: ["thai", "latin"],
  weight: ["500", "600"],
  display: "swap",
  preload: false,
  variable: "--font-kanit",
});

const plex = IBM_Plex_Sans_Thai({
  subsets: ["thai", "latin"],
  weight: ["400", "500", "600"],
  display: "swap",
  preload: false,
  variable: "--font-plex",
});

// Google's sign-in button rules ask for Roboto; used by the Login buttons only, so not preloaded.
const roboto = Roboto({
  subsets: ["latin"],
  weight: ["500"],
  display: "swap",
  preload: false,
  variable: "--font-oauth",
});

export async function generateMetadata(): Promise<Metadata> {
  return {
    metadataBase: await siteOrigin(),
    title: { default: t.brand, template: `%s | ${t.brand}` },
    description: t.site.description,
    openGraph: openGraph(),
    twitter: { card: "summary_large_image" },
  };
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="th"
      className={`${kanit.variable} ${plex.variable} ${roboto.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body>
        <IconSprite />
        <ToastProvider>{children}</ToastProvider>
        <Analytics />
      </body>
    </html>
  );
}
