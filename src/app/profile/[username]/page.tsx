import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import { UserRound, Film } from "lucide-react";
import { ProfileMovieSection } from "@/components/profile/ProfileMovieSection";

type ProfilePageProps = {
  params: Promise<{
    username: string;
  }>;
};

export default async function ProfilePage({ params }: ProfilePageProps) {
  const { username } = await params;

  const profile = await prisma.profile.findUnique({
    where: {
      username: username.toLowerCase(),
    },
    select: {
      username: true,
      displayName: true,
      bio: true,
      avatarUrl: true,
      createdAt: true,

      favorites: {
        orderBy: { createdAt: "desc" },
        take: 4,
        select: {
          movie: {
            select: {
              id: true,
              tmdbId: true,
              title: true,
              posterPath: true,
            },
          },
        },
      },

      watchlist: {
        orderBy: { createdAt: "desc" },
        take: 8,
        select: {
          movie: {
            select: {
              id: true,
              tmdbId: true,
              title: true,
              posterPath: true,
            },
          },
        },
      },

      _count: {
        select: {
          watchedMovies: true,
          favorites: true,
          followers: true,
          following: true,
          reviews: true,
        },
      },
    },
  });

  if (!profile) {
    notFound();
  }

  const stats = [
    { label: "Watched", value: profile._count.watchedMovies },
    { label: "Favorites", value: profile._count.favorites },
    { label: "Reviews", value: profile._count.reviews },
    { label: "Followers", value: profile._count.followers },
    { label: "Following", value: profile._count.following },
  ];

  const favoriteMovies = profile.favorites.map((item) => item.movie);
  const watchlistMovies = profile.watchlist.map((item) => item.movie);

  return (
    <main className="mx-auto min-h-screen w-full max-w-6xl px-6 py-12">
      {/* Profile header */}
      <section className="flex flex-col gap-6 sm:flex-row sm:items-center">
        <div className="flex size-28 shrink-0 items-center justify-center overflow-hidden rounded-full bg-muted">
          {profile.avatarUrl ? (
            <img
              src={profile.avatarUrl}
              alt={`${profile.username}'s avatar`}
              className="size-full object-cover"
            />
          ) : (
            <UserRound className="size-12 text-muted-foreground" />
          )}
        </div>

        <div className="flex flex-col gap-2">
          <h1 className="text-3xl font-bold">
            {profile.displayName || profile.username}
          </h1>

          <p className="text-muted-foreground">@{profile.username}</p>

          {profile.bio && (
            <p className="max-w-2xl text-sm leading-relaxed">{profile.bio}</p>
          )}

          <p className="text-xs text-muted-foreground">
            Joined{" "}
            {new Intl.DateTimeFormat("en-US", {
              month: "long",
              year: "numeric",
            }).format(profile.createdAt)}
          </p>
        </div>
      </section>

      {/* Profile statistics */}
      <section className="mt-10 grid grid-cols-2 gap-4 sm:grid-cols-5">
        {stats.map((stat) => (
          <div key={stat.label} className="rounded-xl border bg-card p-5">
            <p className="text-2xl font-bold">{stat.value}</p>
            <p className="mt-1 text-sm text-muted-foreground">{stat.label}</p>
          </div>
        ))}
      </section>

      {/* Favorite movies */}
      <ProfileMovieSection
        title="Favorite Movies"
        movies={favoriteMovies}
        emptyMessage="No favorite movies yet."
      />

      {/* Watchlist */}
      <ProfileMovieSection
        title="Watchlist"
        movies={watchlistMovies}
        emptyMessage="This watchlist is empty."
      />
    </main>
  );
}
