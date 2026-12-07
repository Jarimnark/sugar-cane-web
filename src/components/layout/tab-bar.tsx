"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Icon, type IconName } from "@/components/ui/icon";
import { isCurrent } from "@/lib/routes";
import { t } from "@/lib/strings";

const TABS: { href: string; label: string; icon: IconName }[] = [
  { href: "/", label: t.nav.home, icon: "home" },
  { href: "/browse", label: t.nav.browse, icon: "grid" },
  { href: "/my-list", label: t.nav.myList, icon: "bookmark" },
  { href: "/games/mine", label: t.nav.myGames, icon: "pad" },
];

export const TAB_ROOTS = TABS.map((x) => x.href);

/** Phones and tablets only (CSS hides it from 1024px); replaces the hamburger menu (D31). */
export function TabBar() {
  const pathname = usePathname();
  return (
    <nav className="hb-tabbar" aria-label="Main">
      {TABS.map((tab) => (
        <Link key={tab.href} href={tab.href} aria-current={isCurrent(pathname, tab.href) ? "page" : undefined}>
          <Icon name={tab.icon} />
          {tab.label}
        </Link>
      ))}
    </nav>
  );
}

