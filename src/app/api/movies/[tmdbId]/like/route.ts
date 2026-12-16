import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAuthSession } from "@/lib/auth/server";
import { fetchDetails } from "@/lib/tmdb";

type RouteContext = {
  params: Promise<{
    tmdbId: string;
  }>;
};

export async function POST(_request: Request, { params }: RouteContext) {
  try {
    const { tmdbId: rawId } = await params;
    const tmdbId = Number(rawId);

    if (!Number.isInteger(tmdbId) || tmdbId <= 0) {
      return NextResponse.json({ error: "Invalid movie ID." }, { status: 400 });
    }

    const { data: session } = await getAuthSession();

    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
    }

    const profile = await prisma.profile.findUnique({
      where: { authUserId: session.user.id },
      select: { id: true },
    });

    if (!profile) {
      return NextResponse.json(
        { error: "Profile not found." },
        { status: 403 },
      );
    }

    // Get the movie from TMDB.
    const movie = await fetchDetails(tmdbId);

    // Save it in our own database.
    const releaseDate = movie.release_date
      ? new Date(`${movie.release_date}T00:00:00.000Z`)
      : null;

    const savedMovie = await prisma.movie.upsert({
      where: { tmdbId },
      create: {
        tmdbId,
        title: movie.title,
        originalTitle: movie.original_title ?? null,
        overview: movie.overview ?? null,
        posterPath: movie.poster_path ?? null,
        backdropPath: movie.backdrop_path ?? null,
        releaseDate,
        runtime: movie.runtime ?? null,
        genres: movie.genres.map((genre) => genre.name),
        originalLanguage: movie.original_language ?? null,
        voteAverage: movie.vote_average ?? null,
        voteCount: movie.vote_count ?? null,
        popularity: movie.popularity ?? null,
      },
      update: {
        title: movie.title,
        originalTitle: movie.original_title ?? null,
        overview: movie.overview ?? null,
        posterPath: movie.poster_path ?? null,
        backdropPath: movie.backdrop_path ?? null,
        releaseDate,
        runtime: movie.runtime ?? null,
        genres: movie.genres.map((genre) => genre.name),
        originalLanguage: movie.original_language ?? null,
        voteAverage: movie.vote_average ?? null,
        voteCount: movie.vote_count ?? null,
        popularity: movie.popularity ?? null,
      },
    });

    await prisma.likedMovie.upsert({
      where: {
        profileId_movieId: {
          profileId: profile.id,
          movieId: savedMovie.id,
        },
      },
      create: {
        profileId: profile.id,
        movieId: savedMovie.id,
      },
      update: {},
    });

    return NextResponse.json({ isLiked: true });
  } catch (error) {
    console.error("Error liking movie:", error);

    return NextResponse.json(
      { error: "Failed to like movie." },
      { status: 500 },
    );
  }
}

export async function DELETE(_request: Request, { params }: RouteContext) {
  try {
    const { tmdbId: rawId } = await params;
    const tmdbId = Number(rawId);

    if (!Number.isInteger(tmdbId) || tmdbId <= 0) {
      return NextResponse.json({ error: "Invalid movie ID." }, { status: 400 });
    }

    const { data: session } = await getAuthSession();

    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
    }

    const profile = await prisma.profile.findUnique({
      where: { authUserId: session.user.id },
      select: { id: true },
    });

    if (!profile) {
      return NextResponse.json(
        { error: "Profile not found." },
        { status: 403 },
      );
    }

    const movie = await prisma.movie.findUnique({
      where: { tmdbId },
      select: { id: true },
    });

    if (movie) {
      await prisma.likedMovie.deleteMany({
        where: {
          profileId: profile.id,
          movieId: movie.id,
        },
      });
    }

    return NextResponse.json({ isLiked: false });
  } catch (error) {
    console.error("Error unliking movie:", error);

    return NextResponse.json(
      { error: "Failed to unlike movie." },
      { status: 500 },
    );
  }
}
