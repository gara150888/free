"use client";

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
import { ArrowLeftIcon, ExternalLinkIcon, FilmIcon } from "lucide-react";
import Link from "next/link";
import * as React from "react";

import { PaginationBar } from "@/components/anime/pagination-bar";
import { getTrailerUrl } from "@/lib/anime-format";
import { useTRPC } from "@/utils/trpc";

import { AnimeDetailsHeader } from "./components/anime-details-header";
import { EpisodeRow } from "./components/episode-row";
import { EpisodesSkeleton } from "./components/episodes-skeleton";

const PAGE_SIZE = 10;

export default function EpisodesView({ animeId }: { animeId: string }) {
  const trpc = useTRPC();
  const [offset, setOffset] = React.useState(0);
  const validId = /^\d+$/.test(animeId);

  const animeQuery = useQuery({
    ...trpc.anime.byId.queryOptions({ id: animeId }),
    enabled: validId,
    staleTime: 60_000,
  });

  const episodesQuery = useQuery({
    ...trpc.anime.episodes.queryOptions({
      id: animeId,
      limit: PAGE_SIZE,
      offset,
    }),
    enabled: validId,
    staleTime: 60_000,
  });

  if (!validId) {
    return (
      <div className="mx-auto flex w-full max-w-4xl flex-1 flex-col px-4 py-12 lg:px-6">
        <Empty>
          <EmptyHeader>
            <EmptyTitle>Invalid anime ID</EmptyTitle>
            <EmptyDescription>
              Go back to search and pick a title to view its episodes.
            </EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <Button
              nativeButton={false}
              variant="outline"
              render={<Link href="/dashboard/search" />}
            >
              Back to search
            </Button>
          </EmptyContent>
        </Empty>
      </div>
    );
  }

  const anime = animeQuery.data;
  const items = episodesQuery.data?.items ?? [];
  const totalCount = episodesQuery.data?.totalCount ?? 0;
  const startIndex = totalCount > 0 ? offset + 1 : 0;
  const endIndex = offset + items.length;

  return (
    <div className="mx-auto flex w-full max-w-4xl flex-1 flex-col gap-6 px-4 py-6 lg:px-6 lg:py-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Button
          nativeButton={false}
          variant="ghost"
          size="sm"
          className="-ml-2"
          render={<Link href="/dashboard/search" />}
        >
          <ArrowLeftIcon data-icon="inline-start" />
          Back to search
        </Button>
        {anime?.youtubeVideoId ? (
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

      {animeQuery.isLoading ? (
        <div className="flex flex-col gap-4">
          <Skeleton className="h-36 w-full rounded-xl sm:h-48" />
          <div className="flex gap-4 sm:gap-6">
            <Skeleton className="aspect-[2/3] w-24 shrink-0 rounded-lg sm:w-32" />
            <div className="flex flex-1 flex-col gap-2.5">
              <Skeleton className="h-7 w-72 max-w-full" />
              <Skeleton className="h-4 w-44" />
              <Skeleton className="h-4 w-full max-w-xl" />
              <Skeleton className="h-4 w-4/5 max-w-lg" />
            </div>
          </div>
        </div>
      ) : anime ? (
        <AnimeDetailsHeader anime={anime} />
      ) : (
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-semibold tracking-tight">Episodes</h1>
          <p className="text-sm text-muted-foreground">
            Episode list loaded from Kitsu.
          </p>
        </div>
      )}

      <Separator />

      {episodesQuery.isLoading ? (
        <EpisodesSkeleton />
      ) : episodesQuery.isError ? (
        <Empty className="py-12">
          <EmptyHeader>
            <EmptyTitle>Could not load episodes</EmptyTitle>
            <EmptyDescription>{episodesQuery.error.message}</EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <Button variant="outline" onClick={() => episodesQuery.refetch()}>
              Retry loading
            </Button>
          </EmptyContent>
        </Empty>
      ) : items.length === 0 ? (
        <Empty className="py-12">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <FilmIcon />
            </EmptyMedia>
            <EmptyTitle>No episodes listed</EmptyTitle>
            <EmptyDescription>
              Kitsu does not have episode records for this title yet.
            </EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <Button
              nativeButton={false}
              variant="outline"
              render={<Link href="/dashboard/search" />}
            >
              Back to search
            </Button>
          </EmptyContent>
        </Empty>
      ) : (
        <div className="flex flex-col">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-3 text-sm tabular-nums text-muted-foreground">
            <span>
              Showing {startIndex} to {endIndex} of {totalCount.toLocaleString()} episodes
            </span>
            {episodesQuery.isFetching ? <span>Updating...</span> : null}
          </div>

          <div className="divide-y divide-border">
            {items.map((episode) => (
              <EpisodeRow key={episode.id} episode={episode} />
            ))}
          </div>

          <PaginationBar
            offset={offset}
            pageSize={PAGE_SIZE}
            totalCount={totalCount}
            disabled={episodesQuery.isFetching}
            onOffsetChange={(nextOffset) => {
              setOffset(nextOffset);
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
          />
        </div>
      )}
    </div>
  );
}
