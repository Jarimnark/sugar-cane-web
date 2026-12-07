import type { Metadata } from "next";
import { Alert } from "@/components/ui/states";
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

  return (
    <div className="hb-login">
      <h1>{t.login.title}</h1>
      <p>{t.login.body}</p>
      {message && <Alert variant="error">{message}</Alert>}
      <OAuthButtons next={back === "/" ? undefined : back} />
      <small>{t.login.firstTime}</small>
    </div>
  );
}
