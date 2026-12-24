import { ButtonLink } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/states";
import { t } from "@/lib/strings";

export function NotFoundBody() {
  return (
    <EmptyState
      page
      icon="search"
      title={t.error.notFoundTitle}
      body={t.error.notFoundBody}
      action={
        <ButtonLink href="/browse" variant="secondary">
          {t.nav.browse}
        </ButtonLink>
      }
    />
  );
}
