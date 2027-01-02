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
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  DownloadCloudIcon,
  ExternalLinkIcon,
  FilmIcon,
  RefreshCwIcon,
  Settings2Icon,
  Trash2Icon,
} from "lucide-react";
import type { Route } from "next";
import Link from "next/link";
import { toast } from "sonner";

import { formatAnimeStatus, formatAnimeYear } from "@/lib/anime-format";
import { useTRPC } from "@/utils/trpc";

export default function SavedAnimeManager() {
  const trpc = useTRPC();
  const queryClient = useQueryClient();
  const listQuery = useQuery(trpc.admin.listAnime.queryOptions());

  const syncMutation = useMutation({
    ...trpc.admin.saveAnime.mutationOptions(),
    onSuccess: async (result) => {
      toast.success(
        `Synced ${result.anime?.title ?? "anime"} (${result.savedEpisodes} episodes).`,
      );
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: trpc.admin.listAnime.queryKey() }),
        queryClient.invalidateQueries({ queryKey: trpc.admin.stats.queryKey() }),
      ]);
    },
    onError: (err) => toast.error(err.message),
  });

  const deleteMutation = useMutation({
    ...trpc.admin.deleteAnime.mutationOptions(),
    onSuccess: async () => {
      toast.success("Anime deleted.");
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: trpc.admin.listAnime.queryKey() }),
        queryClient.invalidateQueries({ queryKey: trpc.admin.stats.queryKey() }),
        queryClient.invalidateQueries({ queryKey: trpc.catalog.list.queryKey() }),
      ]);
    },
    onError: (err) => toast.error(err.message),
  });

  const items = listQuery.data ?? [];

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-6 px-4 py-6 lg:px-6 lg:py-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-semibold tracking-tight">Saved anime</h1>
          <p className="text-sm text-muted-foreground">
            Manage saved titles, re-sync episodes from Kitsu, and attach video sources.
          </p>
        </div>
        <Button nativeButton={false} render={<Link href="/dashboard/search" />}>
          <DownloadCloudIcon data-icon="inline-start" />
          Import new
        </Button>
      </div>

      {listQuery.isLoading ? (
        <div className="divide-y divide-border">
          {Array.from({ length: 4 }).map((_, index) => (
            <div key={index} className="flex items-center gap-4 py-4">
              <Skeleton className="aspect-[2/3] w-14 rounded-md" />
              <div className="flex flex-1 flex-col gap-2">
                <Skeleton className="h-5 w-48" />
                <Skeleton className="h-4 w-64" />
              </div>
            </div>
          ))}
        </div>
      ) : items.length === 0 ? (
        <Empty className="py-16">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <FilmIcon />
            </EmptyMedia>
            <EmptyTitle>No anime saved yet</EmptyTitle>
            <EmptyDescription>
              Import a title from Kitsu to make it visible on the public site.
            </EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <Button nativeButton={false} render={<Link href="/dashboard/search" />}>
              Import from Kitsu
            </Button>
          </EmptyContent>
        </Empty>
      ) : (
        <div className="divide-y divide-border border-t border-border">
          {items.map((item) => (
            <div
              key={item.id}
              className="flex flex-col gap-4 py-4 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="flex min-w-0 items-center gap-4">
                {item.posterUrl ? (
                  <img
                    src={item.posterUrl}
                    alt={item.title}
                    loading="lazy"
                    className="aspect-[2/3] w-14 shrink-0 rounded-md bg-muted object-cover"
                  />
                ) : (
                  <div className="flex aspect-[2/3] w-14 shrink-0 items-center justify-center rounded-md bg-muted text-muted-foreground">
                    <FilmIcon className="size-5" />
                  </div>
                )}
                <div className="flex min-w-0 flex-col gap-1">
                  <h2 className="truncate text-base font-semibold">{item.title}</h2>
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm tabular-nums text-muted-foreground">
                    {item.subtype ? <span>{item.subtype}</span> : null}
                    {formatAnimeStatus(item.status) ? (
                      <span>{formatAnimeStatus(item.status)}</span>
                    ) : null}
                    {formatAnimeYear(item.startDate) ? (
                      <span>{formatAnimeYear(item.startDate)}</span>
                    ) : null}
                  </div>
                  <div className="flex flex-wrap gap-1.5 pt-0.5">
                    <Badge variant="outline" className="font-normal tabular-nums">
                      {item.savedEpisodeCount} episodes
                    </Badge>
                    <Badge variant="secondary" className="font-normal tabular-nums">
                      {item.sourceCount} sources
                    </Badge>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <Button
                  nativeButton={false}
                  size="sm"
                  render={
                    <Link href={`/dashboard/anime/${encodeURIComponent(item.id)}` as Route} />
                  }
                >
                  <Settings2Icon data-icon="inline-start" />
                  Manage sources
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={syncMutation.isPending}
                  onClick={() => syncMutation.mutate({ kitsuId: item.id })}
                >
                  <RefreshCwIcon data-icon="inline-start" />
                  Sync
                </Button>
                <Button
                  nativeButton={false}
                  variant="outline"
                  size="icon-sm"
                  aria-label="View public page"
                  render={<Link href={`/anime/${encodeURIComponent(item.id)}` as Route} />}
                >
                  <ExternalLinkIcon />
                </Button>
                <Button
                  variant="ghost"
                  size="icon-sm"
                  aria-label="Delete anime"
                  disabled={deleteMutation.isPending}
                  onClick={() => deleteMutation.mutate({ id: item.id })}
                >
                  <Trash2Icon className="text-destructive" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
