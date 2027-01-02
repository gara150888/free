"use client";

import { Badge } from "@free/ui/components/badge";
import { Button } from "@free/ui/components/button";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
} from "@free/ui/components/empty";
import { Input } from "@free/ui/components/input";
import { Label } from "@free/ui/components/label";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@free/ui/components/select";
import { Skeleton } from "@free/ui/components/skeleton";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@free/ui/components/tabs";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  ArrowLeftIcon,
  ExternalLinkIcon,
  LoaderIcon,
  PlusIcon,
  RefreshCwIcon,
  Trash2Icon,
} from "lucide-react";
import type { Route } from "next";
import Link from "next/link";
import * as React from "react";
import { toast } from "sonner";

import { useTRPC } from "@/utils/trpc";

interface PreviewSourceRow {
  episodeNumber: number;
  label: string;
  audio: "sub" | "dub";
  url: string;
  episodeId: string | null;
  matched: boolean;
}

export default function EpisodesView({ animeId }: { animeId: string }) {
  const trpc = useTRPC();
  const queryClient = useQueryClient();

  const dataQuery = useQuery(
    trpc.admin.animeEpisodesWithSources.queryOptions({ animeId }),
  );

  // Manual form state
  const [selectedEpisodeId, setSelectedEpisodeId] = React.useState("");
  const [label, setLabel] = React.useState("Server 1");
  const [audio, setAudio] = React.useState<"sub" | "dub">("sub");
  const [embedUrl, setEmbedUrl] = React.useState("");

  // API import state
  const [apiUrl, setApiUrl] = React.useState("");
  const [previewRows, setPreviewRows] = React.useState<PreviewSourceRow[]>([]);
  const [skippedCount, setSkippedCount] = React.useState(0);

  const episodes = dataQuery.data?.episodes ?? [];

  React.useEffect(() => {
    if (!selectedEpisodeId && episodes.length > 0) {
      setSelectedEpisodeId(episodes[0]!.id);
    }
  }, [episodes, selectedEpisodeId]);

  const invalidateAll = async () => {
    await Promise.all([
      queryClient.invalidateQueries({
        queryKey: trpc.admin.animeEpisodesWithSources.queryKey({ animeId }),
      }),
      queryClient.invalidateQueries({ queryKey: trpc.admin.listAnime.queryKey() }),
      queryClient.invalidateQueries({ queryKey: trpc.admin.stats.queryKey() }),
      queryClient.invalidateQueries({ queryKey: trpc.catalog.episodes.queryKey() }),
      queryClient.invalidateQueries({ queryKey: trpc.catalog.watch.queryKey() }),
    ]);
  };

  const syncMutation = useMutation({
    ...trpc.admin.saveAnime.mutationOptions(),
    onSuccess: async (res) => {
      toast.success(`Synced ${res.savedEpisodes} episodes from Kitsu.`);
      await invalidateAll();
    },
    onError: (err) => toast.error(err.message),
  });

  const addSourceMutation = useMutation({
    ...trpc.admin.addSource.mutationOptions(),
    onSuccess: async () => {
      toast.success("Source added.");
      setEmbedUrl("");
      await invalidateAll();
    },
    onError: (err) => toast.error(err.message),
  });

  const deleteSourceMutation = useMutation({
    ...trpc.admin.deleteSource.mutationOptions(),
    onSuccess: async () => {
      toast.success("Source removed.");
      await invalidateAll();
    },
    onError: (err) => toast.error(err.message),
  });

  const previewMutation = useMutation({
    ...trpc.admin.previewSourcesFromApi.mutationOptions(),
    onSuccess: (res) => {
      setPreviewRows(res.preview);
      setSkippedCount(res.skipped);
      const matched = res.preview.filter((r) => r.matched).length;
      toast.success(`Fetched ${res.preview.length} sources (${matched} matched).`);
    },
    onError: (err) => toast.error(err.message),
  });

  const saveImportedMutation = useMutation({
    ...trpc.admin.saveImportedSources.mutationOptions(),
    onSuccess: async (res) => {
      toast.success(`Saved ${res.savedCount} sources.`);
      setPreviewRows([]);
      setSkippedCount(0);
      setApiUrl("");
      await invalidateAll();
    },
    onError: (err) => toast.error(err.message),
  });

  if (dataQuery.isLoading) {
    return (
      <div className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-6 px-4 py-6 lg:px-6">
        <Skeleton className="h-10 w-64" />
        <Skeleton className="h-48 w-full rounded-xl" />
      </div>
    );
  }

  if (dataQuery.isError || !dataQuery.data) {
    return (
      <div className="mx-auto flex w-full max-w-4xl flex-1 flex-col px-4 py-12 lg:px-6">
        <Empty>
          <EmptyHeader>
            <EmptyTitle>Saved anime not found</EmptyTitle>
            <EmptyDescription>
              Import this title from Kitsu first before managing episode sources.
            </EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <Button nativeButton={false} render={<Link href="/dashboard/search" />}>
              Go to import
            </Button>
          </EmptyContent>
        </Empty>
      </div>
    );
  }

  const { anime } = dataQuery.data;
  const matchedPreview = previewRows.filter((row) => row.matched && row.episodeId);

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-6 px-4 py-6 lg:px-6 lg:py-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Button
          nativeButton={false}
          variant="ghost"
          size="sm"
          className="-ml-2"
          render={<Link href="/dashboard/anime" />}
        >
          <ArrowLeftIcon data-icon="inline-start" />
          Back to saved anime
        </Button>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            disabled={syncMutation.isPending}
            onClick={() => syncMutation.mutate({ kitsuId: anime.id })}
          >
            <RefreshCwIcon data-icon="inline-start" />
            Sync Kitsu episodes
          </Button>
          <Button
            nativeButton={false}
            variant="outline"
            size="sm"
            render={<Link href={`/anime/${encodeURIComponent(anime.id)}` as Route} />}
          >
            Public page
            <ExternalLinkIcon data-icon="inline-end" />
          </Button>
        </div>
      </div>

      <div className="flex items-center gap-4">
        {anime.posterUrl ? (
          <img
            src={anime.posterUrl}
            alt={anime.title}
            className="aspect-[2/3] w-16 shrink-0 rounded-lg bg-muted object-cover"
          />
        ) : null}
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-semibold tracking-tight">{anime.title}</h1>
          <p className="text-sm tabular-nums text-muted-foreground">
            {episodes.length} saved episodes
          </p>
        </div>
      </div>

      <Tabs defaultValue="manual" className="w-full gap-6">
        <TabsList>
          <TabsTrigger value="manual">Manual sources</TabsTrigger>
          <TabsTrigger value="api">Import from API</TabsTrigger>
        </TabsList>

        <TabsContent value="manual" className="flex flex-col gap-6">
          <form
            onSubmit={(event) => {
              event.preventDefault();
              if (!selectedEpisodeId || !embedUrl.trim() || !label.trim()) return;
              addSourceMutation.mutate({
                episodeId: selectedEpisodeId,
                label: label.trim(),
                audio,
                url: embedUrl.trim(),
              });
            }}
            className="grid gap-4 rounded-xl border border-border p-4 sm:grid-cols-2 lg:grid-cols-[180px_140px_110px_1fr_auto] lg:items-end"
          >
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="source-episode">Episode</Label>
              <Select
                value={selectedEpisodeId}
                onValueChange={(value) => {
                  if (value) setSelectedEpisodeId(value);
                }}
              >
                <SelectTrigger id="source-episode" className="w-full">
                  <SelectValue placeholder="Pick episode" />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    {episodes.map((ep) => (
                      <SelectItem key={ep.id} value={ep.id}>
                        Ep {ep.number}
                      </SelectItem>
                    ))}
                  </SelectGroup>
                </SelectContent>
              </Select>
            </div>

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="source-label">Server label</Label>
              <Input
                id="source-label"
                value={label}
                onChange={(e) => setLabel(e.target.value)}
                placeholder="Server 1"
                required
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="source-audio">Audio</Label>
              <Select
                value={audio}
                onValueChange={(value) => {
                  if (value === "sub" || value === "dub") setAudio(value);
                }}
              >
                <SelectTrigger id="source-audio" className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectGroup>
                    <SelectItem value="sub">Sub</SelectItem>
                    <SelectItem value="dub">Dub</SelectItem>
                  </SelectGroup>
                </SelectContent>
              </Select>
            </div>

            <div className="flex flex-col gap-1.5 sm:col-span-2 lg:col-span-1">
              <Label htmlFor="source-url">Iframe embed URL</Label>
              <Input
                id="source-url"
                type="url"
                value={embedUrl}
                onChange={(e) => setEmbedUrl(e.target.value)}
                placeholder="https://player.example.com/embed/..."
                required
              />
            </div>

            <Button type="submit" disabled={addSourceMutation.isPending || !selectedEpisodeId}>
              <PlusIcon data-icon="inline-start" />
              Add source
            </Button>
          </form>

          <div className="divide-y divide-border border-t border-border">
            {episodes.map((ep) => (
              <div
                key={ep.id}
                className="flex flex-col gap-3 py-4 sm:flex-row sm:items-start sm:justify-between"
              >
                <div className="flex min-w-0 flex-1 flex-col gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-medium tabular-nums">Ep {ep.number}</span>
                    <span className="text-sm text-muted-foreground">{ep.title}</span>
                  </div>
                  {ep.sources.length > 0 ? (
                    <div className="flex flex-wrap gap-2">
                      {ep.sources.map((src) => (
                        <div
                          key={src.id}
                          className="flex items-center gap-1.5 rounded-lg border border-border px-2.5 py-1 text-xs"
                        >
                          <Badge variant="secondary" className="font-normal">
                            {src.audio === "dub" ? "Dub" : "Sub"}
                          </Badge>
                          <span className="font-medium">{src.label}</span>
                          <span className="max-w-44 truncate text-muted-foreground">
                            {src.url}
                          </span>
                          <button
                            type="button"
                            aria-label={`Remove ${src.label}`}
                            onClick={() => deleteSourceMutation.mutate({ sourceId: src.id })}
                            className="ml-1 text-muted-foreground hover:text-destructive"
                          >
                            <Trash2Icon className="size-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-xs text-muted-foreground">No sources added</p>
                  )}
                </div>
                <Button
                  nativeButton={false}
                  variant="outline"
                  size="sm"
                  render={
                    <Link
                      href={`/watch/${encodeURIComponent(anime.id)}/${ep.number}` as Route}
                    />
                  }
                >
                  Watch
                  <ExternalLinkIcon data-icon="inline-end" />
                </Button>
              </div>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="api" className="flex flex-col gap-5">
          <div className="flex flex-col gap-2 rounded-xl border border-border p-4">
            <h2 className="text-sm font-medium">Import sources from JSON API URL</h2>
            <p className="text-xs leading-relaxed text-muted-foreground">
              Expects a JSON array (or object with <code>sources</code> / <code>data</code> / <code>items</code> / <code>episodes</code>) containing items like{" "}
              <code>{`{ "episodeNumber": 1, "label": "Server 1", "audio": "sub", "url": "https://..." }`}</code>.
            </p>
            <form
              onSubmit={(event) => {
                event.preventDefault();
                if (!apiUrl.trim()) return;
                previewMutation.mutate({ animeId: anime.id, apiUrl: apiUrl.trim() });
              }}
              className="flex flex-col gap-2 pt-2 sm:flex-row"
            >
              <Input
                type="url"
                value={apiUrl}
                onChange={(e) => setApiUrl(e.target.value)}
                placeholder="https://api.example.com/anime/13209/sources"
                required
                className="flex-1"
              />
              <Button type="submit" disabled={previewMutation.isPending}>
                {previewMutation.isPending ? (
                  <LoaderIcon data-icon="inline-start" className="animate-spin" />
                ) : null}
                Fetch preview
              </Button>
            </form>
          </div>

          {previewRows.length > 0 ? (
            <div className="flex flex-col gap-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-sm tabular-nums text-muted-foreground">
                  {matchedPreview.length} of {previewRows.length} sources match saved episodes
                  {skippedCount > 0 ? ` (${skippedCount} invalid skipped)` : ""}
                </p>
                <Button
                  disabled={matchedPreview.length === 0 || saveImportedMutation.isPending}
                  onClick={() =>
                    saveImportedMutation.mutate({
                      sources: matchedPreview.map((row) => ({
                        episodeId: row.episodeId!,
                        label: row.label,
                        audio: row.audio,
                        url: row.url,
                      })),
                    })
                  }
                >
                  {saveImportedMutation.isPending ? (
                    <LoaderIcon data-icon="inline-start" className="animate-spin" />
                  ) : null}
                  Save {matchedPreview.length} matched sources
                </Button>
              </div>

              <div className="divide-y divide-border rounded-xl border border-border">
                {previewRows.map((row, index) => (
                  <div
                    key={`${row.episodeNumber}-${row.label}-${index}`}
                    className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 text-sm"
                  >
                    <div className="flex min-w-0 items-center gap-2">
                      <span className="font-medium tabular-nums">Ep {row.episodeNumber}</span>
                      <Badge variant="secondary" className="font-normal">
                        {row.audio === "dub" ? "Dub" : "Sub"}
                      </Badge>
                      <span>{row.label}</span>
                      <span className="max-w-64 truncate text-xs text-muted-foreground">
                        {row.url}
                      </span>
                    </div>
                    <Badge variant={row.matched ? "outline" : "destructive"} className="font-normal">
                      {row.matched ? "Matched" : "No episode"}
                    </Badge>
                  </div>
                ))}
              </div>
            </div>
          ) : null}
        </TabsContent>
      </Tabs>
    </div>
  );
}
