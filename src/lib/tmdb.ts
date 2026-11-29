import axios from "axios";

export const imagePath = "https://image.tmdb.org/t/p/w500";
export const imagePathOriginal = "https://image.tmdb.org/t/p/original";

const tmdb = axios.create({
  baseURL: "https://api.themoviedb.org/3",
  params: {
    api_key: process.env.TMDB_API_KEY,
  },
});

// --------------------------------------------------
// Types
// --------------------------------------------------

export interface TMDBResponse<T> {
  page: number;
  results: T[];
  total_pages: number;
  total_results: number;
}

export interface Genre {
  id: number;
  name: string;
}

export interface Movie {
  id: number;
  title: string;
  original_title: string;
  overview: string;
  poster_path: string | null;
  backdrop_path: string | null;
  release_date: string;
  genre_ids: number[];
  vote_average: number;
  vote_count: number;
  popularity: number;
  adult: boolean;
  original_language: string;
}

export interface MovieDetails extends Movie {
  tagline: string;
  runtime: number | null;
  genres: {
    id: number;
    name: string;
  }[];
  status: string;
  budget: number;
  revenue: number;
  production_companies: {
    id: number;
    name: string;
  }[];
}

export interface Person {
  id: number;
  name: string;
  biography: string;
  profile_path: string | null;
  birthday: string | null;
  place_of_birth: string | null;
  known_for_department: string;
}

export interface PersonMovieCredit extends Movie {
  character?: string;
  job?: string;
  department?: string;
  credit_id?: string;
}

export interface PersonSearchResult {
  id: number;
  name: string;
  profile_path: string | null;
  known_for_department: string;
  known_for: Movie[];
  popularity: number;
}

export interface Credits {
  id: number;
  cast: CastMember[];
  crew: CrewMember[];
}

export interface CastMember {
  id: number;
  name: string;
  character: string;
  profile_path: string | null;
  order: number;
}

export interface CrewMember {
  id: number;
  name: string;
  job: string;
  department: string;
  profile_path: string | null;
}

export interface Videos {
  id: number;
  results: Video[];
}

export interface Video {
  id: string;
  key: string;
  name: string;
  site: string;
  type: string;
  official: boolean;
}

// --------------------------------------------------
// Trending Movies
// --------------------------------------------------

export const fetchTrending = async (timeWindow: "day" | "week" = "day") => {
  const { data } = await tmdb.get<TMDBResponse<Movie>>(
    `/trending/movie/${timeWindow}`,
  );

  return data.results;
};

export const fetchTopRated = async (page: number = 1) => {
  const { data } = await tmdb.get<TMDBResponse<Movie>>("/movie/top_rated", {
    params: { page },
  });

  return data;
};

export const fetchUpcoming = async (page: number = 1) => {
  const { data } = await tmdb.get<TMDBResponse<Movie>>("/movie/upcoming", {
    params: { page },
  });

  const cutoff = new Date();
  cutoff.setMonth(cutoff.getMonth() - 3);
  const cutoffDate = cutoff.toISOString().split("T")[0];

  return {
    ...data,
    results: data.results
      .filter((movie) => movie.release_date >= cutoffDate)
      .sort((a, b) => b.release_date.localeCompare(a.release_date)),
  };
};

// --------------------------------------------------
// Movie Details
// --------------------------------------------------

export const fetchDetails = async (id: number) => {
  const { data } = await tmdb.get<MovieDetails>(`/movie/${id}`);

  return data;
};

// --------------------------------------------------
// Movie Credits
// --------------------------------------------------

export const fetchCredits = async (id: number) => {
  const { data } = await tmdb.get<Credits>(`/movie/${id}/credits`);

  return data;
};

// --------------------------------------------------
// Movie Videos
// --------------------------------------------------

export const fetchVideos = async (id: number) => {
  const { data } = await tmdb.get<Videos>(`/movie/${id}/videos`);

  return data;
};

// --------------------------------------------------
// Browse Movies
// --------------------------------------------------

export const fetchMovies = async (
  page: number = 1,
  sortBy: string = "popularity.desc",
) => {
  const { data } = await tmdb.get<TMDBResponse<Movie>>("/discover/movie", {
    params: { page, sort_by: sortBy },
  });

  return data;
};

export const fetchTrendingPage = async (page: number = 1) => {
  const { data } = await tmdb.get<TMDBResponse<Movie>>("/trending/movie/week", {
    params: { page },
  });

  return data;
};

export const fetchPopular = async (page: number = 1) => {
  const { data } = await tmdb.get<TMDBResponse<Movie>>("/movie/popular", {
    params: { page },
  });

  return data;
};

// --------------------------------------------------
// Search Movies
// --------------------------------------------------

export const searchMovies = async (query: string, page: number = 1) => {
  const { data } = await tmdb.get<TMDBResponse<Movie>>("/search/movie", {
    params: { query, page },
  });

  return data;
};

// --------------------------------------------------
// Person Details
// --------------------------------------------------

export const fetchPerson = async (id: number) => {
  const { data } = await tmdb.get<Person>(`/person/${id}`);

  return data;
};

// --------------------------------------------------
// Person's Movies
// --------------------------------------------------

export const fetchPersonMovies = async (id: number) => {
  const { data } = await tmdb.get<{
    cast: PersonMovieCredit[];
    crew: PersonMovieCredit[];
  }>(`/person/${id}/movie_credits`);

  return data;
};

export const searchPeople = async (query: string, page: number = 1) => {
  const { data } = await tmdb.get<TMDBResponse<PersonSearchResult>>(
    "/search/person",
    {
      params: { query, page },
    },
  );

  return data;
};
