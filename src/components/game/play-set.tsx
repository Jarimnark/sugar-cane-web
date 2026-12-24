"use client";

import type { IconName } from "@/components/ui/icon";
import { Icon } from "@/components/ui/icon";
import { track } from "@/lib/analytics";
import { browserApi } from "@/lib/api";
import { type Platform, playLinks } from "@/lib/routes";
import { t } from "@/lib/strings";
import type { Game } from "@/types/api";

const PLATFORM: Record<Platform, { label: string; icon: IconName }> = {
  web: { label: t.action.play, icon: "globe" },
  android: { label: "Android", icon: "android" },
  ios: { label: "iOS", icon: "apple" },
};

interface PlaySetProps {
  game: Pick<Game, "id" | "link_web" | "link_android" | "link_ios">;
  size?: "md" | "lg";
  /** Icon-only buttons, for the narrow phone Play bar. */
  iconsOnly?: boolean;
}

/** One Play button per platform the game has. Same priority, so same colour and equal width (D35). */
export function PlaySet({ game, size = "md", iconsOnly }: PlaySetProps) {
  const links = playLinks(game);
  if (links.length === 0) return null;
  const icons = iconsOnly && links.length > 1;
  return (
    <div className={`hb-playset${icons ? " hb-playset--icons" : ""}`}>
      {links.map(({ platform, href }) => {
        const { label, icon } = PLATFORM[platform];
        return (
          <a
            key={platform}
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            className={`hb-btn hb-btn--play${size === "lg" ? " hb-btn--lg" : ""}`}
            aria-label={icons ? label : undefined}
            onClick={() => {
              track("play", { platform });
              void browserApi.trackGameEvent(game.id, "play").catch(() => {});
            }}
          >
            <Icon name={icon} />
            {!icons && label}
          </a>
        );
      })}
    </div>
  );
}
