import type {
  AnimeEpisodeItem,
  AnimeSearchItem,
  KitsuAnimeResponse,
  KitsuEpisodesResponse,
} from "./types";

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
      favoritesCount: attrs.favoritesCount ?? 0,
      popularityRank: attrs.popularityRank ?? null,
      ratingRank: attrs.ratingRank ?? null,
      ageRating: attrs.ageRating ?? null,
      ageRatingGuide: attrs.ageRatingGuide ?? null,
      subtype: attrs.subtype ?? null,
      status: attrs.status ?? null,
      startDate: attrs.startDate ?? null,
      endDate: attrs.endDate ?? null,
      nextRelease: attrs.nextRelease ?? null,
      episodeCount: attrs.episodeCount ?? null,
      episodeLength: attrs.episodeLength ?? null,
      totalLength: attrs.totalLength ?? null,
      youtubeVideoId: attrs.youtubeVideoId ?? null,
      nsfw: Boolean(attrs.nsfw),
      posterUrl:
        attrs.posterImage?.medium ??
        attrs.posterImage?.small ??
        attrs.posterImage?.large ??
        null,
      posterLargeUrl:
        attrs.posterImage?.large ??
        attrs.posterImage?.original ??
        attrs.posterImage?.medium ??
        null,
      coverUrl:
        attrs.coverImage?.large ??
        attrs.coverImage?.small ??
        attrs.coverImage?.original ??
        null,
      categories,
    };
  });

  return {
    items,
    totalCount: payload.meta?.count ?? items.length,
  };
}

export function normalizeKitsuEpisodes(payload: KitsuEpisodesResponse) {
  const items: AnimeEpisodeItem[] = (payload.data ?? []).map((entry) => {
    const attrs = entry.attributes ?? {};
    const episodeNumber = attrs.number ?? attrs.relativeNumber ?? null;
    const fallbackTitle = episodeNumber !== null ? `Episode ${episodeNumber}` : "Untitled episode";
    const synopsis = attrs.synopsis?.trim() || attrs.description?.trim() || null;

    return {
      id: entry.id,
      number: episodeNumber,
      seasonNumber: attrs.seasonNumber ?? null,
      title: attrs.titles?.en_us || attrs.canonicalTitle || attrs.titles?.en_jp || fallbackTitle,
      japaneseTitle: attrs.titles?.ja_jp ?? null,
      synopsis,
      airdate: attrs.airdate ?? null,
      length: attrs.length ?? null,
      thumbnailUrl: attrs.thumbnail?.original ?? null,
    };
  });

  return {
    items,
    totalCount: payload.meta?.count ?? items.length,
  };
}
