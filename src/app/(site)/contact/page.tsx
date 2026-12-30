import type { Metadata } from "next";
import { contactEmail, DocPage } from "@/components/site/doc-page";
import { FeedbackCard, ListingRequestCard } from "@/components/site/feedback";
import { serverApi } from "@/lib/api";
import { gameHref } from "@/lib/routes";
import { t } from "@/lib/strings";

export const metadata: Metadata = {
  title: "Contact",
  description: "ติดต่อทีม Hopbu ส่ง Feedback หรือขอแก้ไขและลบเกม",
};

interface Props {
  searchParams: Promise<{ game?: string | string[] }>;
}

async function requestedGame(slug: string | string[] | undefined) {
  if (typeof slug !== "string" || !slug) return undefined;
  // The form still works without the game, so a bad link must not break the page.
  return serverApi.getGame(encodeURIComponent(slug)).catch(() => undefined);
}

export default async function ContactPage({ searchParams }: Props) {
  const [email, game] = await Promise.all([
    contactEmail(),
    searchParams.then((sp) => requestedGame(sp.game)),
  ]);
  return (
    <DocPage title="Contact" sub="ติดต่อทีม Hopbu">
      <div className="hb-prose">
        {email ? (
          <p>
            มีคำถาม อยากร่วมงาน หรือเจอปัญหา ส่งอีเมลมาที่{" "}
            <a href={`mailto:${email}`}>{email}</a> หรือเขียนในฟอร์มข้างล่างก็ได้
          </p>
        ) : (
          <p>
            มีคำถาม อยากร่วมงาน หรือเจอปัญหา เขียนในฟอร์มข้างล่างได้เลย ทีมอ่านทุกข้อความ
          </p>
        )}
      </div>
      <FeedbackCard id="feedback" />
      <ListingRequestCard
        key={game?.id}
        id="developers"
        prefill={
          game &&
          t.developers.aboutGame(game.name, decodeURIComponent(gameHref(game)))
        }
      />
    </DocPage>
  );
}
