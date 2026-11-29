import { SearchContent } from "@/components/search/SearchContent";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Search | cinema.",
  description: "Search for movies, actors, directors and more.",
};

export default function SearchPage() {
  return <SearchContent />;
}
