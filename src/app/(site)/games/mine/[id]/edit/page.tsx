import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { cache } from "react";
import { ApiError, serverApi } from "@/lib/api";
import { descriptionHtml } from "@/lib/description";
import { t } from "@/lib/strings";
import { GameForm } from "../../../_components/game-form";

interface Props {
  params: Promise<{ id: string }>;
}

const loadGame = cache(async (id: string) => {
  try {
    return await serverApi.getMyGame(id);
  } catch (err) {
    if (err instanceof ApiError && err.status === 401) redirect(`/login?next=${encodeURIComponent(`/games/mine/${id}/edit`)}`);
    // Someone else's game looks the same as a missing one.
    if (err instanceof ApiError && [400, 403, 404].includes(err.status)) notFound();
    throw err;
  }
});

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const game = await loadGame((await params).id);
  return { title: `${t.action.edit} ${game.name}` };
}

export default async function EditGamePage({ params }: Props) {
  const { id } = await params;
  const [game, options] = await Promise.all([loadGame(id), serverApi.getMasterOptions()]);
  return <GameForm options={options} game={game} description={game.description ? descriptionHtml(game.description) : ""} devName={game.dev ?? ""} />;
}
