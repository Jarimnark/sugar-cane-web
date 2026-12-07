"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { TAB_ROOTS } from "./tab-bar";

/** The .hb-app size container. Pages that aren't a tab root show a back button on phones. */
export function AppFrame({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const hasBack = !TAB_ROOTS.includes(pathname);
  return <div className={`hb-app${hasBack ? " has-back" : ""}`}>{children}</div>;
}
