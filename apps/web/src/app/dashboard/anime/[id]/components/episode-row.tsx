import type { AnimeEpisodeItem } from "@free/api/routers/anime";
import { FilmIcon } from "lucide-react";

import { formatAnimeDate } from "@/lib/anime-format";

export function EpisodeRow({ episode }: { episode: AnimeEpisodeItem }) {
  const airdate = formatAnimeDate(episode.airdate);

  return (
    <article className="flex flex-col gap-4 py-5 sm:flex-row sm:gap-5">
      <div className="relative aspect-video w-full shrink-0 overflow-hidden rounded-lg bg-muted sm:w-52">
        {episode.thumbnailUrl ? (
          <img
            src={episode.thumbnailUrl}
            alt={episode.title}
            loading="lazy"
            className="size-full object-cover"
          />
        ) : (
          <div className="flex size-full items-center justify-center text-muted-foreground">
            <FilmIcon className="size-6" />
          </div>
        )}
      </div>

      <div className="flex min-w-0 flex-1 flex-col gap-1.5">
        <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
          <h2 className="text-base font-semibold tracking-tight text-foreground sm:text-lg">
            {episode.number !== null ? (
              <span className="mr-2 font-normal tabular-nums text-muted-foreground">
                {episode.number}
              </span>
            ) : null}
            {episode.title}
          </h2>
          {episode.length ? (
            <span className="shrink-0 text-sm tabular-nums text-muted-foreground">
              {episode.length} min
            </span>
          ) : null}
        </div>

        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm tabular-nums text-muted-foreground">
          {episode.seasonNumber ? <span>Season {episode.seasonNumber}</span> : null}
          {airdate ? <span>{airdate}</span> : null}
          {episode.japaneseTitle ? (
            <span className="truncate">{episode.japaneseTitle}</span>
          ) : null}
        </div>

        {episode.synopsis ? (
          <p className="max-w-[70ch] text-sm leading-relaxed text-muted-foreground">
            {episode.synopsis}
          </p>
        ) : (
          <p className="text-sm text-muted-foreground">No episode summary available.</p>
        )}
      </div>
    </article>
  );
}
