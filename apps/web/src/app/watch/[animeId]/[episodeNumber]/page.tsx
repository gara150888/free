import WatchView from "./watch-view";

export default async function WatchPage({
  params,
}: {
  params: Promise<{ animeId: string; episodeNumber: string }>;
}) {
  const { animeId, episodeNumber } = await params;
  const parsedNumber = Number.parseInt(episodeNumber, 10);

  return (
    <WatchView
      animeId={animeId}
      episodeNumber={Number.isFinite(parsedNumber) && parsedNumber > 0 ? parsedNumber : 1}
    />
  );
}
