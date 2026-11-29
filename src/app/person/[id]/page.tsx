import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, CalendarDays, MapPin } from "lucide-react";

import {
  fetchPerson,
  fetchPersonMovies,
  imagePath,
  type PersonMovieCredit,
} from "@/lib/tmdb";
import { formatDate } from "@/app/movie/[id]/page";

interface PersonPageProps {
  params: Promise<{ id: string }>;
}

function sortMovies(movies: PersonMovieCredit[]) {
  return [...movies]
    .filter(
      (movie, index, self) =>
        self.findIndex((item) => item.id === movie.id) === index,
    )
    .sort((a, b) => (b.release_date || "").localeCompare(a.release_date || ""));
}

function MovieGrid({
  movies,
  type,
}: {
  movies: PersonMovieCredit[];
  type: "acting" | "crew";
}) {
  if (movies.length === 0) {
    return (
      <p className="text-sm text-muted-foreground">No movies available.</p>
    );
  }

  return (
    <div className="grid grid-cols-2 gap-5 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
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
              width={500}
              height={750}
              className="mb-3 aspect-2/3 w-full rounded-lg object-cover shadow-sm transition-all duration-300 group-hover:-translate-y-1 group-hover:shadow-lg group-hover:shadow-black/15 dark:group-hover:shadow-black/50"
            />
          ) : (
            <div className="mb-3 flex aspect-2/3 items-center justify-center rounded-lg bg-card text-sm text-muted-foreground shadow-sm transition-all duration-300 group-hover:-translate-y-1 group-hover:shadow-lg group-hover:shadow-black/15 dark:group-hover:shadow-black/50">
              No image
            </div>
          )}

          <p className="truncate font-medium transition group-hover:text-primary">
            {movie.title}
          </p>

          <p className="text-sm text-muted-foreground">
            {movie.release_date
              ? movie.release_date.slice(0, 4)
              : "Release date unknown"}
          </p>

          <p className="mt-1 truncate text-xs text-muted-foreground">
            {type === "acting"
              ? movie.character || "Actor"
              : movie.job || "Crew"}
          </p>
        </Link>
      ))}
    </div>
  );
}

export default async function PersonPage({ params }: PersonPageProps) {
  const { id } = await params;
  const personId = Number(id);

  if (!Number.isInteger(personId) || personId <= 0) {
    notFound();
  }

  let person;

  try {
    person = await fetchPerson(personId);
  } catch {
    notFound();
  }

  let credits;

  try {
    credits = await fetchPersonMovies(personId);
  } catch {
    credits = { cast: [], crew: [] };
  }

  const actingMovies = sortMovies(credits.cast);
  const crewMovies = sortMovies(credits.crew);

  return (
    <div className="min-h-screen bg-background text-foreground">
      <div className="mx-auto max-w-7xl px-6 py-10">
        {/* Back link */}
        <Link
          href="/"
          className="mb-10 inline-flex items-center gap-2 text-sm text-muted-foreground transition hover:text-foreground"
        >
          <ArrowLeft size={18} />
          Back to movies
        </Link>

        {/* Person information */}
        <section className="grid gap-10 md:grid-cols-[280px_1fr]">
          {/* Profile image */}
          <div className="mx-auto w-full max-w-70">
            {person.profile_path ? (
              <Image
                src={`${imagePath}${person.profile_path}`}
                alt={person.name}
                width={500}
                height={750}
                priority
                className="w-full rounded-xl object-cover shadow-lg"
              />
            ) : (
              <div className="flex aspect-2/3 items-center justify-center rounded-xl bg-card text-sm text-muted-foreground">
                No profile image
              </div>
            )}
          </div>

          <div className="py-2">
            <p className="mb-3 text-sm font-medium uppercase tracking-wider text-primary">
              {person.known_for_department || "Person"}
            </p>

            <h1 className="mb-8 text-4xl font-bold tracking-tight md:text-5xl">
              {person.name}
            </h1>

            <h2 className="mb-4 text-xl font-semibold">Biography</h2>

            <p className="whitespace-pre-line text-sm leading-7 text-muted-foreground md:text-base">
              {person.biography || "No biography available."}
            </p>

            <div className="mt-10 grid gap-6 sm:grid-cols-2">
              {person.birthday && (
                <div>
                  <p className="mb-2 flex items-center gap-2 text-sm text-muted-foreground">
                    <CalendarDays size={16} />
                    Birthday
                  </p>
                  <p className="font-medium">{formatDate(person.birthday)}</p>
                </div>
              )}

              {person.place_of_birth && (
                <div>
                  <p className="mb-2 flex items-center gap-2 text-sm text-muted-foreground">
                    <MapPin size={16} />
                    Place of birth
                  </p>
                  <p className="font-medium">{person.place_of_birth}</p>
                </div>
              )}
            </div>
          </div>
        </section>
        <section className="mt-20">
          <div className="mb-8 flex items-center justify-between">
            <h2 className="text-2xl font-semibold">Acting</h2>
            <span className="text-sm text-muted-foreground">
              {actingMovies.length} movies
            </span>
          </div>

          <MovieGrid movies={actingMovies} type="acting" />
        </section>

        {crewMovies.length > 0 && (
          <section className="mt-20 pb-16">
            <div className="mb-8 flex items-center justify-between">
              <h2 className="text-2xl font-semibold">Crew</h2>
              <span className="text-sm text-muted-foreground">
                {crewMovies.length} movies
              </span>
            </div>

            <MovieGrid movies={crewMovies} type="crew" />
          </section>
        )}
      </div>
    </div>
  );
}
