import PublicAnimeView from "./public-anime-view";

export default async function PublicAnimePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <PublicAnimeView animeId={id} />;
}
