import { Skeleton } from "@/components/ui/skeleton";

export default function ExploreLoading() {
  return (
    <div className="min-h-screen bg-background">
      <div className="mx-auto max-w-7xl px-6 py-12">
        <Skeleton className="mb-3 h-4 w-24" />
        <Skeleton className="mb-3 h-10 w-64" />
        <Skeleton className="mb-10 h-5 w-80" />

        {/* Category tabs */}
        <div className="mb-10 flex gap-2 border-b border-border pb-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <Skeleton key={index} className="h-10 w-24 rounded-lg" />
          ))}
        </div>

        {/* Movie grid */}
        <Skeleton className="mb-7 h-7 w-48" />

        <div className="grid grid-cols-2 gap-x-5 gap-y-8 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
          {Array.from({ length: 18 }).map((_, index) => (
            <div key={index}>
              <Skeleton className="mb-3 aspect-2/3 w-full rounded-lg" />
              <Skeleton className="mb-2 h-4 w-3/4" />
              <Skeleton className="h-3 w-1/2" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
