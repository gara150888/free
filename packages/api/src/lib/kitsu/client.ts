import { TRPCError } from "@trpc/server";

import { normalizeKitsuEpisodes, normalizeKitsuResponse } from "./normalize";
import type {
  KitsuAnimeResponse,
  KitsuEpisodesResponse,
  KitsuSingleAnimeResponse,
} from "./types";

const KITSU_ANIME_URL = "https://kitsu.io/api/edge/anime";
const KITSU_TIMEOUT_MS = 10_000;

async function fetchKitsuJson<T>(url: URL): Promise<T> {
  let response: Response;
  try {
    response = await fetch(url, {
      headers: { Accept: "application/vnd.api+json" },
      signal: AbortSignal.timeout(KITSU_TIMEOUT_MS),
    });
  } catch (error) {
    throw new TRPCError({
      code: "BAD_GATEWAY",
      message: "Could not reach Kitsu API. Try again in a moment.",
      cause: error,
    });
  }

  if (response.status === 404) {
    throw new TRPCError({
      code: "NOT_FOUND",
      message: "Anime not found on Kitsu.",
    });
  }

  if (!response.ok) {
    throw new TRPCError({
      code: "BAD_GATEWAY",
      message: `Kitsu API returned status ${response.status}`,
    });
  }

  return (await response.json()) as T;
}

  export async function searchKitsuAnime(
    query: string,
    limit: number,
    offset: number,
    subtype?: string,
  ) {
    const url = new URL(KITSU_ANIME_URL);
    url.searchParams.set("filter[text]", query);
    url.searchParams.set("page[limit]", String(limit));
    url.searchParams.set("page[offset]", String(offset));
    url.searchParams.set("include", "categories");
    if (subtype && subtype !== "all") {
      url.searchParams.set("filter[subtype]", subtype);
    }

    const payload = await fetchKitsuJson<KitsuAnimeResponse>(url);
    const { items, totalCount } = normalizeKitsuResponse(payload);
    return { items, totalCount, limit, offset };
  }

  export async function getKitsuAnimeById(id: string) {
    const url = new URL(`${KITSU_ANIME_URL}/${encodeURIComponent(id)}`);
    url.searchParams.set("include", "categories");

    const payload = await fetchKitsuJson<KitsuSingleAnimeResponse>(url);
    if (!payload.data) {
      throw new TRPCError({
        code: "NOT_FOUND",
        message: "Anime not found on Kitsu.",
      });
    }

    const { items } = normalizeKitsuResponse({
      data: [payload.data],
      included: payload.included,
    });
    return items[0] ?? null;
  }

  export async function getKitsuAnimeEpisodes(id: string, limit: number, offset: number) {
    const url = new URL(`${KITSU_ANIME_URL}/${encodeURIComponent(id)}/episodes`);
    url.searchParams.set("page[limit]", String(limit));
    url.searchParams.set("page[offset]", String(offset));

    const payload = await fetchKitsuJson<KitsuEpisodesResponse>(url);
    const { items, totalCount } = normalizeKitsuEpisodes(payload);
    return { items, totalCount, limit, offset };
  }

  export async function fetchAllKitsuEpisodes(id: string, maxEpisodes = 1500) {
    const pageSize = 20;
    const collected = [];
    let offset = 0;
    let totalCount = 0;

    while (offset < maxEpisodes) {
      const page = await getKitsuAnimeEpisodes(id, pageSize, offset);
      totalCount = page.totalCount;
      if (page.items.length === 0) break;
      collected.push(...page.items);
      offset += page.items.length;
      if (offset >= totalCount) break;
    }

    return { items: collected, totalCount };
  }
