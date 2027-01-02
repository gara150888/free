import { and, asc, count, desc, eq, ilike, inArray, or, sql } from "@free/db";
import { anime, episode, episodeSource } from "@free/db/schema/anime";
import { TRPCError } from "@trpc/server";
import { z } from "zod";

import { publicProcedure, router } from "../index";
import { animeSubtypeSchema } from "./anime";

const paginationInput = {
  limit: z.number().int().min(1).max(40).default(12),
  offset: z.number().int().min(0).default(0),
};

export const catalogRouter = router({
  list: publicProcedure
    .input(
      z.object({
        subtype: animeSubtypeSchema.default("all"),
        ...paginationInput,
      }),
    )
    .query(async ({ ctx, input }) => {
      const whereClause =
        input.subtype !== "all" ? eq(anime.subtype, input.subtype) : undefined;

      const [items, totalRows] = await Promise.all([
        ctx.db
          .select()
          .from(anime)
          .where(whereClause)
          .orderBy(desc(anime.updatedAt))
          .limit(input.limit)
          .offset(input.offset),
        ctx.db.select({ value: count() }).from(anime).where(whereClause),
      ]);

      return {
        items,
        totalCount: totalRows[0]?.value ?? 0,
        limit: input.limit,
        offset: input.offset,
      };
    }),

  search: publicProcedure
    .input(
      z.object({
        query: z.string().trim().max(100).default(""),
        subtype: animeSubtypeSchema.default("TV"),
        ...paginationInput,
      }),
    )
    .query(async ({ ctx, input }) => {
      const conditions = [];
      if (input.subtype !== "all") {
        conditions.push(eq(anime.subtype, input.subtype));
      }
      if (input.query.length > 0) {
        const pattern = `%${input.query}%`;
        conditions.push(
          or(
            ilike(anime.title, pattern),
            ilike(anime.japaneseTitle, pattern),
            sql`array_to_string(${anime.categories}, ' ') ILIKE ${pattern}`,
          ),
        );
      }

      const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

      const [items, totalRows] = await Promise.all([
        ctx.db
          .select()
          .from(anime)
          .where(whereClause)
          .orderBy(desc(anime.updatedAt))
          .limit(input.limit)
          .offset(input.offset),
        ctx.db.select({ value: count() }).from(anime).where(whereClause),
      ]);

      return {
        items,
        totalCount: totalRows[0]?.value ?? 0,
        limit: input.limit,
        offset: input.offset,
      };
    }),

  byId: publicProcedure
    .input(z.object({ id: z.string().trim().min(1) }))
    .query(async ({ ctx, input }) => {
      const [record] = await ctx.db
        .select()
        .from(anime)
        .where(eq(anime.id, input.id))
        .limit(1);

      if (!record) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Anime not found.",
        });
      }

      const [firstEpisode] = await ctx.db
        .select({ number: episode.number })
        .from(episode)
        .where(eq(episode.animeId, input.id))
        .orderBy(asc(episode.number))
        .limit(1);

      const [epCountRow] = await ctx.db
        .select({ value: count() })
        .from(episode)
        .where(eq(episode.animeId, input.id));

      return {
        ...record,
        savedEpisodeCount: epCountRow?.value ?? 0,
        firstEpisodeNumber: firstEpisode?.number ?? null,
      };
    }),

  episodes: publicProcedure
    .input(
      z.object({
        animeId: z.string().trim().min(1),
        limit: z.number().int().min(1).max(50).default(20),
        offset: z.number().int().min(0).default(0),
      }),
    )
    .query(async ({ ctx, input }) => {
      const [episodes, totalRows] = await Promise.all([
        ctx.db
          .select()
          .from(episode)
          .where(eq(episode.animeId, input.animeId))
          .orderBy(asc(episode.number))
          .limit(input.limit)
          .offset(input.offset),
        ctx.db
          .select({ value: count() })
          .from(episode)
          .where(eq(episode.animeId, input.animeId)),
      ]);

      const episodeIds = episodes.map((ep) => ep.id);
      const sourceCounts = new Map<string, number>();

      if (episodeIds.length > 0) {
        const rows = await ctx.db
          .select({
            episodeId: episodeSource.episodeId,
            value: count(),
          })
          .from(episodeSource)
          .where(inArray(episodeSource.episodeId, episodeIds))
          .groupBy(episodeSource.episodeId);

        for (const row of rows) {
          sourceCounts.set(row.episodeId, row.value);
        }
      }

      return {
        items: episodes.map((ep) => ({
          ...ep,
          sourceCount: sourceCounts.get(ep.id) ?? 0,
        })),
        totalCount: totalRows[0]?.value ?? 0,
        limit: input.limit,
        offset: input.offset,
      };
    }),

  watch: publicProcedure
    .input(
      z.object({
        animeId: z.string().trim().min(1),
        episodeNumber: z.number().int().min(1),
      }),
    )
    .query(async ({ ctx, input }) => {
      const [animeRecord] = await ctx.db
        .select()
        .from(anime)
        .where(eq(anime.id, input.animeId))
        .limit(1);

      if (!animeRecord) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Anime not found.",
        });
      }

      const allEpisodes = await ctx.db
        .select({
          id: episode.id,
          number: episode.number,
          title: episode.title,
          synopsis: episode.synopsis,
          airdate: episode.airdate,
          length: episode.length,
          thumbnailUrl: episode.thumbnailUrl,
        })
        .from(episode)
        .where(eq(episode.animeId, input.animeId))
        .orderBy(asc(episode.number));

      const currentIndex = allEpisodes.findIndex(
        (ep) => ep.number === input.episodeNumber,
      );
      if (currentIndex === -1) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: "Episode not found.",
        });
      }

      const currentEpisode = allEpisodes[currentIndex]!;
      const sources = await ctx.db
        .select()
        .from(episodeSource)
        .where(eq(episodeSource.episodeId, currentEpisode.id))
        .orderBy(asc(episodeSource.audio), asc(episodeSource.createdAt));

      const episodeIds = allEpisodes.map((ep) => ep.id);
      const sourceCountMap = new Map<string, number>();
      if (episodeIds.length > 0) {
        const counts = await ctx.db
          .select({
            episodeId: episodeSource.episodeId,
            value: count(),
          })
          .from(episodeSource)
          .where(inArray(episodeSource.episodeId, episodeIds))
          .groupBy(episodeSource.episodeId);
        for (const row of counts) {
          sourceCountMap.set(row.episodeId, row.value);
        }
      }

      return {
        anime: animeRecord,
        episode: currentEpisode,
        sources,
        prevEpisodeNumber: allEpisodes[currentIndex - 1]?.number ?? null,
        nextEpisodeNumber: allEpisodes[currentIndex + 1]?.number ?? null,
        episodes: allEpisodes.map((ep) => ({
          id: ep.id,
          number: ep.number,
          title: ep.title,
          sourceCount: sourceCountMap.get(ep.id) ?? 0,
        })),
      };
    }),
});
