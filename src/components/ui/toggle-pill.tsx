import { compact } from "@/lib/format";
import { t } from "@/lib/strings";
import { Icon } from "./icon";

interface PillProps {
  pressed: boolean;
  onToggle: () => void;
  disabled?: boolean;
}

export function LikePill({ pressed, onToggle, count, disabled }: PillProps & { count: number }) {
  return (
    <button
      type="button"
      className="hb-pill hb-pill--like"
      aria-pressed={pressed}
      aria-label={`${t.action.like} (${count})`}
      onClick={onToggle}
      disabled={disabled}
    >
      <Icon name="heart" />
      {compact(count)}
    </button>
  );
}

export function SavePill({ pressed, onToggle, disabled }: PillProps) {
  return (
    <button type="button" className="hb-pill" aria-pressed={pressed} onClick={onToggle} disabled={disabled}>
      <Icon name="bookmark" />
      {pressed ? t.action.saved : t.action.save}
    </button>
  );
}
