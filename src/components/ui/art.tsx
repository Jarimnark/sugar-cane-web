/* eslint-disable @next/next/no-img-element -- art lives on the upload bucket domain (R2), sized by its hb-* frame */

interface ArtProps {
  src?: string | null;
  /** Game name: used for alt text and the no-banner fallback. */
  name: string;
  eager?: boolean;
}

/** A game's 16:9 art. Without a banner it shows the first letter on the sunk surface. */
export function Art({ src, name, eager }: ArtProps) {
  if (!src) {
    return (
      <span className="grid h-full w-full place-items-center bg-sunk font-display text-h2 text-muted" aria-hidden="true">
        {name.trim().charAt(0).toUpperCase() || "?"}
      </span>
    );
  }
  return <img src={src} alt="" loading={eager ? "eager" : "lazy"} decoding="async" />;
}
