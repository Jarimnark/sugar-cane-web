import sanitizeHtml from "sanitize-html";

/** Same list as the API (internal/richtext): what the editor makes and .hb-prose shows. */
const ALLOWED_TAGS = ["h2", "h3", "p", "br", "ul", "ol", "li", "strong", "b", "em", "i", "u"];

type LegacyBlocks = { blocks?: { children?: { text?: string }[] }[] };

/** Plain text of the old block format ({"v":1,"blocks":[…]}), or null if it isn't that format. */
function legacyBlocksText(raw: string): string | null {
  if (!raw.trimStart().startsWith("{")) return null;
  try {
    const parsed = JSON.parse(raw) as LegacyBlocks;
    if (!Array.isArray(parsed?.blocks)) return null;
    return parsed.blocks
      .map((b) => (b.children ?? []).map((c) => c.text ?? "").join(""))
      .filter(Boolean)
      .join("\n\n");
  } catch {
    return null;
  }
}

/**
 * HTML only when it opens with a tag the editor (or an MCP client) sends; matches the API's rule.
 * Anything else is plain text, where "<3" or "a<b และ c>d" are words, not tags.
 */
function isHtml(raw: string): boolean {
  return /^<(p|h[1-6]|ul|ol|li|blockquote|div|strong|b|em|i|u|br)[\s/>]/i.test(raw.trimStart());
}

function escapeHtml(text: string): string {
  return text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

function cleanHtml(raw: string): string {
  return sanitizeHtml(raw, { allowedTags: ALLOWED_TAGS, allowedAttributes: {} });
}

/**
 * Any stored description (editor HTML, plain text, old block format) as safe HTML: for the game page
 * and as the editor's starting content. The API already cleans on save; this guards older rows.
 */
export function descriptionHtml(raw: string): string {
  if (isHtml(raw)) return cleanHtml(raw);
  return (legacyBlocksText(raw) ?? raw)
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean)
    .map((p) => `<p>${escapeHtml(p).replace(/\n/g, "<br>")}</p>`)
    .join("");
}

/** YouTube thumbnail for a video link, or null for any other site. */
export function videoThumb(url: string): string | null {
  try {
    const u = new URL(url);
    const host = u.hostname.replace(/^www\.|^m\./, "");
    const id =
      host === "youtu.be" ? u.pathname.slice(1) : host === "youtube.com" ? (u.searchParams.get("v") ?? u.pathname.split("/")[2]) : null;
    return id && /^[\w-]{6,20}$/.test(id) ? `https://i.ytimg.com/vi/${id}/hqdefault.jpg` : null;
  } catch {
    return null;
  }
}
