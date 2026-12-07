import { Checkbox } from "@/components/ui/field";
import { t } from "@/lib/strings";
import type { CategoryDetailResponse, CategoryItem } from "@/types/api";
import type { BrowseState } from "./browse-query";

export type FilterKey = "genre" | "platform" | "style" | "players";

export const GROUPS: { key: FilterKey; option: keyof CategoryDetailResponse; label: string }[] = [
  { key: "genre", option: "genres", label: t.browse.group.genre },
  { key: "platform", option: "platforms", label: t.browse.group.platform },
  { key: "style", option: "play_styles", label: t.browse.group.style },
  { key: "players", option: "players", label: t.browse.group.players },
];

interface FilterGroupsProps {
  options: CategoryDetailResponse;
  params: BrowseState;
  onToggle: (key: FilterKey, slug: string) => void;
}

/** One checkbox group per filter. Options with no published games are hidden unless already ticked. */
export function FilterGroups({ options, params, onToggle }: FilterGroupsProps) {
  return (
    <>
      {GROUPS.map(({ key, option, label }) => {
        const picked = params[key] ?? [];
        const items = (options[option] ?? []).filter((o: CategoryItem) => o.game_count > 0 || picked.includes(o.slug));
        if (items.length === 0) return null;
        return (
          <fieldset key={key}>
            <legend>{label}</legend>
            {items.map((o) => (
              <Checkbox
                key={o.slug}
                label={o.name}
                aside={o.game_count}
                checked={picked.includes(o.slug)}
                onChange={() => onToggle(key, o.slug)}
              />
            ))}
          </fieldset>
        );
      })}
    </>
  );
}
