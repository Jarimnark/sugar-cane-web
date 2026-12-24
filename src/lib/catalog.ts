export const MAX_GENRES = 3;
export const MAX_PLAY_STYLES = 3;

export const MAX_SCREENSHOTS = 8;
/** Same limit as the API upload (5 MB) for banner and screenshots. */
export const MAX_IMAGE_BYTES = 5 * 1024 * 1024;

export const MAX_TAGS = 5;
export const MAX_PITCH_CHARS = 80;
export const MAX_DESCRIPTION_CHARS = 5000;
export const MIN_NAME_CHARS = 2;
export const MAX_NAME_CHARS = 100;

export const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"] as const;

/** The API's status "drafted" is shown as Draft. */
export function isPublished(game: { status: string }): boolean {
  return game.status === "published";
}
