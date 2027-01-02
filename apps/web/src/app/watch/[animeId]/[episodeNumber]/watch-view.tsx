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
import { Skeleton } from "@free/ui/components/skeleton";
import { cn } from "@free/ui/lib/utils";
import { useQuery } from "@tanstack/react-query";
import {
  ArrowLeftIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  TvIcon,
} from "lucide-react";
import type { Route } from "next";
import Link from "next/link";
import * as React from "react";

import { formatAnimeDate } from "@/lib/anime-format";
import { useTRPC } from "@/utils/trpc";

function isSafeEmbedUrl(raw: string) {
  try {
    const parsed = new URL(raw);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

export default function WatchView({
  animeId,
  episodeNumber,
}: {
  animeId: string;
  episodeNumber: number;
}) {
  const trpc = useTRPC();
  const watchQuery = useQuery({
    ...trpc.catalog.watch.queryOptions({ animeId, episodeNumber }),
    staleTime: 15_000,
  });

  const [selectedSourceId, setSelectedSourceId] = React.useState<string | null>(null);

  const sources = watchQuery.data?.sources ?? [];
  const activeSource =
    sources.find((s) => s.id === selectedSourceId) ?? sources[0] ?? null;

  React.useEffect(() => {
    setSelectedSourceId(null);
  }, [animeId, episodeNumber]);

  if (watchQuery.isLoading) {
    return (
      <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-6 px-4 py-6 lg:px-6">
        <Skeleton className="aspect-video w-full rounded-xl" />
        <Skeleton className="h-24 w-full rounded-lg" />
      </main>
    );
  }

  if (watchQuery.isError || !watchQuery.data) {
    return (
      <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col px-4 py-12 lg:px-6">
        <Empty>
          <EmptyHeader>
            <EmptyTitle>Episode unavailable</EmptyTitle>
            <EmptyDescription>
              {watchQuery.error?.message ?? "This episode could not be found."}
            </EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <Button
              nativeButton={false}
              variant="outline"
              render={<Link href={`/anime/${encodeURIComponent(animeId)}` as Route} />}
            >
              Back to episodes
            </Button>
          </EmptyContent>
        </Empty>
      </main>
    );
  }

  const { anime, episode, prevEpisodeNumber, nextEpisodeNumber, episodes } =
    watchQuery.data;
  const subSources = sources.filter((s) => s.audio === "sub");
  const dubSources = sources.filter((s) => s.audio === "dub");
  const embedValid = activeSource ? isSafeEmbedUrl(activeSource.url) : false;

  return (
    <main className="mx-auto grid w-full max-w-6xl flex-1 gap-6 px-4 py-6 lg:grid-cols-[1fr_280px] lg:px-6">
      <div className="flex min-w-0 flex-col gap-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Button
            nativeButton={false}
            variant="ghost"
            size="sm"
            className="-ml-2"
            render={<Link href={`/anime/${encodeURIComponent(anime.id)}` as Route} />}
          >
            <ArrowLeftIcon data-icon="inline-start" />
            {anime.title}
          </Button>
          <div className="flex items-center gap-2">
            {prevEpisodeNumber !== null ? (
              <Button
                nativeButton={false}
                variant="outline"
                size="sm"
                render={
                  <Link
                    href={`/watch/${encodeURIComponent(anime.id)}/${prevEpisodeNumber}` as Route}
                  />
                }
              >
                <ChevronLeftIcon data-icon="inline-start" />
                Ep {prevEpisodeNumber}
              </Button>
            ) : null}
            {nextEpisodeNumber !== null ? (
              <Button
                nativeButton={false}
                variant="outline"
                size="sm"
                render={
                  <Link
                    href={`/watch/${encodeURIComponent(anime.id)}/${nextEpisodeNumber}` as Route}
                  />
                }
              >
                Ep {nextEpisodeNumber}
                <ChevronRightIcon data-icon="inline-end" />
              </Button>
            ) : null}
          </div>
        </div>

        <div className="overflow-hidden rounded-xl border border-border bg-black">
          {activeSource && embedValid ? (
            <iframe
              key={activeSource.id}
              src={activeSource.url}
              title={`${anime.title} episode ${episode.number} - ${activeSource.label}`}
              className="aspect-video w-full border-0"
              allowFullScreen
              referrerPolicy="no-referrer"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            />
          ) : (
            <div className="flex aspect-video w-full flex-col items-center justify-center gap-2 bg-muted px-6 text-center">
              <EmptyMedia variant="icon">
                <TvIcon />
              </EmptyMedia>
              <p className="text-base font-medium text-foreground">
                No stream source added yet
              </p>
              <p className="max-w-md text-sm text-muted-foreground">
                An admin can attach a Sub or Dub embed link for episode {episode.number} from the admin panel.
              </p>
            </div>
          )}
        </div>

        {sources.length > 0 ? (
          <div className="flex flex-col gap-3 border-b border-border pb-5">
            {subSources.length > 0 ? (
              <div className="flex flex-wrap items-center gap-2">
                <span className="w-10 text-xs font-medium text-muted-foreground">Sub</span>
                {subSources.map((source) => (
                  <Button
                    key={source.id}
                    type="button"
                    size="sm"
                    variant={activeSource?.id === source.id ? "default" : "outline"}
                    aria-pressed={activeSource?.id === source.id}
                    onClick={() => setSelectedSourceId(source.id)}
                  >
                    {source.label}
                  </Button>
                ))}
              </div>
            ) : null}
            {dubSources.length > 0 ? (
              <div className="flex flex-wrap items-center gap-2">
                <span className="w-10 text-xs font-medium text-muted-foreground">Dub</span>
                {dubSources.map((source) => (
                  <Button
                    key={source.id}
                    type="button"
                    size="sm"
                    variant={activeSource?.id === source.id ? "default" : "outline"}
                    aria-pressed={activeSource?.id === source.id}
                    onClick={() => setSelectedSourceId(source.id)}
                  >
                    {source.label}
                  </Button>
                ))}
              </div>
            ) : null}
          </div>
        ) : null}

        <div className="flex flex-col gap-2">
          <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
            <h1 className="text-xl font-semibold tracking-tight sm:text-2xl">
              <span className="mr-2 font-normal tabular-nums text-muted-foreground">
                Episode {episode.number}
              </span>
              {episode.title}
            </h1>
            {activeSource ? (
              <Badge variant="secondary" className="font-normal">
                {activeSource.audio === "dub" ? "Dub" : "Sub"}
              </Badge>
            ) : null}
          </div>
          <div className="flex flex-wrap items-center gap-x-4 text-sm tabular-nums text-muted-foreground">
            {formatAnimeDate(episode.airdate) ? (
              <span>{formatAnimeDate(episode.airdate)}</span>
            ) : null}
            {episode.length ? <span>{episode.length} min</span> : null}
          </div>
          {episode.synopsis ? (
            <p className="max-w-[70ch] text-sm leading-relaxed text-muted-foreground">
              {episode.synopsis}
            </p>
          ) : null}
        </div>
      </div>

      <aside className="flex flex-col gap-3">
        <h2 className="text-sm font-medium text-foreground">
          Episodes ({episodes.length})
        </h2>
        <div className="flex max-h-[600px] flex-col gap-1 overflow-y-auto pr-1">
          {episodes.map((ep) => {
            const isCurrent = ep.number === episode.number;
            return (
              <Link
                key={ep.id}
                href={`/watch/${encodeURIComponent(anime.id)}/${ep.number}` as Route}
                className={cn(
                  "flex items-center justify-between gap-2 rounded-lg px-3 py-2 text-sm transition-colors",
                  isCurrent
                    ? "bg-primary text-primary-foreground font-medium"
                    : "hover:bg-muted text-foreground",
                )}
              >
                <span className="truncate">
                  <span
                    className={cn(
                      "mr-2 tabular-nums",
                      isCurrent ? "text-primary-foreground/80" : "text-muted-foreground",
                    )}
                  >
                    {ep.number}
                  </span>
                  {ep.title}
                </span>
                {ep.sourceCount > 0 ? (
                  <span
                    className={cn(
                      "size-1.5 shrink-0 rounded-full",
                      isCurrent ? "bg-primary-foreground" : "bg-primary",
                    )}
                    title={`${ep.sourceCount} source(s)`}
                  />
                ) : null}
              </Link>
            );
          })}
        </div>
      </aside>
    </main>
  );
}
