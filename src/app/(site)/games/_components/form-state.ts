import { MIN_NAME_CHARS } from "@/lib/catalog";
import { t } from "@/lib/strings";
import type { CreateGamePayload, MyGame } from "@/types/api";

export interface FormValues {
  name: string;
  pitch: string;
  description: string;
  banner: string;
  screenshots: string[];
  video: string;
  linkWeb: string;
  linkAndroid: string;
  linkIos: string;
  genreIds: string[];
  platformIds: string[];
  playStyleIds: string[];
  players: string;
  tags: string[];
}

/** Keys match the API's publish `fields`, plus the form-only ones. */
export type FieldKey =
  | "name"
  | "pitch"
  | "banner"
  | "link"
  | "link_web"
  | "link_android"
  | "link_ios"
  | "video"
  | "genre"
  | "platform"
  | "play_style"
  | "description";

export type Errors = Partial<Record<FieldKey, string>>;

/** What Publish needs, in the order of the side checklist. */
export const PUBLISH_CHECKS = ["pitch", "banner", "genre", "platform", "link", "play_style"] as const;
export type PublishCheck = (typeof PUBLISH_CHECKS)[number];

export function toValues(game: MyGame | undefined, description: string): FormValues {
  return {
    name: game?.name ?? "",
    pitch: game?.pitch ?? "",
    description,
    banner: game?.banner ?? "",
    screenshots: game?.screenshots ?? [],
    video: game?.video_links?.[0] ?? "",
    linkWeb: game?.link_web ?? "",
    linkAndroid: game?.link_android ?? "",
    linkIos: game?.link_ios ?? "",
    genreIds: game?.genres?.map((g) => g.id) ?? [],
    platformIds: game?.platforms?.map((p) => p.id) ?? [],
    playStyleIds: game?.play_styles?.map((p) => p.id) ?? [],
    players: game?.players ?? "",
    tags: game?.tags ?? [],
  };
}

function hasPublishableLink(v: FormValues): boolean {
  const links = [v.linkWeb, v.linkAndroid, v.linkIos].map((l) => l.trim()).filter(Boolean);
  return links.length > 0 && links.every(isHttps);
}

export function checkDone(v: FormValues): Record<PublishCheck, boolean> {
  return {
    pitch: v.pitch.trim() !== "",
    banner: v.banner !== "",
    genre: v.genreIds.length > 0,
    platform: v.platformIds.length > 0,
    // Ticked only when Publish would accept every link given (https only).
    link: hasPublishableLink(v),
    play_style: v.playStyleIds.length > 0,
  };
}

function isHttps(url: string): boolean {
  try {
    return new URL(url).protocol === "https:";
  } catch {
    return false;
  }
}

/** Errors for Save draft (only what would be rejected) or Publish (also everything the checklist needs). */
export function validate(v: FormValues, publish: boolean): Errors {
  const e: Errors = {};
  if (v.name.trim().length < MIN_NAME_CHARS) e.name = t.gameForm.err.name;
  for (const [key, url] of [
    ["link_web", v.linkWeb],
    ["link_android", v.linkAndroid],
    ["link_ios", v.linkIos],
    ["video", v.video],
  ] as const) {
    if (url.trim() && !isHttps(url.trim())) e[key] = t.gameForm.err.https;
  }
  if (publish) {
    const done = checkDone(v);
    for (const key of PUBLISH_CHECKS) if (!done[key]) e[key] = t.gameForm.err[key];
  }
  return e;
}

export function toPayload(v: FormValues, game: MyGame | undefined): CreateGamePayload {
  const extraVideos = game?.video_links?.slice(1) ?? [];
  return {
    id: game?.id,
    slug: game?.slug ?? "",
    name: v.name.trim(),
    pitch: v.pitch.trim(),
    description: v.description.trim(),
    banner: v.banner || undefined,
    screenshots: v.screenshots,
    video_links: [v.video.trim(), ...extraVideos].filter(Boolean),
    link_web: v.linkWeb.trim() || undefined,
    link_android: v.linkAndroid.trim() || undefined,
    link_ios: v.linkIos.trim() || undefined,
    genre_ids: v.genreIds,
    platform_ids: v.platformIds,
    play_style_ids: v.playStyleIds,
    players: v.players,
    tags: v.tags,
    bg: game?.bg,
  };
}

/** API field names (publish `fields` and validator names) to the form's keys. */
export function apiFieldKey(field: string): FieldKey | null {
  const map: Record<string, FieldKey> = {
    name: "name",
    pitch: "pitch",
    banner: "banner",
    link: "link",
    description: "description",
    link_web: "link_web",
    link_android: "link_android",
    link_ios: "link_ios",
    video_links: "video",
    genre: "genre",
    genre_ids: "genre",
    platform: "platform",
    platform_ids: "platform",
    play_style: "play_style",
    play_style_ids: "play_style",
  };
  return map[field.toLowerCase().replace(/\[\d+\]$/, "")] ?? null;
}
