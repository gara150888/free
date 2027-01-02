"use client";

import type { AnimeSearchItem } from "@free/api/routers/anime";
import { Badge } from "@free/ui/components/badge";
import * as React from "react";

import {
  formatAnimeDate,
  formatAnimeRating,
  formatAnimeStatus,
  formatRuntime,
} from "@/lib/anime-format";

function buildFacts(anime: AnimeSearchItem) {
  const startLabel = formatAnimeDate(anime.startDate);
  const endLabel = formatAnimeDate(anime.endDate);
  const nextReleaseLabel = formatAnimeDate(anime.nextRelease);
  const runtime = formatRuntime(anime.totalLength);

  return [
    {
      label: "Score",
      value: formatAnimeRating(anime.averageRating, 2) ?? "Unrated",
    },
    ...(anime.ratingRank ? [{ label: "Rating rank", value: `#${anime.ratingRank}` }] : []),
    ...(anime.popularityRank ? [{ label: "Popularity", value: `#${anime.popularityRank}` }] : []),
    { label: "Users", value: anime.userCount.toLocaleString() },
    { label: "Favorites", value: anime.favoritesCount.toLocaleString() },
    ...(startLabel
      ? [
          {
            label: "Aired",
            value: endLabel && endLabel !== startLabel ? `${startLabel} to ${endLabel}` : startLabel,
          },
        ]
      : []),
    ...(runtime ? [{ label: "Total runtime", value: runtime }] : []),
    ...(anime.ageRating
      ? [
          {
            label: "Age rating",
            value: anime.ageRatingGuide
              ? `${anime.ageRating} (${anime.ageRatingGuide})`
              : anime.ageRating,
          },
        ]
      : []),
    ...(nextReleaseLabel ? [{ label: "Next episode", value: nextReleaseLabel }] : []),
  ];
}

export function AnimeDetailsHeader({ anime }: { anime: AnimeSearchItem }) {
  const [expanded, setExpanded] = React.useState(false);
  const status = formatAnimeStatus(anime.status);
  const isLongSynopsis = Boolean(anime.synopsis && anime.synopsis.length > 260);
  const facts = buildFacts(anime);

  return (
    <section className="flex flex-col gap-5">
      {anime.coverUrl ? (
        <div className="h-36 w-full overflow-hidden rounded-xl bg-muted sm:h-48">
          <img
            src={anime.coverUrl}
            alt={`${anime.title} banner`}
            className="size-full object-cover"
          />
        </div>
      ) : null}

      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:gap-6">
        {anime.posterLargeUrl || anime.posterUrl ? (
          <img
            src={anime.posterLargeUrl ?? anime.posterUrl ?? ""}
            alt={anime.title}
            className="aspect-[2/3] w-24 shrink-0 rounded-lg bg-muted object-cover sm:w-32"
          />
        ) : null}

        <div className="flex min-w-0 flex-1 flex-col gap-2.5">
          <div className="flex flex-col gap-0.5">
            <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
              {anime.title}
            </h1>
            {anime.japaneseTitle ? (
              <p className="text-sm text-muted-foreground">{anime.japaneseTitle}</p>
            ) : null}
          </div>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm tabular-nums text-muted-foreground">
            {anime.subtype ? <span>{anime.subtype}</span> : null}
            {status ? <span>{status}</span> : null}
            {anime.episodeCount ? (
              <span>
                {anime.episodeCount} {anime.episodeCount === 1 ? "episode" : "episodes"}
              </span>
            ) : null}
            {anime.episodeLength ? <span>{anime.episodeLength} min each</span> : null}
          </div>

          {anime.categories.length > 0 ? (
            <div className="flex flex-wrap gap-1.5">
              {anime.categories.map((category) => (
                <Badge key={category} variant="secondary" className="font-normal">
                  {category}
                </Badge>
              ))}
            </div>
          ) : null}

          {anime.synopsis ? (
            <div className="flex flex-col items-start gap-1.5 pt-1">
              <p
                className={`max-w-[70ch] whitespace-pre-line text-sm leading-relaxed text-muted-foreground ${
                  isLongSynopsis && !expanded ? "line-clamp-3" : ""
                }`}
              >
                {anime.synopsis}
              </p>
              {isLongSynopsis ? (
                <button
                  type="button"
                  onClick={() => setExpanded((prev) => !prev)}
                  className="text-sm font-medium text-foreground underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  {expanded ? "Show less" : "Read full synopsis"}
                </button>
              ) : null}
            </div>
          ) : null}
        </div>
      </div>

      <dl className="grid grid-cols-2 gap-x-6 gap-y-4 border-t border-border pt-4 text-sm tabular-nums sm:grid-cols-3 lg:grid-cols-4">
        {facts.map((fact) => (
          <div key={fact.label} className="flex flex-col gap-0.5">
            <dt className="text-muted-foreground">{fact.label}</dt>
            <dd className="font-medium text-foreground">{fact.value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
