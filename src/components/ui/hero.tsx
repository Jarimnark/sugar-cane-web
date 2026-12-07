import type { ReactNode } from "react";
import type { Game } from "@/types/api";
import { Art } from "./art";
import { Badge } from "./badge";

interface HeroProps {
  game: Pick<Game, "name" | "pitch" | "banner" | "dev">;
  label: string;
  meta?: ReactNode;
  /** Play, Like and Save: client components owned by the page. */
  actions: ReactNode;
}

export function Hero({ game, label, meta, actions }: HeroProps) {
  return (
    <article className="hb-hero">
      <div className="hb-hero__art">
        <Art src={game.banner} name={game.name} eager />
      </div>
      <div className="hb-hero__body">
        <Badge>{label}</Badge>
        <h2 className="hb-hero__title">{game.name}</h2>
        {game.pitch && <p className="hb-hero__pitch">{game.pitch}</p>}
        <div className="hb-hero__meta">
          {game.dev && <span>{game.dev}</span>}
          {meta}
        </div>
        <div className="hb-hero__actions">{actions}</div>
      </div>
    </article>
  );
}
