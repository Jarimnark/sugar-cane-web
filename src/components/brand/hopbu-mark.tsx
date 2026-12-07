interface HopbuMarkProps {
  className?: string;
  title?: string;
}

// Ink mark: the body follows currentColor and the face cuts back to the page
// surface, so it flips with light/dark. PNGs in /public/hopbu/ are for icons only.
export default function HopbuMark({ className, title }: HopbuMarkProps) {
  return (
    <svg
      className={className}
      viewBox="12 11.5 176 176"
      role={title ? "img" : undefined}
      aria-hidden={title ? undefined : true}
      aria-label={title}
    >
      <path
        d="M38 90 L46 22 L94 56 Z"
        fill="currentColor"
        stroke="currentColor"
        strokeWidth={6}
        strokeLinejoin="round"
      />
      <path
        d="M162 90 L154 22 L106 56 Z"
        fill="currentColor"
        stroke="currentColor"
        strokeWidth={6}
        strokeLinejoin="round"
      />
      <rect x={30} y={52} width={140} height={128} rx={44} fill="currentColor" />
      <circle cx={74} cy={114} r={10} style={{ fill: "var(--color-surface)" }} />
      <circle cx={126} cy={114} r={10} style={{ fill: "var(--color-surface)" }} />
      <path
        d="M93 136 L107 136 L100 144 Z"
        style={{ fill: "var(--color-surface)", stroke: "var(--color-surface)" }}
        strokeWidth={4}
        strokeLinejoin="round"
      />
    </svg>
  );
}
