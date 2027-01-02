CREATE TABLE "anime" (
	"id" text PRIMARY KEY,
	"slug" text NOT NULL,
	"title" text NOT NULL,
	"japanese_title" text,
	"synopsis" text,
	"average_rating" real,
	"user_count" integer DEFAULT 0 NOT NULL,
	"favorites_count" integer DEFAULT 0 NOT NULL,
	"popularity_rank" integer,
	"rating_rank" integer,
	"age_rating" text,
	"age_rating_guide" text,
	"subtype" text,
	"status" text,
	"start_date" text,
	"end_date" text,
	"next_release" text,
	"episode_count" integer,
	"episode_length" integer,
	"total_length" integer,
	"youtube_video_id" text,
	"nsfw" boolean DEFAULT false NOT NULL,
	"poster_url" text,
	"poster_large_url" text,
	"cover_url" text,
	"categories" text[] DEFAULT '{}'::text[] NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "episode" (
	"id" text PRIMARY KEY,
	"anime_id" text NOT NULL,
	"number" integer NOT NULL,
	"season_number" integer,
	"title" text NOT NULL,
	"japanese_title" text,
	"synopsis" text,
	"airdate" text,
	"length" integer,
	"thumbnail_url" text,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "episode_source" (
	"id" text PRIMARY KEY,
	"episode_id" text NOT NULL,
	"label" text NOT NULL,
	"audio" text DEFAULT 'sub' NOT NULL,
	"url" text NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "user" ADD COLUMN "role" text DEFAULT 'user' NOT NULL;--> statement-breakpoint
CREATE INDEX "anime_subtype_idx" ON "anime" ("subtype");--> statement-breakpoint
CREATE INDEX "anime_title_idx" ON "anime" ("title");--> statement-breakpoint
CREATE UNIQUE INDEX "episode_anime_number_idx" ON "episode" ("anime_id","number");--> statement-breakpoint
CREATE INDEX "episode_anime_id_idx" ON "episode" ("anime_id");--> statement-breakpoint
CREATE INDEX "episode_source_episode_id_idx" ON "episode_source" ("episode_id");--> statement-breakpoint
ALTER TABLE "episode" ADD CONSTRAINT "episode_anime_id_anime_id_fkey" FOREIGN KEY ("anime_id") REFERENCES "anime"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "episode_source" ADD CONSTRAINT "episode_source_episode_id_episode_id_fkey" FOREIGN KEY ("episode_id") REFERENCES "episode"("id") ON DELETE CASCADE;