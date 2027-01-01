import { TRPCError } from "@trpc/server";
import { z } from "zod";

import { protectedProcedure, router } from "../index";

const KITSU_ANIME_URL = "https://kitsu.io/api/edge/anime";

const kitsuSearchInput = z.object({
  query: z.string().trim().min(1, "Enter a title to search").max(100),
  limit: z.number().int().min(1).max(20).default(10),
  offset: z.number().int().min(0).default(0),
});

interface KitsuCategoryResource {
  id: string;
  type: string;
  attributes?: {
    title?: string | null;
  };
}

interface KitsuImageSet {
  tiny?: string | null;
  small?: string | null;
  medium?: string | null;
  large?: string | null;
  original?: string | null;
}

interface KitsuAnimeResource {
  id: string;
  type: string;
  attributes?: {
    slug?: string | null;
    canonicalTitle?: string | null;
    titles?: {
      en?: string | null;
      en_jp?: string | null;
      ja_jp?: string | null;
    };
    synopsis?: string | null;
    averageRating?: string | null;
    userCount?: number | null;
    popularityRank?: number | null;
    ratingRank?: number | null;
    ageRating?: string | null;
    ageRatingGuide?: string | null;
    subtype?: string | null;
    status?: string | null;
    startDate?: string | null;
    endDate?: string | null;
    episodeCount?: number | null;
    episodeLength?: number | null;
    youtubeVideoId?: string | null;
    nsfw?: boolean | null;
    posterImage?: KitsuImageSet | null;
    coverImage?: KitsuImageSet | null;
  };
  relationships?: {
    categories?: {
      data?: Array<{ id: string; type: string }>;
    };
  };
}

interface KitsuAnimeResponse {
  data?: KitsuAnimeResource[];
  included?: KitsuCategoryResource[];
  meta?: {
    count?: number;
  };
}

export interface AnimeSearchItem {
  id: string;
  slug: string;
  title: string;
  japaneseTitle: string | null;
  synopsis: string | null;
  averageRating: number | null;
  userCount: number;
  popularityRank: number | null;
  ratingRank: number | null;
  ageRating: string | null;
  ageRatingGuide: string | null;
  subtype: string | null;
  status: string | null;
  startDate: string | null;
  endDate: string | null;
  episodeCount: number | null;
  episodeLength: number | null;
  youtubeVideoId: string | null;
  nsfw: boolean;
  posterUrl: string | null;
  posterLargeUrl: string | null;
  coverUrl: string | null;
  categories: string[];
}

export function normalizeKitsuResponse(payload: KitsuAnimeResponse) {
  const categoryMap = new Map<string, string>();
  for (const inc of payload.included ?? []) {
    if (inc.type === "categories" && inc.attributes?.title) {
      categoryMap.set(inc.id, inc.attributes.title);
    }
  }

  const items: AnimeSearchItem[] = (payload.data ?? []).map((entry) => {
    const attrs = entry.attributes ?? {};
    const ratingNum = attrs.averageRating ? Number.parseFloat(attrs.averageRating) : NaN;
    const categories = (entry.relationships?.categories?.data ?? [])
      .map((rel) => categoryMap.get(rel.id))
      .filter((title): title is string => Boolean(title));

    return {
      id: entry.id,
      slug: attrs.slug ?? entry.id,
      title: attrs.titles?.en || attrs.canonicalTitle || attrs.titles?.en_jp || "Untitled",
      japaneseTitle: attrs.titles?.ja_jp ?? null,
      synopsis: attrs.synopsis?.trim() || null,
      averageRating: Number.isFinite(ratingNum) ? ratingNum : null,
      userCount: attrs.userCount ?? 0,
      popularityRank: attrs.popularityRank ?? null,
      ratingRank: attrs.ratingRank ?? null,
      ageRating: attrs.ageRating ?? null,
      ageRatingGuide: attrs.ageRatingGuide ?? null,
      subtype: attrs.subtype ?? null,
      status: attrs.status ?? null,
      startDate: attrs.startDate ?? null,
      endDate: attrs.endDate ?? null,
      episodeCount: attrs.episodeCount ?? null,
      episodeLength: attrs.episodeLength ?? null,
      youtubeVideoId: attrs.youtubeVideoId ?? null,
      nsfw: Boolean(attrs.nsfw),
      posterUrl: attrs.posterImage?.medium ?? attrs.posterImage?.small ?? attrs.posterImage?.large ?? null,
      posterLargeUrl: attrs.posterImage?.large ?? attrs.posterImage?.original ?? attrs.posterImage?.medium ?? null,
      coverUrl: attrs.coverImage?.large ?? attrs.coverImage?.small ?? attrs.coverImage?.original ?? null,
      categories,
    };
  });

  return {
    items,
    totalCount: payload.meta?.count ?? items.length,
  };
}

export const animeRouter = router({
  search: protectedProcedure.input(kitsuSearchInput).query(async ({ input }) => {
    const url = new URL(KITSU_ANIME_URL);
    url.searchParams.set("filter[text]", input.query);
    url.searchParams.set("page[limit]", String(input.limit));
    url.searchParams.set("page[offset]", String(input.offset));
    url.searchParams.set("include", "categories");

    let response: Response;
    try {
      response = await fetch(url, {
        headers: {
          Accept: "application/vnd.api+json",
        },
        signal: AbortSignal.timeout(10_000),
      });
    } catch (error) {
      throw new TRPCError({
        code: "BAD_GATEWAY",
        message: "Could not reach Kitsu API. Try again in a moment.",
        cause: error,
      });
    }

    if (!response.ok) {
      throw new TRPCError({
        code: "BAD_GATEWAY",
        message: `Kitsu API returned status ${response.status}`,
      });
    }

    const payload = (await response.json()) as KitsuAnimeResponse;
    const { items, totalCount } = normalizeKitsuResponse(payload);

    return {
      items,
      totalCount,
      limit: input.limit,
      offset: input.offset,
    };
  }),
});
