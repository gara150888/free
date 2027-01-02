"use client";

import { Badge } from "@free/ui/components/badge";
import { Button } from "@free/ui/components/button";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@free/ui/components/empty";
import { Separator } from "@free/ui/components/separator";
import { Skeleton } from "@free/ui/components/skeleton";
import { useQuery } from "@tanstack/react-query";
import {
  ArrowLeftIcon,
  ExternalLinkIcon,
  FilmIcon,
  PlayIcon,
} from "lucide-react";
import type { Route } from "next";
import Link from "next/link";
import * as React from "react";

import { AnimeDetailsHeader } from "@/app/dashboard/anime/[id]/components/anime-details-header";
import { EpisodesSkeleton } from "@/app/dashboard/anime/[id]/components/episodes-skeleton";
import { PaginationBar } from "@/components/anime/pagination-bar";
import { formatAnimeDate, getTrailerUrl } from "@/lib/anime-format";
import { useTRPC } from "@/utils/trpc";

const PAGE_SIZE = 20;

export default function PublicAnimeView({ animeId }: { animeId: string }) {
  const trpc = useTRPC();
  const [offset, setOffset] = React.useState(0);

  const animeQuery = useQuery({
    ...trpc.catalog.byId.queryOptions({ id: animeId }),
    staleTime: 30_000,
  });

  const episodesQuery = useQuery({
    ...trpc.catalog.episodes.queryOptions({
      animeId,
      limit: PAGE_SIZE,
      offset,
    }),
    enabled: Boolean(animeQuery.data),
    staleTime: 30_000,
  });

  if (animeQuery.isLoading) {
    return (
      <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col gap-6 px-4 py-6 lg:px-6 lg:py-8">
        <Skeleton className="h-40 w-full rounded-xl sm:h-48" />
        <Skeleton className="h-28 w-full rounded-lg" />
        <EpisodesSkeleton />
      </main>
    );
  }

  if (animeQuery.isError || !animeQuery.data) {
    return (
      <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col px-4 py-12 lg:px-6">
        <Empty>
          <EmptyHeader>
            <EmptyTitle>Anime not found</EmptyTitle>
            <EmptyDescription>
              This title has not been saved yet or was removed.
            </EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <Button nativeButton={false} variant="outline" render={<Link href="/" />}>
              Back to home
            </Button>
          </EmptyContent>
        </Empty>
      </main>
    );
  }

  const anime = animeQuery.data;
  const items = episodesQuery.data?.items ?? [];
  const totalCount = episodesQuery.data?.totalCount ?? 0;

  return (
    <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col gap-6 px-4 py-6 lg:px-6 lg:py-8">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Button
          nativeButton={false}
          variant="ghost"
          size="sm"
          className="-ml-2"
          render={<Link href="/" />}
        >
          <ArrowLeftIcon data-icon="inline-start" />
          Back to home
        </Button>
        <div className="flex items-center gap-2">
          {anime.firstEpisodeNumber !== null ? (
            <Button
              nativeButton={false}
              size="sm"
              render={
                <Link
                  href={`/watch/${encodeURIComponent(anime.id)}/${anime.firstEpisodeNumber}` as Route}
                />
              }
            >
              <PlayIcon data-icon="inline-start" />
              Watch episode {anime.firstEpisodeNumber}
            </Button>
          ) : null}
          {anime.youtubeVideoId ? (
            <Button
              nativeButton={false}
              variant="outline"
              size="sm"
              render={
                <a
                  href={getTrailerUrl(anime.youtubeVideoId)}
                  target="_blank"
                  rel="noreferrer"
                />
              }
            >
              Watch trailer
              <ExternalLinkIcon data-icon="inline-end" />
            </Button>
          ) : null}
        </div>
      </div>

      <AnimeDetailsHeader anime={anime} />

      <Separator />

      {episodesQuery.isLoading ? (
        <EpisodesSkeleton />
      ) : items.length === 0 ? (
        <Empty className="py-12">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <FilmIcon />
            </EmptyMedia>
            <EmptyTitle>No episodes saved yet</EmptyTitle>
            <EmptyDescription>
              Check back after an admin syncs episodes for this title.
            </EmptyDescription>
          </EmptyHeader>
        </Empty>
      ) : (
        <div className="flex flex-col">
          <div className="border-b border-border pb-3 text-sm tabular-nums text-muted-foreground">
            {totalCount.toLocaleString()} episodes
          </div>
          <div className="divide-y divide-border">
            {items.map((ep) => (
              <Link
                key={ep.id}
                href={`/watch/${encodeURIComponent(anime.id)}/${ep.number}` as Route}
                className="group flex flex-col gap-4 py-4 transition-colors hover:bg-muted/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:flex-row sm:gap-5 sm:px-2"
              >
                <div className="relative aspect-video w-full shrink-0 overflow-hidden rounded-lg bg-muted sm:w-48">
                  {ep.thumbnailUrl ? (
                    <img
                      src={ep.thumbnailUrl}
                      alt={ep.title}
                      loading="lazy"
                      className="size-full object-cover"
                    />
                  ) : (
                    <div className="flex size-full items-center justify-center text-muted-foreground">
                      <FilmIcon className="size-5" />
                    </div>
                  )}
                </div>

                <div className="flex min-w-0 flex-1 flex-col gap-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h2 className="text-base font-semibold tracking-tight group-hover:text-primary">
                      <span className="mr-2 font-normal tabular-nums text-muted-foreground">
                        {ep.number}
                      </span>
                      {ep.title}
                    </h2>
                    {ep.sourceCount > 0 ? (
                      <Badge variant="secondary" className="font-normal">
                        {ep.sourceCount} {ep.sourceCount === 1 ? "source" : "sources"}
                      </Badge>
                    ) : (
                      <span className="text-xs text-muted-foreground">No source yet</span>
                    )}
                  </div>
                  <div className="flex flex-wrap items-center gap-x-4 text-sm tabular-nums text-muted-foreground">
                    {formatAnimeDate(ep.airdate) ? (
                      <span>{formatAnimeDate(ep.airdate)}</span>
                    ) : null}
                    {ep.length ? <span>{ep.length} min</span> : null}
                  </div>
                  {ep.synopsis ? (
                    <p className="line-clamp-2 max-w-[70ch] text-sm leading-relaxed text-muted-foreground">
                      {ep.synopsis}
                    </p>
                  ) : null}
                </div>
              </Link>
            ))}
          </div>
          <PaginationBar
            offset={offset}
            pageSize={PAGE_SIZE}
            totalCount={totalCount}
            disabled={episodesQuery.isFetching}
            onOffsetChange={setOffset}
          />
        </div>
      )}
    </main>
  );
}
