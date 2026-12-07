import type { Metadata } from "next";
import { Kanit, IBM_Plex_Sans_Thai, Roboto } from "next/font/google";
import { ToastProvider } from "@/components/ui/toast";
import { IconSprite } from "@/components/ui/icon";
import { THEME_STORAGE_KEY } from "@/lib/theme-key";
import "./globals.css";

const kanit = Kanit({
  subsets: ["thai", "latin"],
  weight: ["500", "600"],
  display: "swap",
  variable: "--font-kanit",
});

const plex = IBM_Plex_Sans_Thai({
  subsets: ["thai", "latin"],
  weight: ["400", "500", "600"],
  display: "swap",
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

export const metadata: Metadata = {
  title: { default: "Hopbu", template: "%s | Hopbu" },
  description: "ที่รวมเกมจากนักพัฒนาอินดี้ไทย เล่นได้ทันที กด Like และ Save เกมที่ชอบไว้ใน My list",
};

// Runs before paint so a saved Light/Dark choice never flashes the wrong theme.
const themeScript = `try{var t=localStorage.getItem("${THEME_STORAGE_KEY}");if(t==="light"||t==="dark")document.documentElement.dataset.theme=t}catch(e){}`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="th" className={`${kanit.variable} ${plex.variable} ${roboto.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>
        <IconSprite />
        <ToastProvider>{children}</ToastProvider>
      </body>
    </html>
  );
}
