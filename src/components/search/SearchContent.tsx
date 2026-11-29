"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Film, LoaderCircle, Search, Star, UserRound } from "lucide-react";
import type { Movie, PersonSearchResult } from "@/lib/tmdb";
const imagePath = "https://image.tmdb.org/t/p/w500";

type SearchType = "all" | "movies" | "people";

interface SearchResponse {
  movies: Movie[];
  people: PersonSearchResult[];
  movieTotalPages: number;
  peopleTotalPages: number;
}

const filters: { label: string; value: SearchType }[] = [
  { label: "All", value: "all" },
  { label: "Movies", value: "movies" },
  { label: "People", value: "people" },
];

export function SearchContent() {
  const [query, setQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [type, setType] = useState<SearchType>("all");

  const [movies, setMovies] = useState<Movie[]>([]);
  const [people, setPeople] = useState<PersonSearchResult[]>([]);

  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);

  const [loading, setLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState("");

  // Debounce the search input
  useEffect(() => {
    const timeout = setTimeout(() => {
      setDebouncedQuery(query.trim());
    }, 350);

    return () => clearTimeout(timeout);
  }, [query]);

  // Fetch the first page whenever the query or filter changes
  useEffect(() => {
    if (!debouncedQuery) {
      setMovies([]);
      setPeople([]);
      setPage(1);
      setHasMore(false);
      setError("");
      setLoading(false);
      return;
    }

    const controller = new AbortController();

    const fetchResults = async () => {
      setLoading(true);
      setError("");
      setMovies([]);
      setPeople([]);
      setPage(1);

      try {
        const params = new URLSearchParams({
          q: debouncedQuery,
          type,
          page: "1",
        });

        const response = await fetch(`/api/search?${params}`, {
          signal: controller.signal,
        });

        if (!response.ok) {
          throw new Error("Something went wrong while searching.");
        }

        const data: SearchResponse = await response.json();

        setMovies(data.movies);
        setPeople(data.people);

        setHasMore(
          ((type === "all" || type === "movies") && data.movieTotalPages > 1) ||
            ((type === "all" || type === "people") &&
              data.peopleTotalPages > 1),
        );
      } catch (error) {
        if (error instanceof Error && error.name === "AbortError") return;

        setError("Couldn't load search results. Please try again.");
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    fetchResults();

    return () => controller.abort();
  }, [debouncedQuery, type]);

  // Load the next page
  const loadMore = async () => {
    if (loadingMore || !hasMore || !debouncedQuery) return;

    setLoadingMore(true);
    setError("");

    try {
      const nextPage = page + 1;

      const params = new URLSearchParams({
        q: debouncedQuery,
        type,
        page: String(nextPage),
      });

      const response = await fetch(`/api/search?${params}`);

      if (!response.ok) {
        throw new Error("Failed to load more results.");
      }

      const data: SearchResponse = await response.json();

      setMovies((current) => [
        ...current,
        ...data.movies.filter(
          (movie) => !current.some((item) => item.id === movie.id),
        ),
      ]);

      setPeople((current) => [
        ...current,
        ...data.people.filter(
          (person) => !current.some((item) => item.id === person.id),
        ),
      ]);

      setPage(nextPage);

      setHasMore(
        ((type === "all" || type === "movies") &&
          nextPage < data.movieTotalPages) ||
          ((type === "all" || type === "people") &&
            nextPage < data.peopleTotalPages),
      );
    } catch {
      setError("Couldn't load more results. Please try again.");
    } finally {
      setLoadingMore(false);
    }
  };

  const hasResults = movies.length > 0 || people.length > 0;

  return (
    <div className="mx-auto min-h-screen max-w-7xl px-6 py-12 md:px-10">
      {/* Header */}
      <div className="mb-10">
        <h1 className="mb-2 text-3xl font-bold tracking-tight md:text-4xl">
          Find your next favorite.
        </h1>

        <p className="text-muted-foreground">
          Search for movies, actors, directors and more.
        </p>
      </div>

      {/* Search input */}
      <div className="relative mb-6">
        <Search className="absolute left-4 top-1/2 size-5 -translate-y-1/2 text-muted-foreground" />

        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search movies and people..."
          className="h-14 w-full rounded-xl border border-border bg-card pl-12 pr-12 text-base outline-none transition-colors placeholder:text-muted-foreground focus:border-primary"
        />

        {loading && (
          <LoaderCircle className="absolute right-4 top-1/2 size-5 -translate-y-1/2 animate-spin text-muted-foreground" />
        )}
      </div>

      {/* Filters */}
      <div className="mb-10 flex gap-2">
        {filters.map((filter) => (
          <button
            key={filter.value}
            onClick={() => setType(filter.value)}
            className={`rounded-full px-5 py-2 text-sm font-medium transition-colors ${
              type === filter.value
                ? "bg-primary text-primary-foreground"
                : "bg-muted text-muted-foreground hover:bg-muted/70 hover:text-foreground"
            }`}
          >
            {filter.label}
          </button>
        ))}
      </div>

      {/* Empty search */}
      {!query.trim() && (
        <div className="flex flex-col items-center justify-center py-24 text-center">
          <Search className="mb-4 size-10 text-muted-foreground/50" />
          <h2 className="mb-2 text-lg font-semibold">
            What are you looking for?
          </h2>
          <p className="text-sm text-muted-foreground">
            Start typing to discover movies and people.
          </p>
        </div>
      )}

      {/* Loading */}
      {query.trim() && loading && !hasResults && (
        <div className="flex justify-center py-24">
          <LoaderCircle className="size-8 animate-spin text-muted-foreground" />
        </div>
      )}

      {/* Error */}
      {error && (
        <p className="py-6 text-center text-sm text-destructive">{error}</p>
      )}

      {/* No results */}
      {query.trim() && !loading && !error && !hasResults && (
        <div className="py-24 text-center">
          <Search className="mx-auto mb-4 size-10 text-muted-foreground/50" />
          <h2 className="mb-2 text-lg font-semibold">No results found</h2>
          <p className="text-sm text-muted-foreground">
            Try searching for something else.
          </p>
        </div>
      )}

      {/* Movie results */}
      {movies.length > 0 && (
        <section className="mb-14">
          <div className="mb-6 flex items-center gap-2">
            <Film className="size-5 text-primary" />
            <h2 className="text-xl font-semibold">Movies</h2>
            <span className="text-sm text-muted-foreground">
              {movies.length} results
            </span>
          </div>

          <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
            {movies.map((movie) => (
              <Link
                key={movie.id}
                href={`/movie/${movie.id}`}
                className="group min-w-0"
              >
                {movie.poster_path ? (
                  <Image
                    src={`${imagePath}${movie.poster_path}`}
                    alt={movie.title}
                    width={300}
                    height={450}
                    className="mb-3 aspect-2/3 w-full rounded-lg object-cover shadow-sm transition-all duration-300 group-hover:-translate-y-1 group-hover:shadow-lg group-hover:shadow-black/15 dark:group-hover:shadow-black/50"
                  />
                ) : (
                  <div className="mb-3 flex aspect-2/3 items-center justify-center rounded-lg bg-card text-sm text-muted-foreground shadow-sm transition-all duration-300 group-hover:-translate-y-1">
                    No image
                  </div>
                )}

                <h3 className="line-clamp-2 font-medium transition-colors group-hover:text-primary">
                  {movie.title}
                </h3>

                <div className="mt-1 flex items-center gap-2 text-sm text-muted-foreground">
                  {movie.release_date?.slice(0, 4) || "Release date unknown"}

                  {movie.vote_average > 0 && (
                    <>
                      <span>·</span>
                      <span className="flex items-center gap-1">
                        <Star className="size-3.5 fill-yellow-400 text-yellow-400" />
                        {movie.vote_average.toFixed(1)}
                      </span>
                    </>
                  )}
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* People results */}
      {people.length > 0 && (
        <section className="mb-14">
          <div className="mb-6 flex items-center gap-2">
            <UserRound className="size-5 text-primary" />
            <h2 className="text-xl font-semibold">People</h2>
            <span className="text-sm text-muted-foreground">
              {people.length} results
            </span>
          </div>

          <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
            {people.map((person) => (
              <Link
                key={person.id}
                href={`/person/${person.id}`}
                className="group min-w-0"
              >
                {person.profile_path ? (
                  <Image
                    src={`${imagePath}${person.profile_path}`}
                    alt={person.name}
                    width={300}
                    height={450}
                    className="mb-3 aspect-2/3 w-full rounded-lg object-cover shadow-sm transition-all duration-300 group-hover:-translate-y-1 group-hover:shadow-lg group-hover:shadow-black/15 dark:group-hover:shadow-black/50"
                  />
                ) : (
                  <div className="mb-3 flex aspect-2/3 items-center justify-center rounded-lg bg-card text-sm text-muted-foreground shadow-sm transition-all duration-300 group-hover:-translate-y-1">
                    No image
                  </div>
                )}

                <h3 className="line-clamp-2 font-medium transition-colors group-hover:text-primary">
                  {person.name}
                </h3>

                <p className="mt-1 text-sm text-muted-foreground">
                  {person.known_for_department || "Person"}
                </p>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Load more */}
      {hasResults && hasMore && (
        <div className="flex justify-center py-8">
          <button
            onClick={loadMore}
            disabled={loadingMore}
            className="flex items-center gap-2 rounded-lg border border-border px-6 py-3 text-sm font-medium transition-colors hover:bg-muted disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loadingMore && <LoaderCircle className="size-4 animate-spin" />}
            {loadingMore ? "Loading..." : "Load More"}
          </button>
        </div>
      )}
    </div>
  );
}
