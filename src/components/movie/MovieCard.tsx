import { imagePath, Movie } from "@/lib/tmdb";
import { Star } from "lucide-react";
import Link from "next/link";
import { LikeButton } from "./LikeButton";

type MovieCardProps = {
  movie: Movie;
  initialIsLiked: boolean;
  isAuthenticated: boolean;
  hasProfile: boolean;
};

function MovieCard({
  movie,
  initialIsLiked,
  isAuthenticated,
  hasProfile,
}: MovieCardProps) {
  const year = movie.release_date
    ? new Date(movie.release_date).getFullYear()
    : "N/A";

  return (
    <div className="group min-w-0">
      <div className="relative aspect-2/3 overflow-hidden rounded-xl bg-muted">
        <Link href={`/movie/${movie.id}`} className="block size-full">
          {movie.poster_path ? (
            <img
              src={`${imagePath}${movie.poster_path}`}
              alt={movie.title}
              className="size-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
          ) : (
            <div className="flex h-full items-center justify-center text-muted-foreground">
              No poster available
            </div>
          )}

          <div className="absolute inset-0 bg-linear-to-t from-black/80 via-transparent to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />

          <div className="absolute bottom-3 left-3 flex items-center gap-1 text-sm font-medium text-white opacity-0 transition-opacity duration-300 group-hover:opacity-100">
            <Star className="size-4 fill-yellow-400 text-yellow-400" />
            {movie.vote_average.toFixed(1)}
          </div>
        </Link>

        <div className="absolute right-3 top-3 z-10 opacity-0 transition-opacity duration-200 group-hover:opacity-100 focus-within:opacity-100">
          <LikeButton
            tmdbId={movie.id}
            initialIsLiked={initialIsLiked}
            isAuthenticated={isAuthenticated}
            hasProfile={hasProfile}
            onDetailsPage={false}
          />
        </div>
      </div>

      <div className="mt-3">
        <Link href={`/movie/${movie.id}`}>
          <h3 className="truncate font-medium text-foreground transition-colors group-hover:text-primary">
            {movie.title}
          </h3>
        </Link>

        <p className="mt-1 text-sm text-muted-foreground">{year}</p>
      </div>
    </div>
  );
}

export default MovieCard;
