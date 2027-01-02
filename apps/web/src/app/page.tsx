"use client";

import type { AnimeSearchItem, AnimeSubtype } from "@free/api/routers/anime";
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
import { useQuery } from "@tanstack/react-query";
import { FilmIcon, PlayIcon, SearchIcon } from "lucide-react";
import type { Route } from "next";
import Link from "next/link";
import * as React from "react";

import { PaginationBar } from "@/components/anime/pagination-bar";
import { SubtypeFilter } from "@/components/anime/subtype-filter";
import {
  formatAnimeRating,
  formatAnimeStatus,
  formatAnimeYear,
} from "@/lib/anime-format";
import { useTRPC } from "@/utils/trpc";

const PAGE_SIZE = 18;

function CatalogCard({ item }: { item: AnimeSearchItem }) {
  const year = formatAnimeYear(item.startDate);
  const rating = formatAnimeRating(item.averageRating);

  return (
    <Link
      href={`/anime/${encodeURIComponent(item.id)}` as Route}
      className="group flex flex-col gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      <div className="relative aspect-[2/3] w-full overflow-hidden rounded-lg bg-muted">
        {item.posterUrl ? (
          <img
            src={item.posterUrl}
            alt={item.title}
            loading="lazy"
            className="size-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="flex size-full items-center justify-center text-muted-foreground">
            <FilmIcon className="size-7" />
          </div>
        )}
      </div>
      <div className="flex flex-col gap-0.5">
        <h3 className="line-clamp-1 text-sm font-medium text-foreground group-hover:text-primary">
          {item.title}
        </h3>
        <div className="flex flex-wrap items-center gap-x-2.5 text-xs tabular-nums text-muted-foreground">
          {item.subtype ? <span>{item.subtype}</span> : null}
          {year ? <span>{year}</span> : null}
          {rating ? <span>{rating}</span> : null}
        </div>
      </div>
    </Link>
  );
}

export default function Home() {
  const trpc = useTRPC();
  const [subtype, setSubtype] = React.useState<AnimeSubtype>("all");
  const [offset, setOffset] = React.useState(0);

  const catalogQuery = useQuery({
    ...trpc.catalog.list.queryOptions({
      subtype,
      limit: PAGE_SIZE,
      offset,
    }),
    staleTime: 30_000,
  });

  const items = catalogQuery.data?.items ?? [];
  const totalCount = catalogQuery.data?.totalCount ?? 0;
  const featured = offset === 0 && subtype === "all" ? items[0] : null;

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-8 px-4 py-6 lg:px-6 lg:py-8">
      {featured ? (
        <section className="relative overflow-hidden rounded-2xl bg-muted">
          {featured.coverUrl ? (
            <img
              src={featured.coverUrl}
              alt={featured.title}
              className="absolute inset-0 size-full object-cover"
            />
          ) : null}
          <div className="relative flex min-h-64 flex-col justify-end gap-3 bg-linear-to-t from-background via-background/75 to-background/20 p-6 sm:min-h-80 sm:p-8">
            <h1 className="max-w-2xl text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
              {featured.title}
            </h1>
            <div className="flex flex-wrap items-center gap-x-4 text-sm tabular-nums text-foreground/80">
              {featured.subtype ? <span>{featured.subtype}</span> : null}
              {formatAnimeStatus(featured.status) ? (
                <span>{formatAnimeStatus(featured.status)}</span>
              ) : null}
              {featured.episodeCount ? <span>{featured.episodeCount} episodes</span> : null}
              {formatAnimeRating(featured.averageRating) ? (
                <span>{formatAnimeRating(featured.averageRating)}</span>
              ) : null}
            </div>
            {featured.synopsis ? (
              <p className="line-clamp-2 max-w-[62ch] text-sm leading-relaxed text-foreground/80">
                {featured.synopsis}
              </p>
            ) : null}
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <Button
                nativeButton={false}
                render={<Link href={`/watch/${encodeURIComponent(featured.id)}/1` as Route} />}
              >
                <PlayIcon data-icon="inline-start" />
                Watch now
              </Button>
              <Button
                nativeButton={false}
                variant="outline"
                render={<Link href={`/anime/${encodeURIComponent(featured.id)}` as Route} />}
              >
                Episodes and details
              </Button>
            </div>
          </div>
        </section>
      ) : (
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">
            Browse anime
          </h1>
          <p className="text-sm text-muted-foreground">
            Saved series ready to explore and watch.
          </p>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <SubtypeFilter
          value={subtype}
          allFirst
          onChange={(next) => {
            setSubtype(next);
            setOffset(0);
          }}
        />
        <Button
          nativeButton={false}
          variant="outline"
          size="sm"
          render={<Link href="/search" />}
        >
          <SearchIcon data-icon="inline-start" />
          Search saved titles
        </Button>
      </div>

      {catalogQuery.isLoading ? (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
          {Array.from({ length: 12 }).map((_, index) => (
            <div key={index} className="flex flex-col gap-2">
              <Skeleton className="aspect-[2/3] w-full rounded-lg" />
              <Skeleton className="h-4 w-4/5" />
              <Skeleton className="h-3 w-1/2" />
            </div>
          ))}
        </div>
      ) : catalogQuery.isError ? (
        <Empty className="py-16">
          <EmptyHeader>
            <EmptyTitle>Could not load catalog</EmptyTitle>
            <EmptyDescription>{catalogQuery.error.message}</EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <Button variant="outline" onClick={() => catalogQuery.refetch()}>
              Retry
            </Button>
          </EmptyContent>
        </Empty>
      ) : items.length === 0 ? (
        <Empty className="py-16">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <FilmIcon />
            </EmptyMedia>
            <EmptyTitle>No saved anime yet</EmptyTitle>
            <EmptyDescription>
              Once an admin imports and saves titles from Kitsu, they will appear here.
            </EmptyDescription>
          </EmptyHeader>
        </Empty>
      ) : (
        <div className="flex flex-col gap-6">
          <div className="grid grid-cols-2 gap-x-4 gap-y-6 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
            {items.map((item) => (
              <CatalogCard key={item.id} item={item} />
            ))}
          </div>
          <PaginationBar
            offset={offset}
            pageSize={PAGE_SIZE}
            totalCount={totalCount}
            disabled={catalogQuery.isFetching}
            onOffsetChange={setOffset}
          />
        </div>
      )}
    </main>
  );
}
