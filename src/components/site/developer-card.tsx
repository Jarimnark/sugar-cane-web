import { ButtonLink } from "@/components/ui/button";
import { t } from "@/lib/strings";

export function DeveloperCard() {
  return (
    <section className="hb-card" aria-labelledby="developers-h">
      <div className="hb-card__head">
        <h2 id="developers-h">{t.developers.title}</h2>
        <p>{t.developers.sub}</p>
      </div>
      <div className="hb-card__actions">
        <ButtonLink href="/games/new" variant="primary" icon="plus">
          {t.nav.addGame}
        </ButtonLink>
        <ButtonLink href="/contact#developers" variant="ghost">
          {t.developers.request}
        </ButtonLink>
      </div>
    </section>
  );
}
