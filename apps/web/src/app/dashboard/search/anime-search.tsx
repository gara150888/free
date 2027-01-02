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
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { BookmarkCheckIcon, DownloadCloudIcon, SearchIcon, XIcon } from "lucide-react";
import * as React from "react";
import { toast } from "sonner";

import { PaginationBar } from "@/components/anime/pagination-bar";
import { SubtypeFilter } from "@/components/anime/subtype-filter";
import { useTRPC } from "@/utils/trpc";

import { AnimeDetailDrawer } from "./components/anime-detail-drawer";
import { AnimeRow } from "./components/anime-row";
import { SearchSkeleton } from "./components/search-skeleton";

const PAGE_SIZE = 10;
const SUGGESTIONS = ["Black Clover", "Frieren", "Attack on Titan", "Death Note"];

type SearchResultWithSaved = AnimeSearchItem & { isSaved?: boolean };

export default function AnimeSearch() {
  const trpc = useTRPC();
  const queryClient = useQueryClient();
  const [inputValue, setInputValue] = React.useState("");
  const [submittedQuery, setSubmittedQuery] = React.useState("");
  const [subtype, setSubtype] = React.useState<AnimeSubtype>("TV");
  const [offset, setOffset] = React.useState(0);
  const [selected, setSelected] = React.useState<SearchResultWithSaved | null>(null);

  const searchQuery = useQuery({
    ...trpc.admin.kitsuSearch.queryOptions({
      query: submittedQuery,
      subtype,
      limit: PAGE_SIZE,
      offset,
    }),
    enabled: submittedQuery.length > 0,
    staleTime: 60_000,
  });

  const saveMutation = useMutation({
    ...trpc.admin.saveAnime.mutationOptions(),
    onSuccess: async (result) => {
      toast.success(
        `Saved ${result.anime?.title ?? "anime"} with ${result.savedEpisodes} episodes.`,
      );
      setSelected((prev) => (prev ? { ...prev, isSaved: true } : prev));
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: trpc.admin.kitsuSearch.queryKey() }),
        queryClient.invalidateQueries({ queryKey: trpc.admin.listAnime.queryKey() }),
        queryClient.invalidateQueries({ queryKey: trpc.admin.stats.queryKey() }),
        queryClient.invalidateQueries({ queryKey: trpc.catalog.list.queryKey() }),
        queryClient.invalidateQueries({ queryKey: trpc.catalog.search.queryKey() }),
      ]);
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });

  function runSearch(raw: string) {
    const trimmed = raw.trim();
    if (!trimmed) return;
    setInputValue(trimmed);
    setOffset(0);
    setSubmittedQuery(trimmed);
  }

  function handleSubtypeChange(next: AnimeSubtype) {
    if (next === subtype) return;
    setSubtype(next);
    setOffset(0);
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

  return (
    <div className="mx-auto flex w-full max-w-4xl flex-1 flex-col gap-6 px-4 py-6 lg:px-6 lg:py-8">
      <div className="flex flex-col gap-1.5">
        <h1 className="text-2xl font-semibold tracking-tight">Import from Kitsu</h1>
        <p className="max-w-[65ch] text-sm text-muted-foreground">
          Search Kitsu and save titles with their episodes into your database. Saved titles appear on the public home and search pages.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="flex items-center gap-2">
        <div className="relative flex-1">
          <SearchIcon className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="search"
            value={inputValue}
            onChange={(event) => setInputValue(event.target.value)}
            placeholder="Search Kitsu by anime title"
            aria-label="Search Kitsu by anime title"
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
        <Button type="submit" className="h-10 px-4" disabled={!inputValue.trim()}>
          Search
        </Button>
      </form>

      <SubtypeFilter value={subtype} onChange={handleSubtypeChange} />

      {!submittedQuery ? (
        <Empty className="py-16">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <DownloadCloudIcon />
            </EmptyMedia>
            <EmptyTitle>Start with a title</EmptyTitle>
            <EmptyDescription>
              Search Kitsu above or pick an example to preview and save it to your catalog.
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
        <SearchSkeleton />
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
              Nothing came back for &ldquo;{submittedQuery}&rdquo;
              {subtype !== "all" ? ` in ${subtype}` : ""}.
            </EmptyDescription>
          </EmptyHeader>
          <EmptyContent className="flex-row gap-2">
            {subtype !== "all" ? (
              <Button variant="outline" onClick={() => handleSubtypeChange("all")}>
                Show all types
              </Button>
            ) : null}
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
              <div key={item.id} className="relative">
                <AnimeRow item={item} onSelect={() => setSelected(item)} />
                {item.isSaved ? (
                  <Badge
                    variant="secondary"
                    className="pointer-events-none absolute right-2 top-5 gap-1 font-normal"
                  >
                    <BookmarkCheckIcon className="size-3" />
                    Saved
                  </Badge>
                ) : null}
              </div>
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

      <AnimeDetailDrawer
        item={selected}
        isSaving={saveMutation.isPending}
        onSave={(kitsuId) => saveMutation.mutate({ kitsuId })}
        onClose={() => setSelected(null)}
      />
    </div>
  );
}
