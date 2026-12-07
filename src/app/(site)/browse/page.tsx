import type { Metadata } from "next";
import { RetryButton } from "@/components/system/retry";
import { PageHead } from "@/components/ui/section";
import { Alert } from "@/components/ui/states";
import { serverApi } from "@/lib/api";
import { browseHref, parseBrowseParams } from "@/lib/routes";
import { t } from "@/lib/strings";
import { PAGE_SIZE, toFilter } from "./browse-query";
import { BrowseView } from "./browse-view";

export const metadata: Metadata = { title: t.browse.title };

interface BrowsePageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export default async function BrowsePage({ searchParams }: BrowsePageProps) {
  const params = parseBrowseParams(await searchParams);
  const data = await Promise.all([
    serverApi.getCategoryDetail(),
    serverApi.listGames({ ...toFilter(params), page: 1, limit: PAGE_SIZE }),
  ]).catch(() => null);

  if (!data) {
    return (
      <>
        <PageHead title={t.browse.title} />
        <Alert variant="error" action={<RetryButton />}>
          {t.error.network}
        </Alert>
      </>
    );
  }

  const [options, first] = data;
  return (
    <>
      <PageHead title={t.browse.title} sub={t.browse.count(first.total)} />
      <BrowseView href={browseHref(params)} params={params} options={options} first={first} />
    </>
  );
}
