import { Skeleton } from "@free/ui/components/skeleton";

export function EpisodesSkeleton() {
  return (
    <div className="divide-y divide-border">
      {Array.from({ length: 5 }).map((_, index) => (
        <div key={index} className="flex flex-col gap-4 py-5 sm:flex-row sm:gap-5">
          <Skeleton className="aspect-video w-full shrink-0 rounded-lg sm:w-52" />
          <div className="flex flex-1 flex-col gap-2.5 py-0.5">
            <Skeleton className="h-5 w-60 max-w-full" />
            <Skeleton className="h-4 w-40" />
            <Skeleton className="h-4 w-full max-w-2xl" />
            <Skeleton className="h-4 w-4/5 max-w-xl" />
          </div>
        </div>
      ))}
    </div>
  );
}
