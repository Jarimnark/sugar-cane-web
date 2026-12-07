import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { RetryButton } from "@/components/system/retry";
import { ButtonLink } from "@/components/ui/button";
import { PageHead } from "@/components/ui/section";
import { Alert, EmptyState } from "@/components/ui/states";
import { ApiError, serverApi } from "@/lib/api";
import { t } from "@/lib/strings";
import { MyListView } from "./my-list-view";

const PAGE_SIZE = 20;

export const metadata: Metadata = { title: t.nav.myList };

export default async function MyListPage() {
  const first = await serverApi.getMyList(1, PAGE_SIZE).catch((err) => {
    if (err instanceof ApiError && err.status === 401) redirect("/login?next=/my-list");
    return null;
  });

  return (
    <>
      <PageHead title={t.nav.myList} sub={t.myList.sub} />
      {!first ? (
        <Alert variant="error" action={<RetryButton />}>
          {t.error.network}
        </Alert>
      ) : first.total === 0 ? (
        <EmptyState
          icon="bookmark"
          title={t.empty.myList}
          body={t.empty.myListBody}
          action={
            <ButtonLink href="/browse" variant="primary">
              {t.nav.browse}
            </ButtonLink>
          }
        />
      ) : (
        <MyListView first={first} pageSize={PAGE_SIZE} />
      )}
    </>
  );
}
