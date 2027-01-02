const STATUS_LABELS: Record<string, string> = {
  finished: "Finished",
  current: "Airing",
  upcoming: "Upcoming",
  unreleased: "Unreleased",
  tba: "TBA",
};

export function formatAnimeStatus(status: string | null) {
  if (!status) return null;
  const normalized = status.toLowerCase();
  return STATUS_LABELS[normalized] ?? status.charAt(0).toUpperCase() + status.slice(1);
}

export function formatAnimeYear(date: string | null) {
  if (!date) return null;
  const year = date.slice(0, 4);
  return /^\d{4}$/.test(year) ? year : null;
}

export function formatAnimeDate(date: string | null) {
  if (!date) return null;
  const parsed = new Date(date.includes("T") ? date : `${date}T00:00:00Z`);
  if (Number.isNaN(parsed.getTime())) return date;
  return parsed.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  });
}

export function formatAnimeRating(rating: number | null, decimals = 1) {
  if (rating === null) return null;
  return `${rating.toFixed(decimals)}%`;
}

export function formatRuntime(totalMinutes: number | null) {
  if (!totalMinutes || totalMinutes <= 0) return null;
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  if (hours === 0) return `${minutes}m`;
  if (minutes === 0) return `${hours}h`;
  return `${hours}h ${minutes}m`;
}

export function getTrailerUrl(youtubeVideoId: string) {
  return `https://www.youtube.com/watch?v=${encodeURIComponent(youtubeVideoId)}`;
}
