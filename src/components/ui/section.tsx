import Link from "next/link";
import type { ReactNode } from "react";
import { t } from "@/lib/strings";
import { Icon } from "./icon";

interface SectionProps {
  title: ReactNode;
  /** "ดูเพิ่ม" link, usually into Browse with the matching sort. */
  moreHref?: string;
  children: ReactNode;
  id?: string;
}

export function Section({ title, moreHref, children, id }: SectionProps) {
  const headingId = id ? `${id}-h` : undefined;
  return (
    <section className="hb-sec" id={id} aria-labelledby={headingId}>
      <div className="hb-sec__head">
        <h2 id={headingId}>{title}</h2>
        {moreHref && (
          <Link href={moreHref} className="hb-sec__more">
            {t.action.seeMore}
            <Icon name="forward" />
          </Link>
        )}
      </div>
      {children}
    </section>
  );
}

export function PageHead({ title, sub, actions, lead }: { title: ReactNode; sub?: ReactNode; actions?: ReactNode; lead?: ReactNode }) {
  return (
    <div className={`hb-pagehead${lead ? " hb-pagehead--profile" : ""}`}>
      {lead}
      <div>
        <h1>{title}</h1>
        {sub && <p>{sub}</p>}
      </div>
      {actions}
    </div>
  );
}
