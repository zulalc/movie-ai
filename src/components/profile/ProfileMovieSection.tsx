import Link from "next/link";
import { Film } from "lucide-react";

export type ProfileMovie = {
  id: string;
  tmdbId: number;
  title: string;
  posterPath: string | null;
};

type MovieSectionProps = {
  title: string;
  movies: ProfileMovie[];
  emptyMessage: string;
};

export function ProfileMovieSection({
  title,
  movies,
  emptyMessage,
}: MovieSectionProps) {
  return (
    <section className="mt-12">
      <div className="mb-5 flex items-center justify-between">
        <h2 className="text-xl font-semibold">{title}</h2>
        <span className="text-sm text-muted-foreground">{movies.length}</span>
      </div>

      {movies.length === 0 ? (
        <div className="flex min-h-32 items-center justify-center rounded-xl border border-dashed text-sm text-muted-foreground">
          {emptyMessage}
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-6">
          {movies.map((movie) => (
            <Link
              key={movie.id}
              href={`/movie/${movie.tmdbId}`}
              className="group"
            >
              <div className="aspect-2/3 overflow-hidden rounded-lg bg-muted">
                {movie.posterPath ? (
                  <img
                    src={`https://image.tmdb.org/t/p/w500${movie.posterPath}`}
                    alt={movie.title}
                    className="size-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                ) : (
                  <div className="flex size-full items-center justify-center">
                    <Film className="size-8 text-muted-foreground" />
                  </div>
                )}
              </div>

              <p className="mt-2 line-clamp-2 text-sm font-medium transition-colors group-hover:text-primary">
                {movie.title}
              </p>
            </Link>
          ))}
        </div>
      )}
    </section>
  );
}
