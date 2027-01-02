import { SiteHeader } from "@/components/site-header";

import EpisodesView from "./episodes-view";

export default async function AnimeEpisodesPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  return (
    <>
      <SiteHeader title="Manage Sources" />
      <EpisodesView animeId={id} />
    </>
  );
}
