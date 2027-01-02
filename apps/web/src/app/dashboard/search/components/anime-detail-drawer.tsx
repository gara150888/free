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
import { Separator } from "@free/ui/components/separator";
import { useIsMobile } from "@free/ui/hooks/use-mobile";
import {
  BookmarkCheckIcon,
  DownloadCloudIcon,
  ExternalLinkIcon,
  LoaderIcon,
  Settings2Icon,
} from "lucide-react";
import type { Route } from "next";
import Link from "next/link";

import {
  formatAnimeRating,
  formatAnimeStatus,
  formatAnimeYear,
  getTrailerUrl,
} from "@/lib/anime-format";

type DrawerAnime = AnimeSearchItem & { isSaved?: boolean };

export function AnimeDetailDrawer({
  item,
  isSaving = false,
  onSave,
  onClose,
}: {
  item: DrawerAnime | null;
  isSaving?: boolean;
  onSave?: (kitsuId: string) => void;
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
      <DrawerContent className="data-[vaul-drawer-direction=right]:sm:max-w-lg">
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
              <div className="flex items-center gap-2">
                <DrawerTitle className="text-xl">{item.title}</DrawerTitle>
                {item.isSaved ? (
                  <Badge variant="secondary" className="gap-1 font-normal">
                    <BookmarkCheckIcon className="size-3" />
                    Saved
                  </Badge>
                ) : null}
              </div>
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
                    className="aspect-[2/3] w-24 shrink-0 rounded-lg bg-muted object-cover"
                  />
                ) : null}
                <dl className="grid flex-1 grid-cols-2 content-start gap-x-4 gap-y-2.5 tabular-nums">
                  <div>
                    <dt className="text-muted-foreground">Score</dt>
                    <dd className="font-medium">
                      {formatAnimeRating(item.averageRating) ?? "Unrated"}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-muted-foreground">Status</dt>
                    <dd className="font-medium">
                      {formatAnimeStatus(item.status) ?? "Unknown"}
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
                    <dd className="font-medium">{item.userCount.toLocaleString()}</dd>
                  </div>
                  <div>
                    <dt className="text-muted-foreground">Aired</dt>
                    <dd className="font-medium">
                      {formatAnimeYear(item.startDate) ?? "TBA"}
                      {item.endDate &&
                      formatAnimeYear(item.endDate) !== formatAnimeYear(item.startDate)
                        ? ` to ${formatAnimeYear(item.endDate)}`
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

            <DrawerFooter className="flex-row flex-wrap gap-2">
              {onSave ? (
                <Button
                  type="button"
                  className="flex-1"
                  disabled={isSaving}
                  onClick={() => onSave(item.id)}
                >
                  {isSaving ? (
                    <LoaderIcon data-icon="inline-start" className="animate-spin" />
                  ) : (
                    <DownloadCloudIcon data-icon="inline-start" />
                  )}
                  {isSaving
                    ? "Saving episodes..."
                    : item.isSaved
                      ? "Sync episodes"
                      : "Save anime"}
                </Button>
              ) : null}
              {item.isSaved ? (
                <Button
                  nativeButton={false}
                  variant="outline"
                  render={<Link href={`/dashboard/anime/${encodeURIComponent(item.id)}` as Route} />}
                >
                  <Settings2Icon data-icon="inline-start" />
                  Sources
                </Button>
              ) : null}
              {item.youtubeVideoId ? (
                <Button
                  nativeButton={false}
                  variant="outline"
                  render={
                    <a
                      href={getTrailerUrl(item.youtubeVideoId)}
                      target="_blank"
                      rel="noreferrer"
                    />
                  }
                >
                  Trailer
                  <ExternalLinkIcon data-icon="inline-end" />
                </Button>
              ) : null}
              <DrawerClose render={<Button variant="ghost" />}>Close</DrawerClose>
            </DrawerFooter>
          </>
        ) : null}
      </DrawerContent>
    </Drawer>
  );
}
