"use client";

import { useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { Art } from "@/components/ui/art";
import { Icon } from "@/components/ui/icon";
import { t } from "@/lib/strings";

export interface GameVideo {
  url: string;
  /** Set for YouTube links, which play inside the banner frame; other sites open in a new tab. */
  youtubeId: string | null;
}

interface GameMediaProps {
  name: string;
  banner?: string | null;
  shots: string[];
  videos: GameVideo[];
}

type Pick = { kind: "banner"; key: string } | { kind: "shot"; key: string; src: string } | { kind: "video"; key: string; id: string };

const BANNER: Pick = { kind: "banner", key: "banner" };

/** Big banner frame plus a strip that picks what it shows: the banner, a screenshot or a YouTube video. */
export function GameMedia({ name, banner, shots, videos }: GameMediaProps) {
  const [pick, setPick] = useState<Pick>(BANNER);
  const strip = useRef<HTMLDivElement>(null);

  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const step = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowUp" ? -1 : 0;
    if (!step || !strip.current) return;
    const items = [...strip.current.querySelectorAll<HTMLElement>(":scope > button, :scope > a")];
    const at = items.indexOf(document.activeElement as HTMLElement);
    if (at < 0) return;
    e.preventDefault();
    const next = items[(at + step + items.length) % items.length];
    next.focus();
    // Arrowing past a video shouldn't start it; Enter or a click plays it.
    if (next.tagName === "BUTTON" && next.dataset.kind !== "video") next.click();
  };

  const thumb = (p: Pick, label: string, body: ReactNode) => (
    <button key={p.key} type="button" data-kind={p.kind} aria-pressed={p.key === pick.key} aria-label={label} onClick={() => setPick(p)}>
      {body}
    </button>
  );

  const hasStrip = shots.length > 0 || videos.length > 0;

  return (
    <div className="hb-gpage__media">
      <div className="hb-gpage__banner">
        {pick.kind === "video" ? (
          <iframe
            key={pick.key}
            src={`https://www.youtube-nocookie.com/embed/${pick.id}?autoplay=1&rel=0`}
            title={`${name} · ${t.game.video}`}
            allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
            referrerPolicy="strict-origin-when-cross-origin"
          />
        ) : (
          <Art src={pick.kind === "shot" ? pick.src : banner} name={name} eager />
        )}
      </div>
      {hasStrip && (
        <div className="hb-gpage__shots" aria-label={t.game.media} role="group" ref={strip} onKeyDown={onKey}>
          {thumb(BANNER, t.game.showBanner, <Art src={banner} name={name} />)}
          {videos.map((v, i) => {
            const mark = (
              <>
                {/* eslint-disable-next-line @next/next/no-img-element -- third-party video thumbnail */}
                {v.youtubeId && <img src={`https://i.ytimg.com/vi/${v.youtubeId}/hqdefault.jpg`} alt="" loading="lazy" />}
                <span className="hb-vid">
                  <Icon name="play" filled />
                </span>
              </>
            );
            return v.youtubeId ? (
              thumb({ kind: "video", key: v.url, id: v.youtubeId }, t.game.playVideo(i + 1), mark)
            ) : (
              <a key={v.url} href={v.url} target="_blank" rel="noopener noreferrer" aria-label={t.game.openVideo(i + 1)}>
                {mark}
              </a>
            );
          })}
          {shots.map((src, i) => thumb({ kind: "shot", key: src, src }, t.game.showScreenshot(i + 1), <Art src={src} name={name} />))}
        </div>
      )}
    </div>
  );
}
