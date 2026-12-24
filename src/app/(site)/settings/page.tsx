import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { ApiError, serverApi } from "@/lib/api";
import { isPublished } from "@/lib/catalog";
import { loginProviders } from "@/lib/oauth";
import { errorForCode, t } from "@/lib/strings";
import { SettingsView } from "./settings-view";

export const metadata: Metadata = { title: t.settings.title };
export const dynamic = "force-dynamic";

interface Props {
  searchParams: Promise<{ connected?: string; error?: string }>;
}

export default async function SettingsPage({ searchParams }: Props) {
  const sp = await searchParams;
  const user = await serverApi.getSession().catch((err) => {
    if (err instanceof ApiError && err.status === 401) redirect("/login?next=/settings");
    throw err;
  });
  const [connections, sessions, games, providers] = await Promise.all([
    serverApi.getConnections().catch(() => []),
    serverApi.getSessions().catch(() => null),
    serverApi.getMyGames().catch(() => []),
    loginProviders(),
  ]);

  return (
    <SettingsView
      user={user}
      connections={connections}
      providers={providers}
      deviceCount={sessions?.count ?? 1}
      publishedCount={games.filter(isPublished).length}
      connected={sp.connected}
      error={errorForCode(sp.error)}
    />
  );
}
