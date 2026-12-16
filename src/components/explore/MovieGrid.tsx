"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { Loader2, Star } from "lucide-react";

import { Button } from "@/components/ui/button";
import type { Movie } from "@/lib/tmdb";
import { LikeButton } from "../movie/LikeButton";

const imagePath = "https://image.tmdb.org/t/p/w500";

interface MovieGridProps {
  initialMovies: Movie[];
  initialPage: number;
  totalPages: number;
  category: string;
  likedMovieIds: number[];
  isAuthenticated: boolean;
  hasProfile: boolean;
}

export function MovieGrid({
  initialMovies,
  initialPage,
  totalPages,
  category,
  likedMovieIds,
  isAuthenticated,
  hasProfile,
}: MovieGridProps) {
  const [movies, setMovies] = useState(initialMovies);
  const [page, setPage] = useState(initialPage);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const hasMore = page < totalPages;

  async function loadMore() {
    if (loading || !hasMore) return;

    setLoading(true);
    setError("");

    try {
      const nextPage = page + 1;

      const response = await fetch(
        `/api/movies?category=${category}&page=${nextPage}`,
      );

      if (!response.ok) {
        throw new Error("Failed to load movies.");
      }

      const data = await response.json();

      setMovies((previous) => [...previous, ...data.results]);
      setPage(nextPage);
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <div className="grid grid-cols-2 gap-x-5 gap-y-8 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
        {movies.map((movie) => (
          <div key={movie.id} className="group min-w-0">
            <div className="relative mb-3 aspect-2/3 overflow-hidden rounded-lg bg-card">
              <Link href={`/movie/${movie.id}`} className="block size-full">
                {movie.poster_path ? (
                  <Image
                    src={`${imagePath}${movie.poster_path}`}
                    alt={movie.title}
                    fill
                    sizes="(max-width: 640px) 50vw, (max-width: 1024px) 25vw, 17vw"
                    className="object-cover shadow-sm transition-all duration-300 group-hover:scale-[1.03] group-hover:shadow-lg"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center text-sm text-muted-foreground">
                    No poster available
                  </div>
                )}
              </Link>

              <div className="absolute right-3 top-3 z-10 opacity-0 transition-opacity duration-200 group-hover:opacity-100 focus-within:opacity-100">
                <LikeButton
                  tmdbId={movie.id}
                  initialIsLiked={likedMovieIds.includes(movie.id)}
                  isAuthenticated={isAuthenticated}
                  hasProfile={hasProfile}
                  onDetailsPage={false}
                />
              </div>
            </div>

            <Link href={`/movie/${movie.id}`}>
              <h3 className="truncate font-medium transition group-hover:text-primary">
                {movie.title}
              </h3>
            </Link>

            <div className="mt-1 flex items-center justify-between gap-2 text-sm text-muted-foreground">
              <span>
                {movie.release_date ? movie.release_date.slice(0, 4) : "N/A"}
              </span>

              <span className="flex shrink-0 items-center gap-1">
                <Star className="size-3.5 fill-yellow-400 text-yellow-400" />
                {movie.vote_average.toFixed(1)}
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* Load more */}
      {hasMore && (
        <div className=" mt-14 flex flex-col items-center gap-3">
          <Button
            onClick={loadMore}
            disabled={loading}
            variant="outline"
            className="cursor-pointer min-w-36"
          >
            {loading ? (
              <>
                <Loader2 className="size-4 animate-spin" />
                Loading...
              </>
            ) : (
              "Load more"
            )}
          </Button>

          {error && <p className="text-sm text-destructive">{error}</p>}
        </div>
      )}

      {!hasMore && movies.length > 0 && (
        <p className="mt-14 text-center text-sm text-muted-foreground">
          You've reached the end of the results.
        </p>
      )}
    </div>
  );
}
