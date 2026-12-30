"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { LiquidCat, type CatParts } from "@/lib/liquid-cat";

// The game banner is no perch: it starts right under the sticky header, which would hide the cat.
const COVER = ".hb-gcard__art, .hb-gpage__shots > *";
const SHELF = ".hb-row__track, .hb-ggrid, .hb-gpage__shots";
const SLEEPY_FRAME_MS = 1000 / 24;

/** Lets the shelf cat (D43) roam over its children. It starts on the first cover. Decorative: no focus, hidden from screen readers. */
export function ShelfCatStage({ children }: { children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  const svg = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const stage = root.current;
    const art = svg.current;
    if (!stage || !art) return;

    const parts = {} as Record<string, Element>;
    art.querySelectorAll("[data-cat]").forEach((n) => (parts[n.getAttribute("data-cat") as string] = n));
    const cat = new LiquidCat(parts as unknown as CatParts);
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)");

    let home = stage.querySelector<HTMLElement>(COVER);
    let perch = home;
    let mouse: [number, number] | null = null;
    let raf = 0;
    let last = 0;
    let drawn = 0;
    let onScreen = true;

    const place = () => {
      const r = stage.getBoundingClientRect();
      if (perch) {
        const c = perch.getBoundingClientRect();
        cat.ledge = { x0: c.left - r.left, x1: c.right - r.left, y: c.top - r.top, tuck: false };
      } else cat.ledge = null;
      if (mouse) cat.point(mouse[0] - r.left, mouse[1] - r.top);
      else if (cat.ledge) cat.point(cat.ledge.x1 - 30, cat.ledge.y + 60);
    };

    const still = () => {
      place();
      cat.settle();
      cat.blink = 1;
      cat.draw();
    };

    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      if (cat.asleep && now - drawn < SLEEPY_FRAME_MS) return;
      const dt = Math.min(0.05, (now - (last || now)) / 1000);
      last = now;
      drawn = now;
      place();
      for (let left = dt; left > 0; left -= 1 / 120) cat.step(Math.min(left, 1 / 120));
      cat.draw();
    };

    const run = () => {
      cancelAnimationFrame(raf);
      last = 0;
      if (calm.matches) still();
      else if (onScreen && !document.hidden) raf = requestAnimationFrame(frame);
    };

    const sit = (cover: HTMLElement | null) => {
      if (cover === perch) return;
      perch = cover;
      if (cover) home = cover;
      if (calm.matches) still();
    };

    const follow = (e: PointerEvent) => {
      mouse = [e.clientX, e.clientY];
      const target = e.target instanceof Element ? e.target : null;
      const shelf = target?.closest(SHELF);
      let best = target?.closest<HTMLElement>(COVER) ?? null;
      if (!best && shelf) {
        let near = Infinity;
        shelf.querySelectorAll<HTMLElement>(COVER).forEach((c) => {
          const r = c.getBoundingClientRect();
          const d = Math.max(r.left - e.clientX, e.clientX - r.right, 0);
          if (d < near) {
            near = d;
            best = c;
          }
        });
      }
      sit(best);
    };
    const leave = () => {
      mouse = null;
      sit(home);
    };
    const poke = (e: PointerEvent) => {
      follow(e);
      if (!calm.matches) cat.squish();
    };
    // A swipe row or a resize moves the covers without moving the pointer.
    const nudge = () => {
      if (calm.matches) still();
    };

    const seen = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting;
      run();
    });

    if (!home) return;
    place();
    cat.settle();
    cat.draw();
    cat.idle = 0;

    stage.addEventListener("pointermove", follow);
    stage.addEventListener("pointerleave", leave);
    stage.addEventListener("pointerdown", poke);
    stage.addEventListener("scroll", nudge, { capture: true, passive: true });
    window.addEventListener("resize", nudge);
    document.addEventListener("visibilitychange", run);
    calm.addEventListener("change", run);
    seen.observe(stage);
    run();

    return () => {
      cancelAnimationFrame(raf);
      seen.disconnect();
      stage.removeEventListener("pointermove", follow);
      stage.removeEventListener("pointerleave", leave);
      stage.removeEventListener("pointerdown", poke);
      stage.removeEventListener("scroll", nudge, { capture: true });
      window.removeEventListener("resize", nudge);
      document.removeEventListener("visibilitychange", run);
      calm.removeEventListener("change", run);
    };
  }, []);

  return (
    <div ref={root} className="hb-cat-stage">
      {children}
      <svg ref={svg} className="hb-cat" aria-hidden="true" focusable="false">
        <path data-cat="tail" className="hb-cat__tail" />
        <path data-cat="body" className="hb-cat__ink" />
        <ellipse data-cat="gloss" className="hb-cat__gloss" rx="11" ry="3.2" />
        <g data-cat="head">
          <path data-cat="earL" className="hb-cat__ear" d="M-23 -7 L-22 -34 L-3 -21 Z" />
          <path data-cat="earR" className="hb-cat__ear" d="M23 -7 L22 -34 L3 -21 Z" />
          <path className="hb-cat__shine" d="M-17 -12 Q-11 -19 -3 -19.5" />
          <g data-cat="face">
            <g data-cat="open">
              <circle className="hb-cat__eye" cx="-10" cy="0" r="6.8" />
              <circle className="hb-cat__eye" cx="10" cy="0" r="6.8" />
              <g data-cat="pupils">
                <circle className="hb-cat__pupil" cx="-10" cy="0" r="4.5" />
                <circle className="hb-cat__pupil" cx="10" cy="0" r="4.5" />
                <circle className="hb-cat__glint" cx="-8.4" cy="-1.8" r="1.5" />
                <circle className="hb-cat__glint" cx="11.6" cy="-1.8" r="1.5" />
              </g>
            </g>
            <g data-cat="sleep" className="hb-cat__lid" strokeWidth="2.4" style={{ display: "none" }}>
              <path d="M-15 0 Q-10 5 -5 0" />
              <path d="M5 0 Q10 5 15 0" />
            </g>
            <g data-cat="glad" className="hb-cat__lid" strokeWidth="2.8" style={{ display: "none" }}>
              <path d="M-15 3 Q-10 -5 -5 3" />
              <path d="M5 3 Q10 -5 15 3" />
            </g>
            <ellipse className="hb-cat__blush" cx="-17" cy="8" rx="4" ry="2.5" opacity=".55" />
            <ellipse className="hb-cat__blush" cx="17" cy="8" rx="4" ry="2.5" opacity=".55" />
            <path className="hb-cat__blush" d="M-2.6 6.4 L2.6 6.4 L0 9.4 Z" />
          </g>
        </g>
      </svg>
    </div>
  );
}
