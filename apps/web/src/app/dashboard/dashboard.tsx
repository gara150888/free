"use client";

import { Button } from "@free/ui/components/button";
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@free/ui/components/card";
import { Skeleton } from "@free/ui/components/skeleton";
import { useQuery } from "@tanstack/react-query";
import { DownloadCloudIcon, LibraryIcon } from "lucide-react";
import Link from "next/link";

import { SiteHeader } from "@/components/site-header";
import { useTRPC } from "@/utils/trpc";

export default function Dashboard() {
  const trpc = useTRPC();
  const statsQuery = useQuery(trpc.admin.stats.queryOptions());
  const stats = statsQuery.data;

  const cards = [
    { label: "Saved anime", value: stats?.animeCount ?? 0 },
    { label: "Saved episodes", value: stats?.episodeCount ?? 0 },
    { label: "Video sources", value: stats?.sourceCount ?? 0 },
    { label: "Episodes ready", value: stats?.episodesWithSources ?? 0 },
  ];

  return (
    <>
      <SiteHeader title="Dashboard" />
      <div className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-6 px-4 py-6 lg:px-6 lg:py-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-col gap-1">
            <h2 className="text-2xl font-semibold tracking-tight">
              Admin overview
            </h2>
            <p className="text-sm text-muted-foreground">
              Import titles from Kitsu and manage episode embed sources.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button
              nativeButton={false}
              render={<Link href="/dashboard/search" />}
            >
              <DownloadCloudIcon data-icon="inline-start" />
              Import from Kitsu
            </Button>
            <Button
              nativeButton={false}
              variant="outline"
              render={<Link href="/dashboard/anime" />}
            >
              <LibraryIcon data-icon="inline-start" />
              Saved anime
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {cards.map((card) => (
            <Card key={card.label}>
              <CardHeader>
                <CardDescription>{card.label}</CardDescription>
                {statsQuery.isLoading ? (
                  <Skeleton className="h-8 w-20" />
                ) : (
                  <CardTitle className="text-3xl font-semibold tabular-nums">
                    {card.value.toLocaleString()}
                  </CardTitle>
                )}
              </CardHeader>
            </Card>
          ))}
        </div>
      </div>
    </>
  );
}
