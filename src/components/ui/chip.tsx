import Link from "next/link";
import type { ReactNode } from "react";
import { Icon } from "./icon";

interface ChipProps {
  pressed?: boolean;
  onClick?: () => void;
  children: ReactNode;
}

export function Chip({ pressed, onClick, children }: ChipProps) {
  return (
    <button type="button" className="hb-chip" aria-pressed={pressed} onClick={onClick}>
      {children}
    </button>
  );
}

/** An applied filter; the × removes it. */
export function ActiveChip({ children, onRemove, removeLabel }: { children: ReactNode; onRemove: () => void; removeLabel: string }) {
  return (
    <span className="hb-chip hb-chip--active">
      {children}
      <button type="button" onClick={onRemove} aria-label={removeLabel}>
        <Icon name="x" />
      </button>
    </span>
  );
}

/** Genre, platform and tag values on the game page link into Browse with that filter. */
export function Tag({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link href={href} className="hb-tag">
      {children}
    </Link>
  );
}
