import Link from "next/link";
import { t } from "@/lib/strings";

export function Footer() {
  return (
    <footer className="hb-footer">
      <div className="hb-wrap">
        <span>
          <b>{t.brand}</b>
          {t.tagline}
        </span>
        <nav aria-label="Footer">
          <Link href="/browse">{t.nav.browse}</Link>
          <Link href="/games/new">{t.nav.addGame}</Link>
          <Link href="/settings">{t.nav.settings}</Link>
        </nav>
      </div>
    </footer>
  );
}
