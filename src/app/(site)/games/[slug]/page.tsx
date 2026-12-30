import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cache, type ReactNode } from "react";
import { PlaySet } from "@/components/game/play-set";
import { Reactions } from "@/components/game/reactions";
import { Art } from "@/components/ui/art";
import { Avatar } from "@/components/ui/avatar";
import { ButtonLink } from "@/components/ui/button";
import { Tag } from "@/components/ui/chip";
import { ScrollRow } from "@/components/ui/game-card";
import { ShelfCatStage } from "@/components/shelf/shelf-cat";
import { Icon } from "@/components/ui/icon";
import { Alert } from "@/components/ui/states";
import { ApiError, serverApi } from "@/lib/api";
import { openGraph } from "@/lib/seo";
import {
  browseHref,
  editGameHref,
  isHttpUrl,
  listingRequestHref,
  playLinks,
  userHref,
} from "@/lib/routes";
import { t } from "@/lib/strings";
import type { CommentListResponse, Game, User } from "@/types/api";
import { Comments } from "./comments";
import { descriptionHtml, videoThumb } from "@/lib/description";
import { PLAY_ANCHOR_ID, PlayBar } from "./play-bar";
import { ShareButton } from "./share-button";
import { ViewTracker } from "./view-tracker";

interface Props {
  params: Promise<{ slug: string }>;
}

// generateMetadata and the page share one request.
const loadGame = cache(async (slug: string): Promise<Game> => {
  let key = slug;
  try {
    key = decodeURIComponent(slug);
  } catch {
    // A stray "%" stays as typed; the API answers 404.
  }
  try {
    return await serverApi.getGame(encodeURIComponent(key));
  } catch (err) {
    if (err instanceof ApiError && err.status === 404) notFound();
    throw err;
  }
});

const orEmpty = <T,>(p: Promise<T>, empty: T) => p.catch(() => empty);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const game = await loadGame((await params).slug);
  return {
    title: game.name,
    description: game.pitch,
    openGraph: openGraph({
      title: game.name,
      description: game.pitch || undefined,
      image: game.banner || undefined,
      type: "article",
    }),
    twitter: { card: "summary_large_image" },
  };
}

