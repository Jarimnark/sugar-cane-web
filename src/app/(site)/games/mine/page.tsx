import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { RetryButton } from "@/components/system/retry";
import { ButtonLink } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { PageHead } from "@/components/ui/section";
import { Alert, EmptyState } from "@/components/ui/states";
import { ApiError, serverApi } from "@/lib/api";
import { t } from "@/lib/strings";
import { MyGamesView } from "./my-games-view";

export const metadata: Metadata = { title: t.nav.myGames };

export default async function MyGamesPage() {
  const games = await serverApi.getMyGames().catch((err) => {
    if (err instanceof ApiError && err.status === 401) redirect("/login?next=/games/mine");
    return null;
  });

  const addGame = (
    <ButtonLink href="/games/new" variant="primary">
      <Icon name="plus" />
      {t.nav.addGame}
    </ButtonLink>
  );

  return (
    <>
      <PageHead title={t.nav.myGames} sub={t.myGames.sub} actions={games?.length ? addGame : undefined} />
      {!games ? (
        <Alert variant="error" action={<RetryButton />}>
          {t.error.network}
        </Alert>
      ) : games.length === 0 ? (
        <EmptyState icon="pad" title={t.empty.myGames} action={addGame} />
      ) : (
        <MyGamesView initial={games} />
      )}
    </>
  );
}
