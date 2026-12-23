import { connection } from "next/server";
import type { ReactNode } from "react";
import { PageHead } from "@/components/ui/section";
import { fmtDate } from "@/lib/format";
import { t } from "@/lib/strings";

/** About, Contact, Privacy, Terms: page head, then one reading column (design system: l-doc). */
export function DocPage({
  title,
  sub,
  updated,
  children,
}: {
  title: string;
  sub: string;
  updated?: string;
  children: ReactNode;
}) {
  return (
    <>
      <PageHead title={title} sub={sub} />
      <div className="hb-doc">
        {updated && (
          <p className="hb-doc__date">{t.site.updated(fmtDate(updated))}</p>
        )}
        {children}
      </div>
    </>
  );
}

/** Where people can write to the team. Read per request so staging and prod can differ. */
export async function contactEmail(): Promise<string | undefined> {
  await connection();
  return process.env.CONTACT_EMAIL || undefined;
}
