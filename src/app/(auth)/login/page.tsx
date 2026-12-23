import type { Metadata } from "next";
import Link from "next/link";
import { Alert } from "@/components/ui/states";
import { loginProviders } from "@/lib/oauth";
import { safeNext } from "@/lib/routes";
import { errorForCode, t } from "@/lib/strings";
import { OAuthButtons } from "./oauth-buttons";

export const metadata: Metadata = { title: t.login.title };

interface LoginPageProps {
  searchParams: Promise<{ next?: string; error?: string }>;
}

export default async function LoginPage({ searchParams }: LoginPageProps) {
  const { next, error } = await searchParams;
  const message = errorForCode(error);
  const back = safeNext(next);
  const providers = await loginProviders();

  return (
    <div className="hb-login">
      <h1>{t.login.title}</h1>
      <p>{t.login.body}</p>
      {message && <Alert variant="error">{message}</Alert>}
      <OAuthButtons providers={providers} next={back === "/" ? undefined : back} />
      <small>{t.login.firstTime}</small>
      <small>
        {t.login.agree} <Link href="/terms">{t.nav.terms}</Link> {t.login.and}{" "}
        <Link href="/privacy">{t.nav.privacy}</Link>
      </small>
    </div>
  );
}
