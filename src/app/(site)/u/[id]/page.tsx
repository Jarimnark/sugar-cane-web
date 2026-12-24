import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { cache } from "react";
import { Avatar } from "@/components/ui/avatar";
import { GameGrid } from "@/components/ui/game-card";
import { PageHead, Section } from "@/components/ui/section";
import { EmptyState } from "@/components/ui/states";
import { ApiError, serverApi } from "@/lib/api";
import { t } from "@/lib/strings";

interface Props {
  params: Promise<{ id: string }>;
}

const loadDeveloper = cache(async (id: string) => {
  try {
    return await serverApi.getDeveloper(id);
  } catch (err) {
    if (err instanceof ApiError && err.status === 404) notFound();
    throw err;
  }
});

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const dev = await loadDeveloper((await params).id);
  return { title: dev.display_name, description: dev.bio || undefined };
}

/** A developer's public page: who they are, then their published games (design system: Developer profile). */
export default async function DeveloperPage({ params }: Props) {
  const dev = await loadDeveloper((await params).id);
  return (
    <>
      <PageHead lead={<Avatar src={dev.photo_url} name={dev.display_name} size="lg" />} title={dev.display_name} sub={dev.bio} />
      {dev.games.length === 0 ? (
        <EmptyState icon="pad" title={t.profile.noGames} />
      ) : (
        <Section title={t.profile.games}>
          <GameGrid games={dev.games} />
        </Section>
      )}
    </>
  );
}
