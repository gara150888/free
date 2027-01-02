"use client";

import { Button } from "@free/ui/components/button";
import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react";

export function PaginationBar({
  offset,
  pageSize,
  totalCount,
  disabled,
  onOffsetChange,
}: {
  offset: number;
  pageSize: number;
  totalCount: number;
  disabled?: boolean;
  onOffsetChange: (nextOffset: number) => void;
}) {
  if (totalCount <= pageSize) return null;

  const currentPage = Math.floor(offset / pageSize) + 1;
  const totalPages = Math.ceil(totalCount / pageSize);
  const hasPrev = offset > 0;
  const hasNext = offset + pageSize < totalCount;

  return (
    <div className="flex items-center justify-between border-t border-border pt-4">
      <span className="text-sm tabular-nums text-muted-foreground">
        Page {currentPage} of {totalPages}
      </span>
      <div className="flex items-center gap-2">
        <Button
          variant="outline"
          size="sm"
          disabled={!hasPrev || disabled}
          onClick={() => onOffsetChange(Math.max(0, offset - pageSize))}
        >
          <ChevronLeftIcon data-icon="inline-start" />
          Previous
        </Button>
        <Button
          variant="outline"
          size="sm"
          disabled={!hasNext || disabled}
          onClick={() => onOffsetChange(offset + pageSize)}
        >
          Next
          <ChevronRightIcon data-icon="inline-end" />
        </Button>
      </div>
    </div>
  );
}
