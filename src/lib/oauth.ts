import { serverApi } from "./api";
import type { OAuthProvider } from "@/types/api";

const ALL: OAuthProvider[] = ["google", "facebook", "discord"];

/**
 * Providers the API is configured for, so the login page never shows a button that fails.
 * If the API can't be reached, show all: login would fail either way, and an empty page is worse.
 */
export async function loginProviders(): Promise<OAuthProvider[]> {
  try {
    const { providers } = await serverApi.getOAuthProviders();
    return providers.filter((p) => ALL.includes(p));
  } catch {
    return ALL;
  }
}
