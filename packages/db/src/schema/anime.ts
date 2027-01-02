import { defineRelationsPart } from "drizzle-orm";
import {
  boolean,
  index,
  integer,
  pgTable,
  real,
  text,
  timestamp,
  uniqueIndex,
} from "drizzle-orm/pg-core";

export const anime = pgTable(
  "anime",
  {
    id: text("id").primaryKey(),
    slug: text("slug").notNull(),
    title: text("title").notNull(),
    japaneseTitle: text("japanese_title"),
    synopsis: text("synopsis"),
    averageRating: real("average_rating"),
    userCount: integer("user_count").default(0).notNull(),
    favoritesCount: integer("favorites_count").default(0).notNull(),
    popularityRank: integer("popularity_rank"),
    ratingRank: integer("rating_rank"),
    ageRating: text("age_rating"),
    ageRatingGuide: text("age_rating_guide"),
    subtype: text("subtype"),
    status: text("status"),
    startDate: text("start_date"),
    endDate: text("end_date"),
    nextRelease: text("next_release"),
    episodeCount: integer("episode_count"),
    episodeLength: integer("episode_length"),
    totalLength: integer("total_length"),
    youtubeVideoId: text("youtube_video_id"),
    nsfw: boolean("nsfw").default(false).notNull(),
    posterUrl: text("poster_url"),
    posterLargeUrl: text("poster_large_url"),
    coverUrl: text("cover_url"),
    categories: text("categories").array().default([]).notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at")
      .defaultNow()
      .$onUpdate(() => new Date())
      .notNull(),
  },
  (table) => [
    index("anime_subtype_idx").on(table.subtype),
    index("anime_title_idx").on(table.title),
  ],
);

export const episode = pgTable(
  "episode",
  {
    id: text("id").primaryKey(),
    animeId: text("anime_id")
      .notNull()
      .references(() => anime.id, { onDelete: "cascade" }),
    number: integer("number").notNull(),
    seasonNumber: integer("season_number"),
    title: text("title").notNull(),
    japaneseTitle: text("japanese_title"),
    synopsis: text("synopsis"),
    airdate: text("airdate"),
    length: integer("length"),
    thumbnailUrl: text("thumbnail_url"),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at")
      .defaultNow()
      .$onUpdate(() => new Date())
      .notNull(),
  },
  (table) => [
    uniqueIndex("episode_anime_number_idx").on(table.animeId, table.number),
    index("episode_anime_id_idx").on(table.animeId),
  ],
);

export const episodeSource = pgTable(
  "episode_source",
  {
    id: text("id").primaryKey(),
    episodeId: text("episode_id")
      .notNull()
      .references(() => episode.id, { onDelete: "cascade" }),
    label: text("label").notNull(),
    audio: text("audio").default("sub").notNull(),
    url: text("url").notNull(),
    createdAt: timestamp("created_at").defaultNow().notNull(),
    updatedAt: timestamp("updated_at")
      .defaultNow()
      .$onUpdate(() => new Date())
      .notNull(),
  },
  (table) => [index("episode_source_episode_id_idx").on(table.episodeId)],
);

export const animeRelations = defineRelationsPart(
  { anime, episode, episodeSource },
  (r) => ({
    anime: {
      episodes: r.many.episode({
        from: r.anime.id,
        to: r.episode.animeId,
      }),
    },
    episode: {
      anime: r.one.anime({
        from: r.episode.animeId,
        to: r.anime.id,
      }),
      sources: r.many.episodeSource({
        from: r.episode.id,
        to: r.episodeSource.episodeId,
      }),
    },
    episodeSource: {
      episode: r.one.episode({
        from: r.episodeSource.episodeId,
        to: r.episode.id,
      }),
    },
  }),
);