export default async function GamePage({ params }: Props) {
  const game = await loadGame((await params).slug);
  const [related, comments, viewer] = await Promise.all([
    orEmpty(serverApi.getRelatedGames(game.id), [] as Game[]),
    orEmpty(
      serverApi.getGameComments(game.id, {
        sort: "newest",
        page: 1,
        limit: 20,
      }),
      { count: 0, items: [] } as CommentListResponse,
    ),
    orEmpty(serverApi.getSession(), null as User | null),
  ]);
  const isOwner = viewer?.id === game.owner_id;
  const shots = (game.screenshots ?? []).filter(isHttpUrl);
  const videos = (game.video_links ?? []).filter(isHttpUrl);
  const description = game.description ? descriptionHtml(game.description) : "";

  return (
    <>
      <ViewTracker gameId={game.id} />
      {isOwner && (
        <div className="hb-gpage__owner">
          <Alert
            variant="info"
            action={
              <ButtonLink
                href={editGameHref(game.id)}
                variant="secondary"
                size="sm"
                icon="edit"
              >
                {t.action.edit}
              </ButtonLink>
            }
          >
            {t.game.yourGame}
          </Alert>
        </div>
      )}

      <ShelfCatStage>
        <div className="hb-gpage">
          <div className="hb-gpage__media">
            <div className="hb-gpage__banner">
              <Art src={game.banner} name={game.name} eager />
            </div>
            {(shots.length > 0 || videos.length > 0) && (
              <div
                className="hb-gpage__shots"
                aria-label={t.game.media}
                role="list"
              >
                {videos.map((url) => {
                  const thumb = videoThumb(url);
                  return (
                    <a
                      key={url}
                      href={url}
                      target="_blank"
                      rel="noopener noreferrer"
                      role="listitem"
                      aria-label={t.game.video}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element -- third-party video thumbnail */}
                      {thumb && <img src={thumb} alt="" loading="lazy" />}
                      <span className="hb-vid">
                        <Icon name="play" filled />
                      </span>
                    </a>
                  );
                })}
                {shots.map((src) => (
                  <div key={src} role="listitem">
                    <Art src={src} name={game.name} />
                  </div>
                ))}
              </div>
            )}
          </div>

          <aside className="hb-gpage__side">
            <h1>{game.name}</h1>
            {(game.owner || game.dev) && (
              <div className="hb-gpage__dev">
                <Avatar src={game.owner?.photo_url} size="sm" />
                <span>
                  {t.game.by}{" "}
                  {game.owner ? (
                    <Link href={userHref(game.owner.id)}>
                      {game.dev || game.owner.display_name}
                    </Link>
                  ) : (
                    <b>{game.dev}</b>
                  )}
                </span>
              </div>
            )}
            {game.pitch && <p className="hb-gpage__pitch">{game.pitch}</p>}
            {playLinks(game).length > 0 && (
              <div className="hb-gpage__play" id={PLAY_ANCHOR_ID}>
                <PlaySet game={game} size="lg" />
              </div>
            )}
            <div className="hb-gpage__react">
              <Reactions
                gameId={game.id}
                likeCount={game.like_count}
                liked={game.liked}
                saved={game.saved}
              />
              <ShareButton title={game.name} />
            </div>
            <Facts game={game} />
            {!isOwner && (
              <p className="hb-note">
                {t.developers.claim}{" "}
                <Link href={listingRequestHref(game)}>
                  {t.developers.claimLink}
                </Link>
              </p>
            )}
          </aside>

          <div className="hb-gpage__body">
            {description && (
              <section aria-labelledby="details-h">
                <h2 className="hb-h" id="details-h">
                  {t.game.details}
                </h2>
                <div
                  className="hb-prose"
                  dangerouslySetInnerHTML={{ __html: description }}
                />
              </section>
            )}
            <Comments
              gameId={game.id}
              initial={comments}
              isMember={Boolean(viewer)}
            />
          </div>
        </div>
        {related.length > 0 && (
          <section className="hb-gpage__related" aria-labelledby="related-h">
            <div className="hb-sec__head">
              <h2 id="related-h">{t.rank.related}</h2>
            </div>
            <ScrollRow games={related} />
          </section>
        )}
      </ShelfCatStage>

      {playLinks(game).length > 0 && <PlayBar game={game} />}
    </>
  );
}

/** Every value links into Browse with that filter on. */
function Facts({ game }: { game: Game }) {
  const rows: [string, ReactNode[]][] = [
    [
      t.browse.group.genre,
      (game.genres ?? []).map((g) => (
        <Tag key={g.slug} href={browseHref({ genre: [g.slug] })}>
          {g.name}
        </Tag>
      )),
    ],
    [
      t.browse.group.platform,
      (game.platforms ?? []).map((p) => (
        <Tag key={p.slug} href={browseHref({ platform: [p.slug] })}>
          {p.name}
        </Tag>
      )),
    ],
    [
      t.browse.group.style,
      (game.play_styles ?? []).map((s) => (
        <Tag key={s.slug} href={browseHref({ style: [s.slug] })}>
          {s.name}
        </Tag>
      )),
    ],
    [
      t.browse.group.players,
      game.players
        ? [
            <Tag key="p" href={browseHref({ players: [game.players] })}>
              {game.players_label ?? game.players}
            </Tag>,
          ]
        : [],
    ],
    [
      t.game.tag,
      (game.tags ?? []).map((tag) => (
        <Tag key={tag} href={browseHref({ tag })}>
          {tag}
        </Tag>
      )),
    ],
  ];
  const shown = rows.filter(([, values]) => values.length > 0);
  if (shown.length === 0) return null;
  return (
    <dl className="hb-facts">
      {shown.map(([label, values]) => (
        <div key={label}>
          <dt>{label}</dt>
          <dd>{values}</dd>
        </div>
      ))}
    </dl>
  );
}
