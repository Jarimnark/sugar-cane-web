#!/usr/bin/env bash
# Copies the hb-* component and layout CSS from the design system into
# src/styles/hopbu.css. Edit docs/design-system/index.html, then run this.
set -euo pipefail
here="$(cd "$(dirname "$0")/.." && pwd)"
ds="$here/../docs/design-system/index.html"
out="$here/src/styles/hopbu.css"
line() { grep -n "$1" "$ds" | head -1 | cut -d: -f1; }
c1=$(line "^   COMPONENTS — product classes"); c2=$(line "^/\* ---- Doc helpers for component pages")
l1=$(line "^   LAYOUT$"); l2=$(line "^/\* Doc-only: device frames")
{
  cat <<'HEAD'
/* =========================================================
   Hopbu components and layout (hb-*).
   Generated from docs/design-system/index.html by scripts/sync-design-css.sh.
   Change the design system first, then re-run the script; never edit here.
   Uses only the tokens defined in globals.css.
   ========================================================= */
HEAD
  sed -n "$((c1 + 2)),$((c2 - 1))p" "$ds"
  echo
  sed -n "$((l1 - 1)),$((l2 - 1))p" "$ds"
} > "$out"
echo "synced $(wc -l < "$out") lines into src/styles/hopbu.css"
