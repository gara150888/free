"use client";

import type { AnimeSearchItem, AnimeSubtype } from "@free/api/routers/anime";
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
import { Input } from "@free/ui/components/input";
import { useQuery } from "@tanstack/react-query";
import { FilmIcon, SearchIcon, XIcon } from "lucide-react";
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

import { SearchSkeleton } from "../dashboard/search/components/search-skeleton";

const PAGE_SIZE = 12;

function SavedAnimeRow({ item }: { item: AnimeSearchItem }) {
  const year = formatAnimeYear(item.startDate);
  const status = formatAnimeStatus(item.status);
  const rating = formatAnimeRating(item.averageRating);

  return (
    <Link
      href={`/anime/${encodeURIComponent(item.id)}` as Route}
      className="group flex w-full gap-4 py-5 transition-colors hover:bg-muted/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:gap-5 sm:px-2"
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
          {item.episodeCount ? <span>{item.episodeCount} episodes</span> : null}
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
          </div>
        ) : null}
      </div>
    </Link>
  );
}

export default function SavedSearch() {
  const trpc = useTRPC();
  const [inputValue, setInputValue] = React.useState("");
  const [submittedQuery, setSubmittedQuery] = React.useState("");
  const [subtype, setSubtype] = React.useState<AnimeSubtype>("TV");
  const [offset, setOffset] = React.useState(0);

  const searchQuery = useQuery({
    ...trpc.catalog.search.queryOptions({
      query: submittedQuery,
      subtype,
      limit: PAGE_SIZE,
      offset,
    }),
    staleTime: 30_000,
  });

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setOffset(0);
    setSubmittedQuery(inputValue.trim());
  }

  function handleClear() {
    setInputValue("");
    setSubmittedQuery("");
    setOffset(0);
  }

  const items = searchQuery.data?.items ?? [];
  const totalCount = searchQuery.data?.totalCount ?? 0;

  return (
    <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col gap-6 px-4 py-6 lg:px-6 lg:py-8">
      <div className="flex flex-col gap-1.5">
        <h1 className="text-2xl font-semibold tracking-tight">Search anime</h1>
        <p className="text-sm text-muted-foreground">
          Browse and filter saved titles by name, category, or type.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="flex items-center gap-2">
        <div className="relative flex-1">
          <SearchIcon className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="search"
            value={inputValue}
            onChange={(event) => setInputValue(event.target.value)}
            placeholder="Search saved anime"
            aria-label="Search saved anime"
            className="h-10 pl-9 pr-9"
          />
          {inputValue ? (
            <button
              type="button"
              onClick={handleClear}
              aria-label="Clear search"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1 text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <XIcon className="size-4" />
            </button>
          ) : null}
        </div>
        <Button type="submit" className="h-10 px-4">
          Search
        </Button>
      </form>

      <SubtypeFilter
        value={subtype}
        onChange={(next) => {
          setSubtype(next);
          setOffset(0);
        }}
      />

      {searchQuery.isLoading ? (
        <SearchSkeleton />
      ) : searchQuery.isError ? (
        <Empty className="py-16">
          <EmptyHeader>
            <EmptyTitle>Search failed</EmptyTitle>
            <EmptyDescription>{searchQuery.error.message}</EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <Button variant="outline" onClick={() => searchQuery.refetch()}>
              Retry
            </Button>
          </EmptyContent>
        </Empty>
      ) : items.length === 0 ? (
        <Empty className="py-16">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <SearchIcon />
            </EmptyMedia>
            <EmptyTitle>No saved titles match</EmptyTitle>
            <EmptyDescription>
              {subtype !== "all"
                ? `Nothing found in ${subtype}. Try switching to All types or clearing the search.`
                : "Try a shorter keyword or wait for an admin to add more titles."}
            </EmptyDescription>
          </EmptyHeader>
          <EmptyContent className="flex-row gap-2">
            {subtype !== "all" ? (
              <Button
                variant="outline"
                onClick={() => {
                  setSubtype("all");
                  setOffset(0);
                }}
              >
                Show all types
              </Button>
            ) : null}
            {submittedQuery ? (
              <Button variant="outline" onClick={handleClear}>
                Clear search
              </Button>
            ) : null}
          </EmptyContent>
        </Empty>
      ) : (
        <div className="flex flex-col">
          <div className="border-b border-border pb-3 text-sm tabular-nums text-muted-foreground">
            {totalCount.toLocaleString()} saved {totalCount === 1 ? "title" : "titles"}
            {submittedQuery ? ` matching "${submittedQuery}"` : ""}
          </div>
          <div className="divide-y divide-border">
            {items.map((item) => (
              <SavedAnimeRow key={item.id} item={item} />
            ))}
          </div>
          <PaginationBar
            offset={offset}
            pageSize={PAGE_SIZE}
            totalCount={totalCount}
            disabled={searchQuery.isFetching}
            onOffsetChange={setOffset}
          />
        </div>
      )}
    </main>
  );
}
