import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, CalendarDays, Clock3, Star, Play } from "lucide-react";
import { prisma } from "@/lib/prisma";

import {
  fetchDetails,
  fetchCredits,
  fetchVideos,
  imagePath,
  imagePathOriginal,
} from "@/lib/tmdb";
import { getAuthSession } from "@/lib/auth/server";
import { LikeButton } from "@/components/movie/LikeButton";

interface MoviePageProps {
  params: Promise<{ id: string }>;
}

function formatRuntime(runtime: number | null) {
  if (!runtime) return "N/A";

  const hours = Math.floor(runtime / 60);
  const minutes = runtime % 60;

  return `${hours}h ${minutes}m`;
}

export function formatDate(date: string | null) {
  if (!date) return "N/A";

  const options: Intl.DateTimeFormatOptions = {
    year: "numeric",
    month: "numeric",
    day: "numeric",
  };

  return new Date(date).toLocaleDateString(undefined, options);
}

export default async function MoviePage({ params }: MoviePageProps) {
  const { id } = await params;
  const movieId = Number(id);

  if (!Number.isInteger(movieId) || movieId <= 0) {
    notFound();
  }

  let movie;

  try {
    movie = await fetchDetails(movieId);
  } catch {
    notFound();
  }

  const [credits, videos] = await Promise.all([
    fetchCredits(movieId),
    fetchVideos(movieId),
  ]);

  const cast = credits.cast.slice(0, 12);

  const trailer =
    videos.results.find(
      (video) =>
        video.site === "YouTube" && video.type === "Trailer" && video.official,
    ) ??
    videos.results.find(
      (video) => video.site === "YouTube" && video.type === "Trailer",
    );

  const releaseYear = movie.release_date
    ? new Date(movie.release_date).getFullYear()
    : "N/A";

  const { data: session } = await getAuthSession();

  const profile = session?.user
    ? await prisma.profile.findUnique({
        where: { authUserId: session.user.id },
        select: { id: true },
      })
    : null;

  const isLiked = profile
    ? Boolean(
        await prisma.likedMovie.findFirst({
          where: {
            profileId: profile.id,
            movie: {
              is: { tmdbId: movieId },
            },
          },
          select: { id: true },
        }),
      )
    : false;

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Hero */}
      <section className="relative min-h-162.5 overflow-hidden">
        {movie.backdrop_path && (
          <div className="absolute inset-0">
            <Image
              src={`${imagePathOriginal}${movie.backdrop_path}`}
              alt={movie.title}
              fill
              priority
              sizes="100vw"
              className="object-cover object-top"
            />
          </div>
        )}

        {/* Gradient overlays */}

        <div className="absolute inset-0 bg-linear-to-t from-background via-background/30 to-transparent dark:from-background dark:via-background/70 dark:to-background/10" />
        <div className="absolute inset-0 bg-linear-to-r from-background/60 via-background/20 to-transparent dark:from-background/90 dark:via-background/40 dark:to-transparent" />

        <div className="relative mx-auto flex min-h-162.5 max-w-7xl flex-col justify-end px-6 pb-16 pt-28">
          <Link
            href="/"
            className="absolute left-6 top-8 inline-flex items-center gap-2 text-sm text-foreground/80 transition hover:text-foreground"
          >
            <ArrowLeft size={18} />
            Back to movies
          </Link>

          <div className="max-w-3xl">
            <div className="mb-4 flex flex-wrap gap-2">
              {movie.genres.map((genre) => (
                <span
                  key={genre.id}
                  className="rounded-full border border-foreground/20 bg-background/50 px-3 py-1 text-xs text-foreground backdrop-blur-md"
                >
                  {genre.name}
                </span>
              ))}
            </div>

            <h1 className="mb-3 text-4xl font-bold tracking-tight text-foreground md:text-6xl">
              {movie.title}
            </h1>

            {movie.tagline && (
              <p className="mb-6 text-lg italic text-foreground/70">
                {" "}
                {movie.tagline}
              </p>
            )}

            <div className="mb-7 flex flex-wrap items-center gap-5 text-sm text-foreground/80">
              <span className="flex items-center gap-2">
                <Star size={18} className="fill-yellow-400 text-yellow-400" />
                <strong className="text-foreground">
                  {movie.vote_average.toFixed(1)}
                </strong>
                <span className="text-foreground/50">/ 10</span>
              </span>

              <span className="flex items-center gap-2">
                <CalendarDays size={17} />
                {releaseYear}
              </span>

              <span className="flex items-center gap-2">
                <Clock3 size={17} />
                {formatRuntime(movie.runtime)}
              </span>
            </div>

            <p className="max-w-2xl text-sm leading-7 text-foreground/80 md:text-base">
              {movie.overview || "No overview available for this movie."}
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              {trailer && (
                <a
                  href={`https://www.youtube.com/watch?v=${trailer.key}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-11 items-center gap-2 rounded-lg bg-primary px-5 text-sm font-medium text-primary-foreground transition hover:opacity-90"
                >
                  <Play size={18} fill="currentColor" />
                  Watch trailer
                </a>
              )}

              <LikeButton
                tmdbId={movieId}
                initialIsLiked={isLiked}
                isAuthenticated={Boolean(session?.user)}
                hasProfile={Boolean(profile)}
              />
            </div>
          </div>
        </div>
      </section>

      {/* Movie information */}
      <section className="mx-auto max-w-7xl px-6 py-16">
        <div className="grid gap-10 md:grid-cols-[250px_1fr]">
          {/* Poster */}
          <div className="mx-auto w-full max-w-62.5">
            {movie.poster_path ? (
              <Image
                src={`${imagePath}${movie.poster_path}`}
                alt={`${movie.title} poster`}
                width={500}
                height={750}
                className="w-full rounded-xl shadow-2xl"
              />
            ) : (
              <div className="flex aspect-2/3 items-center justify-center rounded-xl bg-card text-muted-foreground">
                No poster available
              </div>
            )}
          </div>

          {/* Details */}
          <div>
            <h2 className="mb-6 text-2xl font-semibold">About the movie</h2>

            <p className="mb-8 leading-8 text-muted-foreground">
              {movie.overview || "No overview available."}
            </p>

            <div className="grid grid-cols-2 gap-6 sm:grid-cols-2">
              <div>
                <p className="mb-1 text-sm text-muted-foreground">
                  Release date
                </p>
                <p className="font-medium">
                  {formatDate(movie.release_date) || "N/A"}
                </p>
              </div>

              <div>
                <p className="mb-1 text-sm text-muted-foreground">Status</p>
                <p className="font-medium">{movie.status || "N/A"}</p>
              </div>

              <div>
                <p className="mb-1 text-sm text-muted-foreground">Budget</p>
                <p className="font-medium">
                  {movie.budget
                    ? `$${movie.budget.toLocaleString("en-US")}`
                    : "N/A"}
                </p>
              </div>

              <div>
                <p className="mb-1 text-sm text-muted-foreground">Revenue</p>
                <p className="font-medium">
                  {movie.revenue
                    ? `$${movie.revenue.toLocaleString("en-US")}`
                    : "N/A"}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Cast */}
      {cast.length > 0 && (
        <section className="mx-auto max-w-7xl px-6 pb-16">
          <h2 className="mb-7 text-2xl font-semibold">Top cast</h2>

          <div className="grid grid-cols-2 gap-5 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
            {cast.map((person) => (
              <Link
                key={`${person.id}-${person.character}`}
                href={`/person/${person.id}`}
                className="group"
              >
                {person.profile_path ? (
                  <Image
                    src={`${imagePath}${person.profile_path}`}
                    alt={person.name}
                    width={300}
                    height={450}
                    className="mb-3 aspect-2/3 w-full rounded-lg object-cover shadow-sm transition-all duration-300 group-hover:-translate-y-1 group-hover:shadow-lg group-hover:shadow-black/15 dark:group-hover:shadow-white/15"
                  />
                ) : (
                  <div className="mb-3 flex aspect-2/3 items-center justify-center rounded-lg bg-card text-sm text-muted-foreground shadow-sm transition-all duration-300 group-hover:-translate-y-1 group-hover:shadow-lg group-hover:shadow-black/15 dark:group-hover:shadow-white/15">
                    No image
                  </div>
                )}

                <p className="font-medium">{person.name}</p>
                <p className="text-sm text-muted-foreground">
                  {person.character || "Unknown role"}
                </p>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Trailer */}
      {trailer && (
        <section className="mx-auto max-w-7xl px-6 pb-20">
          <h2 className="mb-7 text-2xl font-semibold">Trailer</h2>

          <div className="aspect-video overflow-hidden rounded-xl bg-card">
            <iframe
              src={`https://www.youtube-nocookie.com/embed/${trailer.key}`}
              title={`${movie.title} trailer`}
              className="h-full w-full"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              referrerPolicy="strict-origin-when-cross-origin"
              allowFullScreen
            />
          </div>
        </section>
      )}
    </div>
  );
}
