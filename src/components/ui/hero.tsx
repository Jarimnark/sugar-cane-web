import Link from "next/link";
import type { ReactNode } from "react";
import type { Game } from "@/types/api";
import { Art } from "./art";
import { Badge } from "./badge";

interface HeroProps {
  game: Pick<Game, "name" | "pitch" | "banner" | "dev">;
  /** The game page. The title link is stretched over the whole hero (D35); Play, Like and Save stay on top. */
  href: string;
  label: string;
  meta?: ReactNode;
  /** The Play set, or a See more link when the game has no links. */
  play: ReactNode;
  /** Like and Save. */
  reactions: ReactNode;
}

export function Hero({ game, href, label, meta, play, reactions }: HeroProps) {
  return (
    <article className="hb-hero">
      <div className="hb-hero__art">
        <Art src={game.banner} name={game.name} eager />
      </div>
      <div className="hb-hero__body">
        <Badge>{label}</Badge>
        <h2 className="hb-hero__title">
          <Link href={href}>{game.name}</Link>
        </h2>
        {game.pitch && <p className="hb-hero__pitch">{game.pitch}</p>}
        <div className="hb-hero__meta">
          {game.dev && <span>{game.dev}</span>}
          {meta}
        </div>
        <div className="hb-hero__actions">
          <div className="hb-hero__group hb-hero__group--play">{play}</div>
          <div className="hb-hero__group">{reactions}</div>
        </div>
      </div>
    </article>
  );
}
