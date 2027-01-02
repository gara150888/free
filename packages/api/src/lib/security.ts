import { TRPCError } from "@trpc/server";
import { z } from "zod";

export const sourceAudioSchema = z.enum(["sub", "dub"]);
export type SourceAudio = z.infer<typeof sourceAudioSchema>;

export function isSafeHttpUrl(raw: string): boolean {
  try {
    const parsed = new URL(raw);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

export function assertSafeHttpUrl(raw: string): string {
  const trimmed = raw.trim();
  if (!isSafeHttpUrl(trimmed)) {
    throw new TRPCError({
      code: "BAD_REQUEST",
      message: "URL must start with http:// or https://",
    });
  }
  return trimmed;
}

const PRIVATE_IPV4_PATTERNS = [
  /^127\./,
  /^10\./,
  /^0\./,
  /^169\.254\./,
  /^192\.168\./,
  /^172\.(1[6-9]|2\d|3[0-1])\./,
];

export function isPublicFetchUrl(raw: string): boolean {
  let parsed: URL;
  try {
    parsed = new URL(raw);
  } catch {
    return false;
  }

  if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
    return false;
  }

  const host = parsed.hostname.toLowerCase();
  if (
    host === "localhost" ||
    host === "0.0.0.0" ||
    host === "::1" ||
    host === "[::1]" ||
    host.endsWith(".local") ||
    host.endsWith(".internal") ||
    host.startsWith("fc") ||
    host.startsWith("fd") ||
    host.startsWith("fe80:")
  ) {
    return false;
  }

  if (PRIVATE_IPV4_PATTERNS.some((pattern) => pattern.test(host))) {
    return false;
  }

  return true;
}

export interface ParsedSourceCandidate {
  episodeNumber: number;
  label: string;
  audio: SourceAudio;
  url: string;
}

const rawSourceItemSchema = z.object({
  episodeNumber: z.coerce.number().int().min(1).optional(),
  episode: z.coerce.number().int().min(1).optional(),
  number: z.coerce.number().int().min(1).optional(),
  label: z.string().trim().min(1).max(80).optional(),
  server: z.string().trim().min(1).max(80).optional(),
  audio: z.string().trim().toLowerCase().optional(),
  url: z.string().trim().min(1),
});

export function parseImportedSources(payload: unknown): {
  sources: ParsedSourceCandidate[];
  skipped: number;
} {
  let list: unknown[] = [];
  if (Array.isArray(payload)) {
    list = payload;
  } else if (payload && typeof payload === "object") {
    const record = payload as Record<string, unknown>;
    if (Array.isArray(record.sources)) list = record.sources;
    else if (Array.isArray(record.data)) list = record.data;
    else if (Array.isArray(record.items)) list = record.items;
    else if (Array.isArray(record.episodes)) list = record.episodes;
  }

  const sources: ParsedSourceCandidate[] = [];
  let skipped = 0;

  for (const entry of list) {
    const parsed = rawSourceItemSchema.safeParse(entry);
    if (!parsed.success) {
      skipped++;
      continue;
    }

    const row = parsed.data;
    const episodeNumber = row.episodeNumber ?? row.episode ?? row.number;
    if (!episodeNumber || !isSafeHttpUrl(row.url)) {
      skipped++;
      continue;
    }

    const audio: SourceAudio = row.audio === "dub" ? "dub" : "sub";
    const label = row.label ?? row.server ?? `Server ${sources.filter((s) => s.episodeNumber === episodeNumber).length + 1}`;

    sources.push({
      episodeNumber,
      label,
      audio,
      url: row.url,
    });
  }

  return { sources, skipped };
}
