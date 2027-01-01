"use client";

import type { AnimeSearchItem } from "@free/api/routers/anime";
import { Badge } from "@free/ui/components/badge";
import { Button } from "@free/ui/components/button";
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
} from "@free/ui/components/drawer";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@free/ui/components/empty";
import { Input } from "@free/ui/components/input";
import { Separator } from "@free/ui/components/separator";
import { Skeleton } from "@free/ui/components/skeleton";
import { useIsMobile } from "@free/ui/hooks/use-mobile";
import { useQuery } from "@tanstack/react-query";
import {
  ChevronLeftIcon,
  ChevronRightIcon,
  ExternalLinkIcon,
  FilmIcon,
  SearchIcon,
  XIcon,
} from "lucide-react";
import * as React from "react";

import { useTRPC } from "@/utils/trpc";

const PAGE_SIZE = 10;
const SUGGESTIONS = ["Black Clover", "Frieren", "Attack on Titan", "Death Note"];

function formatStatus(status: string | null) {
  if (!status) return null;
  const normalized = status.toLowerCase();
  if (normalized === "finished") return "Finished";
  if (normalized === "current") return "Airing";
  if (normalized === "upcoming") return "Upcoming";
  if (normalized === "unreleased") return "Unreleased";
  if (normalized === "tba") return "TBA";
  return status.charAt(0).toUpperCase() + status.slice(1);
}

function formatYear(date: string | null) {
  if (!date) return null;
  const year = date.slice(0, 4);
  return /^\d{4}$/.test(year) ? year : null;
}

function formatRating(rating: number | null) {
  if (rating === null) return null;
  return `${rating.toFixed(1)}%`;
}

