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
          <Link href="/games/new">{t.nav.addGame}</Link>
          <Link href="/about">{t.nav.about}</Link>
          <Link href="/contact">{t.nav.contact}</Link>
          <Link href="/privacy">{t.nav.privacy}</Link>
          <Link href="/terms">{t.nav.terms}</Link>
        </nav>
      </div>
    </footer>
  );
}
