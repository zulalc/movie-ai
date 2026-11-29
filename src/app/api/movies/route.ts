import { NextResponse } from "next/server";
import {
  fetchTrendingPage,
  fetchPopular,
  fetchTopRated,
  fetchUpcoming,
} from "@/lib/tmdb";

const categories = {
  trending: fetchTrendingPage,
  popular: fetchPopular,
  "top-rated": fetchTopRated,
  upcoming: fetchUpcoming,
};

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);

  const category = searchParams.get("category") || "popular";
  const page = Number(searchParams.get("page") || 1);

  if (
    !Object.prototype.hasOwnProperty.call(categories, category) ||
    !Number.isInteger(page) ||
    page < 1 ||
    page > 500
  ) {
    return NextResponse.json(
      { error: "Invalid category or page." },
      { status: 400 },
    );
  }

  try {
    const fetchMovies = categories[category as keyof typeof categories];

    const data = await fetchMovies(page);

    return NextResponse.json(data);
  } catch {
    return NextResponse.json(
      { error: "Unable to fetch movies." },
      { status: 500 },
    );
  }
}
