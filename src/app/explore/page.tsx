import Link from "next/link";

import {
  fetchTrendingPage,
  fetchPopular,
  fetchTopRated,
  fetchUpcoming,
} from "@/lib/tmdb";
import { MovieGrid } from "@/components/explore/MovieGrid";
import { prisma } from "@/lib/prisma";
import { getAuthSession } from "@/lib/auth/server";
const categories = [
  {
    value: "trending",
    label: "Trending",
    title: "Trending Movies",
    description: "The movies everyone's talking about right now.",
    fetch: fetchTrendingPage,
  },
  {
    value: "popular",
    label: "Popular",
    title: "Popular Movies",
    description: "Explore the most popular movies on cinema.",
    fetch: fetchPopular,
  },
  {
    value: "top-rated",
    label: "Top Rated",
    title: "Top Rated Movies",
    description: "Movies that have earned the highest ratings.",
    fetch: fetchTopRated,
  },
  {
    value: "upcoming",
    label: "Upcoming",
    title: "Upcoming Movies",
    description: "Discover movies coming to theatres soon.",
    fetch: fetchUpcoming,
  },
] as const;

type Category = (typeof categories)[number]["value"];

interface ExplorePageProps {
  searchParams: Promise<{
    category?: string;
  }>;
}

export default async function ExplorePage({ searchParams }: ExplorePageProps) {
  const params = await searchParams;

  const selectedCategory: Category = categories.some(
    (category) => category.value === params.category,
  )
    ? (params.category as Category)
    : "trending";

  const activeCategory = categories.find(
    (category) => category.value === selectedCategory,
  )!;

  const data = await activeCategory.fetch(1);
  const { data: session } = await getAuthSession();

  const profile = session?.user
    ? await prisma.profile.findUnique({
        where: { authUserId: session.user.id },
        select: {
          id: true,
          likedMovies: {
            select: {
              movie: {
                select: {
                  tmdbId: true,
                },
              },
            },
          },
        },
      })
    : null;

  const isAuthenticated = Boolean(session?.user);
  const hasProfile = Boolean(profile);

  const likedMovieIds =
    profile?.likedMovies.map((item) => item.movie.tmdbId) ?? [];

  return (
    <div className="min-h-screen bg-background text-foreground">
      <div className="mx-auto max-w-7xl px-6 py-12">
        {/* Page heading */}
        <div className="mb-10">
          <p className="mb-3 text-sm font-medium uppercase tracking-wider text-primary">
            Discover
          </p>

          <h1 className="text-3xl font-bold tracking-tight md:text-4xl">
            Explore Movies
          </h1>

          <p className="mt-3 text-muted-foreground">
            {activeCategory.description}
          </p>
        </div>

        {/* Category navigation */}
        <div className="mb-10 flex flex-wrap gap-2 border-b border-border pb-4">
          {categories.map((category) => {
            const isActive = category.value === selectedCategory;

            return (
              <Link
                key={category.value}
                href={`/explore?category=${category.value}`}
                scroll={false}
                aria-current={isActive ? "page" : undefined}
                className={`rounded-lg px-4 py-2 text-sm font-medium transition ${
                  isActive
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                }`}
              >
                {category.label}
              </Link>
            );
          })}
        </div>

        {/* Movie results */}
        <div className="mb-7 flex items-center justify-between">
          <h2 className="text-xl font-semibold">{activeCategory.title}</h2>

          <span className="text-sm text-muted-foreground">
            {data.total_results.toLocaleString()} movies
          </span>
        </div>

        <MovieGrid
          key={selectedCategory}
          initialMovies={data.results}
          initialPage={1}
          totalPages={data.total_pages}
          category={selectedCategory}
          likedMovieIds={likedMovieIds}
          isAuthenticated={isAuthenticated}
          hasProfile={hasProfile}
        />
      </div>
    </div>
  );
}
