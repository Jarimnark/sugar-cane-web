import sanitizeHtml from "sanitize-html";

const ALLOWED_TAGS = ["h2", "p", "ul", "ol", "li", "strong", "u", "br"];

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

/** Rich-text descriptions are sanitised; older plain-text and block-format ones become paragraphs. */
export function descriptionHtml(raw: string): string {
  if (raw.trimStart().startsWith("<")) {
    return sanitizeHtml(raw, { allowedTags: ALLOWED_TAGS, allowedAttributes: {} });
  }
  return (legacyBlocksText(raw) ?? raw)
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean)
    .map((p) => `<p>${sanitizeHtml(p, { allowedTags: [], allowedAttributes: {} }).replace(/\n/g, "<br>")}</p>`)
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

/** Stored description as plain text for the form's textarea (paragraphs kept as blank lines). */
export function descriptionText(raw: string | undefined | null): string {
  const s = (raw ?? "").trim();
  if (!s) return "";
  if (s.startsWith("[") || s.startsWith("{")) {
    const legacy = legacyBlocksText(s);
    if (legacy !== null) return legacy;
  }
  if (!/<[a-z][\s\S]*>/i.test(s)) return s;
  return s
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/(p|h[1-6]|li|blockquote|div)>/gi, "\n\n")
    .replace(/<li[^>]*>/gi, "• ")
    .replace(/<[^>]+>/g, "")
    .replace(/&nbsp;/g, " ")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&amp;/g, "&")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}
