import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { ApiError, serverApi } from "@/lib/api";
import { t } from "@/lib/strings";
import { GameForm } from "../_components/game-form";

export const metadata: Metadata = { title: t.gameForm.addTitle };

export default async function NewGamePage() {
  const [user, options] = await Promise.all([
    serverApi.getSession().catch((err) => {
      if (err instanceof ApiError && err.status === 401) redirect("/login?next=/games/new");
      throw err;
    }),
    serverApi.getMasterOptions(),
  ]);
  return <GameForm options={options} devName={user.display_name} />;
}