function SearchResultSkeleton() {
  return (
    <div className="divide-y divide-border">
      {Array.from({ length: 4 }).map((_, index) => (
        <div key={index} className="flex gap-5 py-5">
          <Skeleton className="h-37.5 w-25 shrink-0 rounded-lg" />
          <div className="flex flex-1 flex-col gap-3 py-1">
            <Skeleton className="h-5 w-56" />
            <Skeleton className="h-4 w-72 max-w-full" />
            <Skeleton className="h-4 w-full max-w-2xl" />
            <Skeleton className="h-4 w-4/5 max-w-xl" />
            <div className="mt-1 flex gap-2">
              <Skeleton className="h-5 w-16 rounded-2xl" />
              <Skeleton className="h-5 w-20 rounded-2xl" />
              <Skeleton className="h-5 w-14 rounded-2xl" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

function AnimeRow({
  item,
  onSelect,
}: {
  item: AnimeSearchItem;
  onSelect: (item: AnimeSearchItem) => void;
}) {
  const year = formatYear(item.startDate);
  const status = formatStatus(item.status);
  const rating = formatRating(item.averageRating);

  return (
    <button
      type="button"
      onClick={() => onSelect(item)}
      className="group flex w-full gap-4 py-5 text-left transition-colors hover:bg-muted/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:gap-5 sm:px-2"
    >
      <div className="relative aspect-2/3 w-20 shrink-0 overflow-hidden rounded-lg bg-muted sm:w-24">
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

function AnimeDetailDrawer({
  item,
  onClose,
}: {
  item: AnimeSearchItem | null;
  onClose: () => void;
}) {
  const isMobile = useIsMobile();

  return (
    <Drawer
      open={Boolean(item)}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
      swipeDirection={isMobile ? "down" : "right"}
    >
      <DrawerContent className="data-[vaul-drawer-direction=right]:sm:max-w-2lg">
        {item ? (
          <>
            {item.coverUrl ? (
              <div className="h-36 w-full shrink-0 overflow-hidden bg-muted">
                <img
                  src={item.coverUrl}
                  alt={`${item.title} cover`}
                  className="size-full object-cover"
                />
              </div>
            ) : null}

            <DrawerHeader className="gap-1.5 text-left">
              <DrawerTitle className="text-xl">{item.title}</DrawerTitle>
              {item.japaneseTitle ? (
                <DrawerDescription>{item.japaneseTitle}</DrawerDescription>
              ) : null}
            </DrawerHeader>

            <div className="flex flex-1 flex-col gap-5 overflow-y-auto px-4 pb-4 text-sm">
              <div className="flex gap-4">
                {item.posterLargeUrl || item.posterUrl ? (
                  <img
                    src={item.posterLargeUrl ?? item.posterUrl ?? ""}
                    alt={item.title}
                    className="aspect-2/3 w-24 shrink-0 rounded-lg bg-muted object-cover"
                  />
                ) : null}
                <dl className="grid flex-1 grid-cols-2 content-start gap-x-4 gap-y-2.5 tabular-nums">
                  <div>
                    <dt className="text-muted-foreground">Score</dt>
                    <dd className="font-medium">
                      {formatRating(item.averageRating) ?? "Unrated"}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-muted-foreground">Status</dt>
                    <dd className="font-medium">
                      {formatStatus(item.status) ?? "Unknown"}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-muted-foreground">Episodes</dt>
                    <dd className="font-medium">
                      {item.episodeCount ?? "TBA"}
                      {item.episodeLength ? ` (${item.episodeLength}m)` : ""}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-muted-foreground">Popularity</dt>
                    <dd className="font-medium">
                      {item.popularityRank ? `#${item.popularityRank}` : "Unranked"}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-muted-foreground">Users</dt>
                    <dd className="font-medium">
                      {item.userCount.toLocaleString()}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-muted-foreground">Aired</dt>
                    <dd className="font-medium">
                      {formatYear(item.startDate) ?? "TBA"}
                      {item.endDate && formatYear(item.endDate) !== formatYear(item.startDate)
                        ? ` to ${formatYear(item.endDate)}`
                        : ""}
                    </dd>
                  </div>
                </dl>
              </div>

              {item.categories.length > 0 ? (
                <div className="flex flex-wrap gap-1.5">
                  {item.categories.map((category) => (
                    <Badge key={category} variant="secondary" className="font-normal">
                      {category}
                    </Badge>
                  ))}
                </div>
              ) : null}

              <Separator />

              {item.synopsis ? (
                <p className="max-w-[65ch] whitespace-pre-line leading-relaxed text-muted-foreground">
                  {item.synopsis}
                </p>
              ) : (
                <p className="text-muted-foreground">No synopsis available.</p>
              )}

              {item.ageRatingGuide ? (
                <p className="text-xs text-muted-foreground">
                  Rating guide: {item.ageRatingGuide}
                </p>
              ) : null}
            </div>

            <DrawerFooter className="flex-row gap-2">
              {item.youtubeVideoId ? (
                <Button
                  nativeButton={false}
                  className="flex-1"
                  render={
                    <a
                      href={`https://www.youtube.com/watch?v=${encodeURIComponent(item.youtubeVideoId)}`}
                      target="_blank"
                      rel="noreferrer"
                    />
                  }
                >
                  Watch trailer
                  <ExternalLinkIcon data-icon="inline-end" />
                </Button>
              ) : null}
              <Button
                nativeButton={false}
                variant="outline"
                className={item.youtubeVideoId ? "" : "flex-1"}
                render={
                  <a
                    href={`https://kitsu.app/anime/${encodeURIComponent(item.slug)}`}
                    target="_blank"
                    rel="noreferrer"
                  />
                }
              >
                Open on Kitsu
                <ExternalLinkIcon data-icon="inline-end" />
              </Button>
              <DrawerClose render={<Button variant="ghost" />}>Close</DrawerClose>
            </DrawerFooter>
          </>
        ) : null}
      </DrawerContent>
    </Drawer>
  );
}

export default function AnimeSearch() {
  const trpc = useTRPC();
  const [inputValue, setInputValue] = React.useState("");
  const [submittedQuery, setSubmittedQuery] = React.useState("");
  const [offset, setOffset] = React.useState(0);
  const [selected, setSelected] = React.useState<AnimeSearchItem | null>(null);

  const searchQuery = useQuery({
    ...trpc.anime.search.queryOptions({
      query: submittedQuery,
      limit: PAGE_SIZE,
      offset,
    }),
    enabled: submittedQuery.length > 0,
    staleTime: 60_000,
  });

  function runSearch(raw: string) {
    const trimmed = raw.trim();
    if (!trimmed) return;
    setInputValue(trimmed);
    setOffset(0);
    setSubmittedQuery(trimmed);
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    runSearch(inputValue);
  }

  function handleClear() {
    setInputValue("");
    setSubmittedQuery("");
    setOffset(0);
  }

  const totalCount = searchQuery.data?.totalCount ?? 0;
  const items = searchQuery.data?.items ?? [];
  const startIndex = totalCount > 0 ? offset + 1 : 0;
  const endIndex = offset + items.length;
  const hasPrev = offset > 0;
  const hasNext = offset + PAGE_SIZE < totalCount;

  return (
    <div className="mx-auto flex w-full max-w-4xl flex-1 flex-col gap-6 px-4 py-6 lg:px-6 lg:py-8">
      <div className="flex flex-col gap-2">
        <h1 className="text-2xl font-semibold tracking-tight">Anime search</h1>
        <p className="max-w-[65ch] text-sm text-muted-foreground">
          Look up titles from Kitsu with ratings, episode counts, and categories.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="flex items-center gap-2">
        <div className="relative flex-1">
          <SearchIcon className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="search"
            value={inputValue}
            onChange={(event) => setInputValue(event.target.value)}
            placeholder="Search by anime title"
            aria-label="Search by anime title"

            className="h-10 pl-9"
          />
          {/* {inputValue ? (
            <button
              type="button"
              onClick={handleClear}
              aria-label="Clear search"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1 text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <XIcon className="size-4" />
            </button>
          ) : null} */}
        </div>
        <Button type="submit" className="h-10 px-4" disabled={!inputValue.trim()}>
          Search
        </Button>
      </form>

      {!submittedQuery ? (
        <Empty className="py-16">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <SearchIcon />
            </EmptyMedia>
            <EmptyTitle>Start with a title</EmptyTitle>
            <EmptyDescription>
              Type an anime name above or pick one of these examples to see results.
            </EmptyDescription>
          </EmptyHeader>
          <EmptyContent className="flex-row flex-wrap justify-center gap-2">
            {SUGGESTIONS.map((suggestion) => (
              <Button
                key={suggestion}
                variant="outline"
                size="sm"
                onClick={() => runSearch(suggestion)}
              >
                {suggestion}
              </Button>
            ))}
          </EmptyContent>
        </Empty>
      ) : searchQuery.isLoading ? (
        <SearchResultSkeleton />
      ) : searchQuery.isError ? (
        <Empty className="py-16">
          <EmptyHeader>
            <EmptyTitle>Search request failed</EmptyTitle>
            <EmptyDescription>{searchQuery.error.message}</EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <Button variant="outline" onClick={() => searchQuery.refetch()}>
              Retry search
            </Button>
          </EmptyContent>
        </Empty>
      ) : items.length === 0 ? (
        <Empty className="py-16">
          <EmptyHeader>
            <EmptyTitle>No matching titles</EmptyTitle>
            <EmptyDescription>
              Nothing came back for &ldquo;{submittedQuery}&rdquo;. Try a shorter title or alternate spelling.
            </EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <Button variant="outline" onClick={handleClear}>
              Clear search
            </Button>
          </EmptyContent>
        </Empty>
      ) : (
        <div className="flex flex-col">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-3 text-sm tabular-nums text-muted-foreground">
            <span>
              Showing {startIndex} to {endIndex} of {totalCount.toLocaleString()} results for{" "}
              <span className="font-medium text-foreground">{submittedQuery}</span>
            </span>
            {searchQuery.isFetching ? <span>Updating...</span> : null}
          </div>

          <div className="divide-y divide-border">
            {items.map((item) => (
              <AnimeRow key={item.id} item={item} onSelect={setSelected} />
            ))}
          </div>

          {totalCount > PAGE_SIZE ? (
            <div className="flex items-center justify-between border-t border-border pt-4">
              <span className="text-sm tabular-nums text-muted-foreground">
                Page {Math.floor(offset / PAGE_SIZE) + 1} of{" "}
                {Math.ceil(totalCount / PAGE_SIZE)}
              </span>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={!hasPrev || searchQuery.isFetching}
                  onClick={() => setOffset((prev) => Math.max(0, prev - PAGE_SIZE))}
                >
                  <ChevronLeftIcon data-icon="inline-start" />
                  Previous
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={!hasNext || searchQuery.isFetching}
                  onClick={() => setOffset((prev) => prev + PAGE_SIZE)}
                >
                  Next
                  <ChevronRightIcon data-icon="inline-end" />
                </Button>
              </div>
            </div>
          ) : null}
        </div>
      )}

      <AnimeDetailDrawer item={selected} onClose={() => setSelected(null)} />
    </div>
  );
}
