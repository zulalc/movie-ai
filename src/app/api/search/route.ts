import { NextRequest, NextResponse } from "next/server";
import { searchMovies, searchPeople } from "@/lib/tmdb";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);

  const query = searchParams.get("q")?.trim();
  const type = searchParams.get("type") || "all";
  const page = Math.max(1, Number(searchParams.get("page")) || 1);

  if (!query) {
    return NextResponse.json(
      { error: "Search query is required" },
      { status: 400 },
    );
  }

  if (!["all", "movies", "people"].includes(type)) {
    return NextResponse.json({ error: "Invalid search type" }, { status: 400 });
  }

  try {
    const [movieData, peopleData] = await Promise.all([
      type === "all" || type === "movies"
        ? searchMovies(query, page)
        : Promise.resolve(null),

      type === "all" || type === "people"
        ? searchPeople(query, page)
        : Promise.resolve(null),
    ]);

    return NextResponse.json({
      movies: movieData?.results ?? [],
      people: peopleData?.results ?? [],
      movieTotalPages: movieData?.total_pages ?? 0,
      peopleTotalPages: peopleData?.total_pages ?? 0,
    });
  } catch (error) {
    console.error("Search API error:", error);

    return NextResponse.json(
      { error: "Failed to search TMDB" },
      { status: 500 },
    );
  }
}
