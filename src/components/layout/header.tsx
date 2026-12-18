"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import HopbuMark from "@/components/brand/hopbu-mark";
import { Avatar } from "@/components/ui/avatar";
import { ButtonLink, IconButton } from "@/components/ui/button";
import { Menu } from "@/components/ui/menu";
import { browserApi } from "@/lib/api";
import { userHref } from "@/lib/routes";
import { isCurrent } from "@/lib/routes";
import { t } from "@/lib/strings";
import type { User } from "@/types/api";
import { SearchBox } from "./search-box";

const NAV = [
  { href: "/", label: t.nav.home },
  { href: "/browse", label: t.nav.browse },
  { href: "/my-list", label: t.nav.myList },
];

interface HeaderProps {
  user: User | null;
  /** Login page: no Login button pointing at itself. */
  hideLogin?: boolean;
}

export function Header({ user, hideLogin }: HeaderProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [searchOpen, setSearchOpen] = useState(false);

  function back() {
    if (window.history.length > 1) router.back();
    else router.push("/");
  }

  async function logout() {
    try {
      await browserApi.logout();
    } finally {
      window.location.href = "/";
    }
  }

  const loginHref =
    pathname === "/" ? "/login" : `/login?next=${encodeURIComponent(pathname)}`;

  return (
    <>
      <header className="hb-header">
        <div className="hb-wrap hb-header__in">
          <IconButton
            icon="back"
            label={t.nav.back}
            className="hb-header__back"
            onClick={back}
          />
          <Link className="hb-logo" href="/">
            <HopbuMark />
            {t.brand}
          </Link>
          <nav className="hb-nav" aria-label="Main">
            {NAV.map((n) => (
              <Link
                key={n.href}
                href={n.href}
                aria-current={isCurrent(pathname, n.href) ? "page" : undefined}
              >
                {n.label}
              </Link>
            ))}
          </nav>
          <SearchBox />
          <div className="hb-header__end">
            <IconButton
              icon="search"
              label={t.nav.search}
              className="hb-header__sbtn"
              onClick={() => setSearchOpen(true)}
            />
            <ButtonLink
              href="/games/new"
              size="sm"
              icon="plus"
              className="hb-header__add"
            >
              {t.nav.addGame}
            </ButtonLink>
            {user ? (
              <Menu
                label={t.nav.menu}
                triggerClassName="hb-avatar-btn"
                trigger={
                  <Avatar src={user.photo_url} name={user.display_name} />
                }
                items={[
                  {
                    label: t.nav.profile,
                    icon: "user",
                    onSelect: () => router.push(userHref(user.id)),
                  },
                  {
                    label: t.nav.myGames,
                    icon: "pad",
                    onSelect: () => router.push("/games/mine"),
                  },
                  {
                    label: t.nav.settings,
                    icon: "settings",
                    onSelect: () => router.push("/settings"),
                  },
                  {
                    label: t.nav.logout,
                    icon: "logout",
                    onSelect: logout,
                    separated: true,
                  },
                ]}
              />
            ) : (
              !hideLogin && (
                <ButtonLink href={loginHref} variant="primary" size="sm">
                  {t.nav.login}
                </ButtonLink>
              )
            )}
          </div>
        </div>
      </header>
      {searchOpen && (
        <div
          className="fixed inset-0 z-40 bg-bg"
          role="dialog"
          aria-modal="true"
          aria-label={t.nav.search}
        >
          <div className="hb-wrap flex items-center gap-2 py-2">
            <IconButton
              icon="back"
              label={t.action.close}
              onClick={() => setSearchOpen(false)}
            />
            <div className="min-w-0 flex-1">
              <SearchBox autoFocus onDone={() => setSearchOpen(false)} />
            </div>
          </div>
        </div>
      )}
    </>
  );
}
