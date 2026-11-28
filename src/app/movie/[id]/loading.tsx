import { Skeleton } from "@/components/ui/skeleton";

export default function MovieLoading() {
  return (
    <div className="min-h-screen">
      <section className="min-h-162.5 bg-card">
        <div className="mx-auto flex min-h-162.5 max-w-7xl flex-col justify-end px-6 pb-16">
          <Skeleton className="mb-5 h-5 w-28" />
          <Skeleton className="mb-4 h-14 w-2/3" />
          <Skeleton className="mb-6 h-5 w-1/3" />

          <Skeleton className="mb-3 h-4 w-40" />
          <Skeleton className="mb-2 h-4 max-w-2xl" />
          <Skeleton className="mb-2 h-4 max-w-xl" />
          <Skeleton className="h-4 max-w-md" />

          <Skeleton className="mt-8 h-12 w-36 rounded-lg" />
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl gap-10 px-6 py-16 md:grid-cols-[250px_1fr]">
        <Skeleton className="mx-auto aspect-2/3 w-full max-w-62.5 rounded-xl" />

        <div>
          <Skeleton className="mb-7 h-8 w-48" />
          <Skeleton className="mb-3 h-4 w-full" />
          <Skeleton className="mb-3 h-4 w-full" />
          <Skeleton className="mb-3 h-4 w-3/4" />
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 pb-16">
        <Skeleton className="mb-7 h-8 w-32" />

        <div className="grid grid-cols-2 gap-5 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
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
  );
}
