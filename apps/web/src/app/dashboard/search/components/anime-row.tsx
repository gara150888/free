import type { AnimeSearchItem } from "@free/api/routers/anime";
import { Badge } from "@free/ui/components/badge";
import { FilmIcon } from "lucide-react";

import {
  formatAnimeRating,
  formatAnimeStatus,
  formatAnimeYear,
} from "@/lib/anime-format";

export function AnimeRow({
  item,
  onSelect,
}: {
  item: AnimeSearchItem;
  onSelect: (item: AnimeSearchItem) => void;
}) {
  const year = formatAnimeYear(item.startDate);
  const status = formatAnimeStatus(item.status);
  const rating = formatAnimeRating(item.averageRating);

  return (
    <button
      type="button"
      onClick={() => onSelect(item)}
      className="group flex w-full gap-4 py-5 text-left transition-colors hover:bg-muted/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:gap-5 sm:px-2"
    >
      <div className="relative aspect-[2/3] w-20 shrink-0 overflow-hidden rounded-lg bg-muted sm:w-24">
        {item.posterUrl ? (
          <img
            src={item.posterUrl}
            alt={item.title}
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
          <h2 className="text-base font-semibold tracking-tight text-foreground group-hover:text-primary sm:text-lg">
            {item.title}
          </h2>
          {rating ? (
            <span className="shrink-0 text-sm font-medium tabular-nums text-foreground">
              {rating}
            </span>
          ) : null}
        </div>

        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm tabular-nums text-muted-foreground">
          {item.subtype ? <span>{item.subtype}</span> : null}
          {status ? <span>{status}</span> : null}
          {year ? <span>{year}</span> : null}
          {item.episodeCount ? (
            <span>
              {item.episodeCount} {item.episodeCount === 1 ? "episode" : "episodes"}
            </span>
          ) : null}
          {item.ageRating ? <span>Rated {item.ageRating}</span> : null}
        </div>

        {item.synopsis ? (
          <p className="line-clamp-2 max-w-[70ch] text-sm leading-relaxed text-muted-foreground">
            {item.synopsis}
          </p>
        ) : null}

        {item.categories.length > 0 ? (
          <div className="mt-1 flex flex-wrap gap-1.5">
            {item.categories.slice(0, 5).map((category) => (
              <Badge key={category} variant="secondary" className="font-normal">
                {category}
              </Badge>
            ))}
            {item.categories.length > 5 ? (
              <Badge variant="outline" className="font-normal text-muted-foreground">
                +{item.categories.length - 5}
              </Badge>
            ) : null}
          </div>
        ) : null}
      </div>
    </button>
  );
}
