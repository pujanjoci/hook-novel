import type { Metadata } from "next";
import { getNovels } from "@/services/novels";
import NovelSearchLibrary from "@/components/novel/NovelSearchLibrary";

export const metadata: Metadata = {
  title: "Browse Novels",
  description: "Explore our collection of serialized web novels.",
};

export default async function NovelsPage() {
  const novels = await getNovels();

  const allGenres =
    novels && Array.isArray(novels)
      ? Array.from(new Set(novels.flatMap((n) => n.genres || []))).sort()
      : [];

  return (
    <section className="py-12 md:py-16">
      <div className="container-site">
        <header className="mb-10 space-y-2">
          <h1 className="font-serif text-3xl md:text-4xl font-medium tracking-tight text-text">
            Browse Novels
          </h1>
          <p className="text-text-secondary text-sm md:text-base max-w-2xl">
            Search serialized stories or filter by genre, your bookmarks, and followed authors.
          </p>
        </header>

        <NovelSearchLibrary initialNovels={novels} allGenres={allGenres} />
      </div>
    </section>
  );
}
