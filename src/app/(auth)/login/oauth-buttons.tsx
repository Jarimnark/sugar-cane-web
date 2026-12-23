"use client";

import { ProviderLogo, PROVIDER_NAME } from "@/components/brand/provider-logo";
import { track } from "@/lib/analytics";
import { browserApi } from "@/lib/api";
import { t } from "@/lib/strings";
import type { OAuthProvider } from "@/types/api";

const PROVIDERS: OAuthProvider[] = ["google", "facebook", "discord"];

/** Official-style provider buttons (D36): logo left, label centred, the third column balances the logo. */
export function OAuthButtons({ next }: { next?: string }) {
  return (
    <div className="hb-login__providers">
      {PROVIDERS.map((p) => (
        <button
          key={p}
          type="button"
          className={`hb-oauth hb-oauth--${p}`}
          onClick={() => {
            track("login_start", { provider: p });
            browserApi.startOAuth(p, next);
          }}
        >
          <ProviderLogo provider={p} onBrand />
          <span>{t.login.with(PROVIDER_NAME[p])}</span>
          <span aria-hidden="true" />
        </button>
      ))}
    </div>
  );
}
