"use client";

import type { AnimeSubtype } from "@free/api/routers/anime";
import { Button } from "@free/ui/components/button";

export const SUBTYPE_FILTERS: Array<{ value: AnimeSubtype; label: string }> = [
  { value: "TV", label: "TV" },
  { value: "movie", label: "Movie" },
  { value: "OVA", label: "OVA" },
  { value: "ONA", label: "ONA" },
  { value: "special", label: "Special" },
  { value: "music", label: "Music" },
  { value: "all", label: "All" },
];

export function SubtypeFilter({
  value,
  onChange,
  allFirst = false,
}: {
  value: AnimeSubtype;
  onChange: (next: AnimeSubtype) => void;
  allFirst?: boolean;
}) {
  const options = allFirst
    ? [SUBTYPE_FILTERS[SUBTYPE_FILTERS.length - 1]!, ...SUBTYPE_FILTERS.slice(0, -1)]
    : SUBTYPE_FILTERS;

  return (
    <div
      role="group"
      aria-label="Filter by type"
      className="flex flex-wrap items-center gap-1.5"
    >
      {options.map((filter) => {
        const isActive = value === filter.value;
        return (
          <Button
            key={filter.value}
            type="button"
            size="sm"
            variant={isActive ? "default" : "outline"}
            aria-pressed={isActive}
            onClick={() => onChange(filter.value)}
          >
            {filter.label}
          </Button>
        );
      })}
    </div>
  );
}
