"use client";

import { useState, type KeyboardEvent } from "react";
import { ActiveChip, Chip } from "@/components/ui/chip";
import { Checkbox, Field, Input, Radio } from "@/components/ui/field";
import { MAX_GENRES, MAX_PLAY_STYLES, MAX_TAGS } from "@/lib/catalog";
import { t } from "@/lib/strings";
import type { MasterOption } from "@/types/api";
import { FieldGroup, FormCard } from "./form-card";
import type { Errors, FormValues } from "./form-state";

type Keys = "genreIds" | "platformIds" | "playStyleIds" | "players" | "tags";

interface CategoryCardProps {
  options: MasterOption;
  values: Pick<FormValues, Keys>;
  errors: Errors;
  set: <K extends Keys>(key: K, value: FormValues[K]) => void;
}

function toggle(list: string[], id: string, max: number): string[] {
  if (list.includes(id)) return list.filter((x) => x !== id);
  return list.length >= max ? list : [...list, id];
}

export function CategoryCard({ options, values, errors, set }: CategoryCardProps) {
  const [tag, setTag] = useState("");

  function addTag(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key !== "Enter" && e.key !== ",") return;
    e.preventDefault();
    const next = tag.trim().replace(/,$/, "").toLowerCase();
    if (next && !values.tags.includes(next) && values.tags.length < MAX_TAGS) set("tags", [...values.tags, next]);
    setTag("");
  }

  return (
    <FormCard title={t.gameForm.category} sub={t.gameForm.categorySub}>
      <FieldGroup label={t.gameForm.genre} required aside={t.gameForm.pickUpTo(MAX_GENRES)} error={errors.genre} dataKey="genre">
        <div className="hb-chips">
          {options.genres.map((g) => (
            <Chip key={g.id} pressed={values.genreIds.includes(g.id)} onClick={() => set("genreIds", toggle(values.genreIds, g.id, MAX_GENRES))}>
              {g.name}
            </Chip>
          ))}
        </div>
      </FieldGroup>
      <FieldGroup label={t.gameForm.playStyle} required aside={t.gameForm.pickUpTo(MAX_PLAY_STYLES)} error={errors.play_style} dataKey="play_style">
        <div className="hb-chips">
          {options.play_styles.map((p) => (
            <Chip
              key={p.id}
              pressed={values.playStyleIds.includes(p.id)}
              onClick={() => set("playStyleIds", toggle(values.playStyleIds, p.id, MAX_PLAY_STYLES))}
            >
              {p.name}
            </Chip>
          ))}
        </div>
      </FieldGroup>
      <div className="hb-row2">
        <FieldGroup label={t.gameForm.platform} required error={errors.platform} dataKey="platform">
          {options.platforms.map((p) => (
            <Checkbox
              key={p.id}
              label={p.name}
              checked={values.platformIds.includes(p.id)}
              onChange={() => set("platformIds", toggle(values.platformIds, p.id, options.platforms.length))}
            />
          ))}
        </FieldGroup>
        <FieldGroup label={t.gameForm.players}>
          {options.player_counts.map((p) => (
            <Radio key={p.id} name="players" label={p.name} checked={values.players === p.slug} onChange={() => set("players", p.slug)} />
          ))}
        </FieldGroup>
      </div>
      <Field label={t.gameForm.tag} optional hint={t.gameForm.tagHint} counter={`${values.tags.length}/${MAX_TAGS}`}>
        {({ id, describedBy }) => (
          <Input
            id={id}
            aria-describedby={describedBy}
            placeholder={t.gameForm.tagPlaceholder}
            value={tag}
            maxLength={30}
            disabled={values.tags.length >= MAX_TAGS}
            onChange={(e) => setTag(e.target.value)}
            onKeyDown={addTag}
          />
        )}
      </Field>
      {values.tags.length > 0 && (
        <div className="hb-chips">
          {values.tags.map((tg) => (
            <ActiveChip key={tg} removeLabel={t.gameForm.removeTag(tg)} onRemove={() => set("tags", values.tags.filter((x) => x !== tg))}>
              {tg}
            </ActiveChip>
          ))}
        </div>
      )}
    </FormCard>
  );
}
