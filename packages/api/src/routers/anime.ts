import { z } from "zod";

import { protectedProcedure, router } from "../index";
import {
  getKitsuAnimeById,
  getKitsuAnimeEpisodes,
  searchKitsuAnime,
} from "../lib/kitsu/client";

export { normalizeKitsuEpisodes, normalizeKitsuResponse } from "../lib/kitsu/normalize";
export type { AnimeEpisodeItem, AnimeSearchItem } from "../lib/kitsu/types";

export const animeSubtypeSchema = z.enum([
  "all",
  "TV",
  "movie",
  "OVA",
  "ONA",
  "special",
  "music",
]);
export type AnimeSubtype = z.infer<typeof animeSubtypeSchema>;

const animeIdSchema = z.string().trim().regex(/^\d+$/, "Invalid anime ID");

const paginationFields = {
  limit: z.number().int().min(1).max(20).default(10),
  offset: z.number().int().min(0).default(0),
};

const searchInput = z.object({
  query: z.string().trim().min(1, "Enter a title to search").max(100),
  subtype: animeSubtypeSchema.default("TV"),
  ...paginationFields,
});

const byIdInput = z.object({
  id: animeIdSchema,
});

const episodesInput = z.object({
  id: animeIdSchema,
  ...paginationFields,
});

export const animeRouter = router({
  search: protectedProcedure
    .input(searchInput)
    .query(({ input }) =>
      searchKitsuAnime(input.query, input.limit, input.offset, input.subtype),
    ),

  byId: protectedProcedure
    .input(byIdInput)
    .query(({ input }) => getKitsuAnimeById(input.id)),

  episodes: protectedProcedure
    .input(episodesInput)
    .query(({ input }) => getKitsuAnimeEpisodes(input.id, input.limit, input.offset)),
});
