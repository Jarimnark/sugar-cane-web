import type { Metadata } from "next";
import { PlaySet } from "@/components/game/play-set";
import { Reactions } from "@/components/game/reactions";
import { RetryButton } from "@/components/system/retry";
import { DeveloperCard } from "@/components/site/developer-card";
import { FeedbackCard } from "@/components/site/feedback";
import { ShelfCatStage } from "@/components/shelf/shelf-cat";
import { ButtonLink } from "@/components/ui/button";
import { ScrollRow } from "@/components/ui/game-card";
import { Hero } from "@/components/ui/hero";
import { Section } from "@/components/ui/section";
import { Alert, EmptyState } from "@/components/ui/states";
import { serverApi } from "@/lib/api";
import { browseHref, gameHref, playLinks } from "@/lib/routes";
import { t } from "@/lib/strings";
import type { HomeResponse } from "@/types/api";

export const metadata: Metadata = {
  title: { absolute: "Hopbu" },
};

async function loadHome(): Promise<HomeResponse | null> {
  try {
    return await serverApi.getHome();
  } catch {
    return null;
  }
}

export default async function HomePage() {
  const home = await loadHome();
  if (!home) {
    return (
      <Alert variant="error" action={<RetryButton />}>
        {t.error.network}
      </Alert>
    );
  }

  const [hero, ...trending] = home.trending;
  if (!hero) {
    return (
      <EmptyState
        icon="pad"
        title="ยังไม่มีเกมบน Hopbu"
        body="เป็นคนแรกที่ลงเกม แล้วเกมของคุณจะขึ้นตรงนี้"
        action={
          <ButtonLink href="/games/new" variant="primary" icon="plus">
            {t.nav.addGame}
          </ButtonLink>
        }
      />
    );
  }

  return (
    <>
      <h1 className="sr-only">Hopbu</h1>
      <ShelfCatStage>
        <Hero
          game={hero}
          href={gameHref(hero)}
          label={t.rank.trending}
          meta={hero.genres?.[0] && <span>{hero.genres[0].name}</span>}
          play={
            playLinks(hero).length > 0 ? (
              <PlaySet game={hero} />
            ) : (
              <ButtonLink href={gameHref(hero)} variant="primary">
                {t.action.seeMore}
              </ButtonLink>
            )
          }
          reactions={
            <Reactions
              gameId={hero.id}
              likeCount={hero.like_count}
              liked={hero.liked}
              saved={hero.saved}
            />
          }
        />
        {trending.length > 0 && (
          <Section
            id="trending"
            title={t.rank.trending}
            moreHref={browseHref({ sort: "popular" })}
          >
            <ScrollRow games={trending} />
          </Section>
        )}
        {home.most_liked.length > 0 && (
          <Section
            id="most-liked"
            title={t.rank.mostLiked}
            moreHref={browseHref({ sort: "most_liked" })}
          >
            <ScrollRow games={home.most_liked} />
          </Section>
        )}
        {home.new.length > 0 && (
          <Section
            id="new"
            title={t.rank.new}
            moreHref={browseHref({ sort: "newest" })}
          >
            <ScrollRow games={home.new} />
          </Section>
        )}
      </ShelfCatStage>
      <div className="hb-sec hb-pair">
        <DeveloperCard />
        <FeedbackCard />
      </div>
    </>
  );
}
