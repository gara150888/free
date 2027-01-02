import { asc, count, desc, eq, inArray, sql } from "@free/db";
import { anime, episode, episodeSource } from "@free/db/schema/anime";
import { TRPCError } from "@trpc/server";
import { z } from "zod";

import { adminProcedure, router } from "../index";
import {
  fetchAllKitsuEpisodes,
  getKitsuAnimeById,
  searchKitsuAnime,
} from "../lib/kitsu/client";
import {
  assertSafeHttpUrl,
  isPublicFetchUrl,
  parseImportedSources,
  sourceAudioSchema,
} from "../lib/security";
import { animeSubtypeSchema } from "./anime";

const animeIdSchema = z.string().trim().regex(/^\d+$/, "Invalid anime ID");

export const adminRouter = router({
  stats: adminProcedure.query(async ({ ctx }) => {
    const [animeRow, episodeRow, sourceRow, coveredRow] = await Promise.all([
      ctx.db.select({ value: count() }).from(anime),
      ctx.db.select({ value: count() }).from(episode),
      ctx.db.select({ value: count() }).from(episodeSource),
      ctx.db
        .select({ value: sql<number>`count(distinct ${episodeSource.episodeId})::int` })
        .from(episodeSource),
    ]);

    return {
      animeCount: animeRow[0]?.value ?? 0,
      episodeCount: episodeRow[0]?.value ?? 0,
      sourceCount: sourceRow[0]?.value ?? 0,
      episodesWithSources: coveredRow[0]?.value ?? 0,
    };
  }),

  kitsuSearch: adminProcedure
    .input(
      z.object({
        query: z.string().trim().min(1).max(100),
        subtype: animeSubtypeSchema.default("TV"),
        limit: z.number().int().min(1).max(20).default(10),
        offset: z.number().int().min(0).default(0),
      }),
    )
    .query(async ({ ctx, input }) => {
      const result = await searchKitsuAnime(
        input.query,
        input.limit,
        input.offset,
        input.subtype,
      );

      const ids = result.items.map((item) => item.id);
      const savedSet = new Set<string>();
      if (ids.length > 0) {
        const savedRows = await ctx.db
          .select({ id: anime.id })
          .from(anime)
          .where(inArray(anime.id, ids));
        for (const row of savedRows) {
          savedSet.add(row.id);
        }
      }

      return {
        ...result,
        items: result.items.map((item) => ({
          ...item,
          isSaved: savedSet.has(item.id),
        })),
      };
    }),

  saveAnime: adminProcedure
    .input(z.object({ kitsuId: animeIdSchema }))
    .mutation(async ({ ctx, input }) => {
      const details = await getKitsuAnimeById(input.kitsuId);
      if (!details) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Anime not found on Kitsu.",
        });
      }

      const [savedAnime] = await ctx.db
        .insert(anime)
        .values({
          id: details.id,
          slug: details.slug,
          title: details.title,
          japaneseTitle: details.japaneseTitle,
          synopsis: details.synopsis,
          averageRating: details.averageRating,
          userCount: details.userCount,
          favoritesCount: details.favoritesCount,
          popularityRank: details.popularityRank,
          ratingRank: details.ratingRank,
          ageRating: details.ageRating,
          ageRatingGuide: details.ageRatingGuide,
          subtype: details.subtype,
          status: details.status,
          startDate: details.startDate,
          endDate: details.endDate,
          nextRelease: details.nextRelease,
          episodeCount: details.episodeCount,
          episodeLength: details.episodeLength,
          totalLength: details.totalLength,
          youtubeVideoId: details.youtubeVideoId,
          nsfw: details.nsfw,
          posterUrl: details.posterUrl,
          posterLargeUrl: details.posterLargeUrl,
          coverUrl: details.coverUrl,
          categories: details.categories,
        })
        .onConflictDoUpdate({
          target: anime.id,
          set: {
            slug: details.slug,
            title: details.title,
            japaneseTitle: details.japaneseTitle,
            synopsis: details.synopsis,
            averageRating: details.averageRating,
            userCount: details.userCount,
            favoritesCount: details.favoritesCount,
            popularityRank: details.popularityRank,
            ratingRank: details.ratingRank,
            ageRating: details.ageRating,
            ageRatingGuide: details.ageRatingGuide,
            subtype: details.subtype,
            status: details.status,
            startDate: details.startDate,
            endDate: details.endDate,
            nextRelease: details.nextRelease,
            episodeCount: details.episodeCount,
            episodeLength: details.episodeLength,
            totalLength: details.totalLength,
            youtubeVideoId: details.youtubeVideoId,
            nsfw: details.nsfw,
            posterUrl: details.posterUrl,
            posterLargeUrl: details.posterLargeUrl,
            coverUrl: details.coverUrl,
            categories: details.categories,
          },
        })
        .returning();

      const { items: kitsuEpisodes } = await fetchAllKitsuEpisodes(details.id);
      const validEpisodes = kitsuEpisodes.filter(
        (ep): ep is typeof ep & { number: number } =>
          ep.number !== null && ep.number > 0,
      );

      // Deduplicate by episode number in case Kitsu returns duplicates.
      const byNumber = new Map<number, (typeof validEpisodes)[number]>();
      for (const ep of validEpisodes) {
        if (!byNumber.has(ep.number)) {
          byNumber.set(ep.number, ep);
        }
      }

      const episodeValues = [...byNumber.values()].map((ep) => ({
        id: ep.id,
        animeId: details.id,
        number: ep.number,
        seasonNumber: ep.seasonNumber,
        title: ep.title,
        japaneseTitle: ep.japaneseTitle,
        synopsis: ep.synopsis,
        airdate: ep.airdate,
        length: ep.length,
        thumbnailUrl: ep.thumbnailUrl,
      }));

      // Batch inserts to keep query parameters small for long-running shows.
      const BATCH_SIZE = 50;
      for (let i = 0; i < episodeValues.length; i += BATCH_SIZE) {
        const batch = episodeValues.slice(i, i + BATCH_SIZE);
        await ctx.db
          .insert(episode)
          .values(batch)
          .onConflictDoUpdate({
            target: episode.id,
            set: {
              number: sql`excluded.number`,
              seasonNumber: sql`excluded.season_number`,
              title: sql`excluded.title`,
              japaneseTitle: sql`excluded.japanese_title`,
              synopsis: sql`excluded.synopsis`,
              airdate: sql`excluded.airdate`,
              length: sql`excluded.length`,
              thumbnailUrl: sql`excluded.thumbnail_url`,
            },
          });
      }

      return {
        anime: savedAnime,
        savedEpisodes: episodeValues.length,
      };
    }),

  deleteAnime: adminProcedure
    .input(z.object({ id: z.string().trim().min(1) }))
    .mutation(async ({ ctx, input }) => {
      await ctx.db.delete(anime).where(eq(anime.id, input.id));
      return { deleted: true };
    }),

  listAnime: adminProcedure.query(async ({ ctx }) => {
    const animeRows = await ctx.db
      .select()
      .from(anime)
      .orderBy(desc(anime.updatedAt));

    const episodeCounts = await ctx.db
      .select({
        animeId: episode.animeId,
        value: count(),
      })
      .from(episode)
      .groupBy(episode.animeId);

    const epCountMap = new Map<string, number>();
    for (const row of episodeCounts) {
      epCountMap.set(row.animeId, row.value);
    }

    const sourceCounts = await ctx.db
      .select({
        animeId: episode.animeId,
        value: count(),
      })
      .from(episodeSource)
      .innerJoin(episode, eq(episodeSource.episodeId, episode.id))
      .groupBy(episode.animeId);

    const srcCountMap = new Map<string, number>();
    for (const row of sourceCounts) {
      srcCountMap.set(row.animeId, row.value);
    }

    return animeRows.map((row) => ({
      ...row,
      savedEpisodeCount: epCountMap.get(row.id) ?? 0,
      sourceCount: srcCountMap.get(row.id) ?? 0,
    }));
  }),

  animeEpisodesWithSources: adminProcedure
    .input(z.object({ animeId: z.string().trim().min(1) }))
    .query(async ({ ctx, input }) => {
      const [animeRecord] = await ctx.db
        .select()
        .from(anime)
        .where(eq(anime.id, input.animeId))
        .limit(1);

      if (!animeRecord) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Saved anime not found.",
        });
      }

      const episodes = await ctx.db
        .select()
        .from(episode)
        .where(eq(episode.animeId, input.animeId))
        .orderBy(asc(episode.number));

      const episodeIds = episodes.map((ep) => ep.id);
      const sourcesByEpisode = new Map<string, (typeof episodeSource.$inferSelect)[]>();

      if (episodeIds.length > 0) {
        const sources = await ctx.db
          .select()
          .from(episodeSource)
          .where(inArray(episodeSource.episodeId, episodeIds))
          .orderBy(asc(episodeSource.audio), asc(episodeSource.createdAt));

        for (const source of sources) {
          const list = sourcesByEpisode.get(source.episodeId) ?? [];
          list.push(source);
          sourcesByEpisode.set(source.episodeId, list);
        }
      }

      return {
        anime: animeRecord,
        episodes: episodes.map((ep) => ({
          ...ep,
          sources: sourcesByEpisode.get(ep.id) ?? [],
        })),
      };
    }),

  addSource: adminProcedure
    .input(
      z.object({
        episodeId: z.string().trim().min(1),
        label: z.string().trim().min(1, "Enter a server label").max(80),
        audio: sourceAudioSchema.default("sub"),
        url: z.string().trim().min(1, "Enter an embed URL"),
      }),
    )
    .mutation(async ({ ctx, input }) => {
      const safeUrl = assertSafeHttpUrl(input.url);

      const [existingEpisode] = await ctx.db
        .select({ id: episode.id })
        .from(episode)
        .where(eq(episode.id, input.episodeId))
        .limit(1);

      if (!existingEpisode) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Episode not found.",
        });
      }

      const [created] = await ctx.db
        .insert(episodeSource)
        .values({
          id: crypto.randomUUID(),
          episodeId: input.episodeId,
          label: input.label,
          audio: input.audio,
          url: safeUrl,
        })
        .returning();

      return created;
    }),

  deleteSource: adminProcedure
    .input(z.object({ sourceId: z.string().trim().min(1) }))
    .mutation(async ({ ctx, input }) => {
      await ctx.db
        .delete(episodeSource)
        .where(eq(episodeSource.id, input.sourceId));
      return { deleted: true };
    }),

  previewSourcesFromApi: adminProcedure
    .input(
      z.object({
        animeId: z.string().trim().min(1),
        apiUrl: z.string().trim().min(1, "Enter an API URL"),
      }),
    )
    .mutation(async ({ ctx, input }) => {
      if (!isPublicFetchUrl(input.apiUrl)) {
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: "API URL must be a public http:// or https:// endpoint.",
        });
      }

      let response: Response;
      try {
        response = await fetch(input.apiUrl, {
          headers: { Accept: "application/json" },
          signal: AbortSignal.timeout(10_000),
        });
      } catch (error) {
        throw new TRPCError({
          code: "BAD_GATEWAY",
          message: "Could not reach the provided API URL.",
          cause: error,
        });
      }

      if (!response.ok) {
        throw new TRPCError({
          code: "BAD_GATEWAY",
          message: `API URL returned status ${response.status}`,
        });
      }

      let payload: unknown;
      try {
        payload = await response.json();
      } catch {
        throw new TRPCError({
          code: "BAD_REQUEST",
          message: "The API response is not valid JSON.",
        });
      }

      const { sources, skipped } = parseImportedSources(payload);

      const savedEpisodes = await ctx.db
        .select({ id: episode.id, number: episode.number })
        .from(episode)
        .where(eq(episode.animeId, input.animeId));

      const epByNumber = new Map<number, string>();
      for (const ep of savedEpisodes) {
        epByNumber.set(ep.number, ep.id);
      }

      const preview = sources.map((source) => {
        const episodeId = epByNumber.get(source.episodeNumber) ?? null;
        return {
          ...source,
          episodeId,
          matched: episodeId !== null,
        };
      });

      return { preview, skipped };
    }),

  saveImportedSources: adminProcedure
    .input(
      z.object({
        sources: z
          .array(
            z.object({
              episodeId: z.string().trim().min(1),
              label: z.string().trim().min(1).max(80),
              audio: sourceAudioSchema.default("sub"),
              url: z.string().trim().min(1),
            }),
          )
          .min(1)
          .max(500),
      }),
    )
    .mutation(async ({ ctx, input }) => {
      const values = input.sources.map((source) => ({
        id: crypto.randomUUID(),
        episodeId: source.episodeId,
        label: source.label,
        audio: source.audio,
        url: assertSafeHttpUrl(source.url),
      }));

      await ctx.db.insert(episodeSource).values(values);
      return { savedCount: values.length };
    }),
});
