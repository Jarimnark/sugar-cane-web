import Link from "next/link";
import type { ReactNode } from "react";
import { Art } from "./art";

interface GameRowProps {
  href: string;
  name: string;
  banner?: string | null;
  badge?: ReactNode;
  meta: ReactNode;
  actions?: ReactNode;
}

/** List row for My games: art, name + status, meta line, actions. */
export function GameRow({ href, name, banner, badge, meta, actions }: GameRowProps) {
  return (
    <div className="hb-grow">
      <Link className="hb-grow__art" href={href} aria-label={name} tabIndex={-1}>
        <Art src={banner} name={name} />
      </Link>
      <div>
        <div className="hb-grow__title">
          <Link href={href}>{name}</Link>
          {badge}
        </div>
        <div className="hb-grow__meta">{meta}</div>
      </div>
      {actions && <div className="hb-grow__actions">{actions}</div>}
    </div>
  );
}
