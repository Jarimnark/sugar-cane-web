import type { ReactNode } from "react";

export type BadgeVariant = "draft" | "published" | "dev" | "neutral" | "onart";

export function Badge({ variant = "neutral", children }: { variant?: BadgeVariant; children: ReactNode }) {
  return <span className={`hb-badge hb-badge--${variant}`}>{children}</span>;
}

export function StatusBadge({ published }: { published: boolean }) {
  return <Badge variant={published ? "published" : "draft"}>{published ? "Published" : "Draft"}</Badge>;
}
