import { Skeleton } from "@free/ui/components/skeleton";

export function SearchSkeleton() {
  return (
    <div className="divide-y divide-border">
      {Array.from({ length: 4 }).map((_, index) => (
        <div key={index} className="flex gap-5 py-5">
          <Skeleton className="h-[150px] w-[100px] shrink-0 rounded-lg" />
          <div className="flex flex-1 flex-col gap-3 py-1">
            <Skeleton className="h-5 w-56" />
            <Skeleton className="h-4 w-72 max-w-full" />
            <Skeleton className="h-4 w-full max-w-2xl" />
            <Skeleton className="h-4 w-4/5 max-w-xl" />
            <div className="mt-1 flex gap-2">
              <Skeleton className="h-5 w-16 rounded-2xl" />
              <Skeleton className="h-5 w-20 rounded-2xl" />
              <Skeleton className="h-5 w-14 rounded-2xl" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
