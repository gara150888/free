// Raw Kitsu JSON:API wire types (only the fields we read).

export interface KitsuCategoryResource {
  id: string;
  type: string;
  attributes?: {
    title?: string | null;
  };
}

export interface KitsuImageSet {
  tiny?: string | null;
  small?: string | null;
  medium?: string | null;
  large?: string | null;
  original?: string | null;
}

export interface KitsuAnimeResource {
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
    favoritesCount?: number | null;
    popularityRank?: number | null;
    ratingRank?: number | null;
    ageRating?: string | null;
    ageRatingGuide?: string | null;
    subtype?: string | null;
    status?: string | null;
    startDate?: string | null;
    endDate?: string | null;
    nextRelease?: string | null;
    episodeCount?: number | null;
    episodeLength?: number | null;
    totalLength?: number | null;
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

export interface KitsuAnimeResponse {
  data?: KitsuAnimeResource[];
  included?: KitsuCategoryResource[];
  meta?: {
    count?: number;
  };
}

export interface KitsuSingleAnimeResponse {
  data?: KitsuAnimeResource;
  included?: KitsuCategoryResource[];
}

export interface KitsuEpisodeResource {
  id: string;
  type: string;
  attributes?: {
    canonicalTitle?: string | null;
    titles?: {
      en_us?: string | null;
      en_jp?: string | null;
      ja_jp?: string | null;
    };
    synopsis?: string | null;
    description?: string | null;
    seasonNumber?: number | null;
    number?: number | null;
    relativeNumber?: number | null;
    airdate?: string | null;
    length?: number | null;
    thumbnail?: {
      original?: string | null;
    } | null;
  };
}

export interface KitsuEpisodesResponse {
  data?: KitsuEpisodeResource[];
  meta?: {
    count?: number;
  };
}

// Normalized domain types returned by tRPC procedures.

export interface AnimeSearchItem {
  id: string;
  slug: string;
  title: string;
  japaneseTitle: string | null;
  synopsis: string | null;
  averageRating: number | null;
  userCount: number;
  favoritesCount: number;
  popularityRank: number | null;
  ratingRank: number | null;
  ageRating: string | null;
  ageRatingGuide: string | null;
  subtype: string | null;
  status: string | null;
  startDate: string | null;
  endDate: string | null;
  nextRelease: string | null;
  episodeCount: number | null;
  episodeLength: number | null;
  totalLength: number | null;
  youtubeVideoId: string | null;
  nsfw: boolean;
  posterUrl: string | null;
  posterLargeUrl: string | null;
  coverUrl: string | null;
  categories: string[];
}

export interface AnimeEpisodeItem {
  id: string;
  number: number | null;
  seasonNumber: number | null;
  title: string;
  japaneseTitle: string | null;
  synopsis: string | null;
  airdate: string | null;
  length: number | null;
  thumbnailUrl: string | null;
}
