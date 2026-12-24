/* Umami custom events. The script is only on the page when UMAMI_SCRIPT_URL and
   UMAMI_WEBSITE_ID are set, so every call is a no-op locally and in tests. */

type EventData = Record<string, string | number | boolean>;

export type AnalyticsEvent =
  | "play"
  | "like"
  | "save"
  | "share"
  | "comment"
  | "search"
  | "publish"
  | "login_start"
  | "feedback";

declare global {
  interface Window {
    umami?: { track: (name: string, data?: EventData) => void };
  }
}

export function track(event: AnalyticsEvent, data?: EventData) {
  try {
    window.umami?.track(event, data);
  } catch {
    // Analytics must never break the page.
  }
}
