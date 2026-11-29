import { Skeleton } from "@/components/ui/skeleton";

export default function PersonLoading() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <div className="mx-auto max-w-7xl px-6 py-10">
        {/* Back link */}
        <Skeleton className="mb-10 h-5 w-32" />

        {/* Person information */}
        <section className="grid gap-10 md:grid-cols-[280px_1fr]">
          {/* Profile image */}
          <Skeleton className="mx-auto aspect-2/3 w-full max-w-70 rounded-xl" />

          {/* Biography */}
          <div className="py-2">
            <Skeleton className="mb-3 h-4 w-28" />
            <Skeleton className="mb-8 h-12 w-2/3" />

            <Skeleton className="mb-5 h-6 w-36" />

            <div className="space-y-3">
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-5/6" />
              <Skeleton className="h-4 w-4/5" />
              <Skeleton className="h-4 w-2/3" />
            </div>

            {/* Personal information */}
            <div className="mt-10 grid gap-6 sm:grid-cols-2">
              <div>
                <Skeleton className="mb-3 h-4 w-24" />
                <Skeleton className="h-5 w-32" />
              </div>

              <div>
                <Skeleton className="mb-3 h-4 w-28" />
                <Skeleton className="h-5 w-40" />
              </div>
            </div>
          </div>
        </section>
        <section className="mt-20">
          <div className="mb-8 flex items-center justify-between">
            <Skeleton className="h-8 w-28" />
            <Skeleton className="h-4 w-20" />
          </div>

          <div className="grid grid-cols-2 gap-5 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
            {Array.from({ length: 6 }).map((_, index) => (
              <div key={index}>
                <Skeleton className="mb-3 aspect-2/3 w-full rounded-lg" />
                <Skeleton className="mb-2 h-4 w-3/4" />
                <Skeleton className="h-3 w-1/2" />
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
