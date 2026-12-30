import { THEME_SCRIPT } from "./theme-key";

/** Origin of an absolute URL, or undefined for empty/relative values (same origin is already 'self'). */
function originOf(url: string | undefined): string | undefined {
  if (!url) return undefined;
  try {
    return new URL(url).origin;
  } catch {
    return undefined;
  }
}

let themeHash: Promise<string> | undefined;

/** 'sha256-…' source for the inline theme script in the root layout. */
function themeScriptHash(): Promise<string> {
  themeHash ??= crypto.subtle
    .digest("SHA-256", new TextEncoder().encode(THEME_SCRIPT))
    .then((buf) => `'sha256-${btoa(String.fromCharCode(...new Uint8Array(buf)))}'`);
  return themeHash;
}

/**
 * Content-Security-Policy for HTML pages. Scripts need this request's nonce (Next.js adds it to its own
 * scripts); 'strict-dynamic' lets those scripts load chunks and the Umami tag. Values come from env at
 * request time, so one image works for staging and prod. `httpsPage` false (local, staging on a bare IP)
 * also allows http: images, since the media bucket is then served over http too.
 */
export async function contentSecurityPolicy(nonce: string, httpsPage: boolean): Promise<string> {
  const dev = process.env.NODE_ENV !== "production";
  const umami = originOf(process.env.UMAMI_SCRIPT_URL);
  // Umami Cloud serves the script from cloud.umami.is but sends events to gateway.umami.is.
  const umamiSend = originOf(process.env.UMAMI_CONNECT_URL);
  const api = originOf(process.env.NEXT_PUBLIC_API_URL);

  const directives: Record<string, (string | undefined | false)[]> = {
    "default-src": ["'self'"],
    "script-src": ["'self'", `'nonce-${nonce}'`, "'strict-dynamic'", await themeScriptHash(), umami, dev && "'unsafe-eval'"],
    // React style={{}} attributes cannot carry a nonce.
    "style-src": ["'self'", "'unsafe-inline'"],
    // Avatars come from OAuth providers, thumbnails from game hosts, banners from the media bucket.
    "img-src": ["'self'", "data:", "blob:", "https:", !httpsPage && "http:"],
    "font-src": ["'self'"],
    "connect-src": ["'self'", api, umami, umamiSend, dev && "ws:"],
    // Game pages play YouTube videos in place; the privacy-enhanced host sets no cookies until play.
    "frame-src": ["https://www.youtube-nocookie.com"],
    "object-src": ["'none'"],
    "base-uri": ["'self'"],
    "form-action": ["'self'"],
    "frame-ancestors": ["'none'"],
  };

  return Object.entries(directives)
    .map(([name, values]) => [name, ...new Set(values.filter(Boolean))].join(" "))
    .join("; ");
}
