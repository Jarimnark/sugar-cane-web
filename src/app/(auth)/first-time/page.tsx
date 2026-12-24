import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { ApiError, serverApi } from "@/lib/api";
import { safeNext } from "@/lib/routes";
import { t } from "@/lib/strings";
import { FirstTimeForm } from "./first-time-form";

export const metadata: Metadata = { title: t.firstTime.title };

interface Props {
  searchParams: Promise<{ next?: string }>;
}

/** Shown once, right after a new account is made (the OAuth callback sends new users here). */
export default async function FirstTimePage({ searchParams }: Props) {
  const next = safeNext((await searchParams).next);
  const user = await serverApi.getSession().catch((err) => {
    if (err instanceof ApiError && err.status === 401) redirect(`/login?next=${encodeURIComponent(next)}`);
    throw err;
  });

  return (
    <div className="hb-login">
      <h1>{t.firstTime.title}</h1>
      <p>{t.firstTime.body}</p>
      <FirstTimeForm name={user.display_name} photo={user.photo_url} next={next} />
    </div>
  );
}
