import Link from "next/link";
import { ArrowRight, BookOpen } from "lucide-react";
import { getNovels } from "@/services/novels";
import { getLatestChapters } from "@/services/chapters";
import { getSiteSettings } from "@/lib/siteSettings";
import NovelCard from "@/components/novel/NovelCard";
import NovelCover from "@/components/novel/NovelCover";
import LatestUpdates from "@/components/novel/LatestUpdates";
import Badge from "@/components/ui/Badge";
import Button from "@/components/ui/Button";
import { formatWordCount } from "@/lib/utils";

export default async function HomePage() {
  const [allNovels, latestUpdates, settings] = await Promise.all([
    getNovels(),
    getLatestChapters(),
    getSiteSettings(),
  ]);

  const featuredNovels = Array.isArray(allNovels)
    ? allNovels.slice(0, settings.featuredLimit)
    : [];

  const spotlight =
    settings.showSpotlight && featuredNovels.length > 0
      ? featuredNovels[0]
      : null;

  return (
    <>
      {/* Editorial Spotlight */}
      {spotlight && (
        <section className="pt-10 pb-12 md:pt-14 md:pb-16">
          <div className="container-site">
            <div className="bg-surface border border-border rounded-2xl p-6 sm:p-8 lg:p-10 grid grid-cols-1 md:grid-cols-[200px_1fr] lg:grid-cols-[220px_1fr] gap-6 sm:gap-8 items-center">
              <Link
                href={`/novels/${spotlight.slug}`}
                className="relative aspect-[3/4] w-40 sm:w-48 md:w-full mx-auto md:mx-0 overflow-hidden rounded-xl border border-border bg-elevated shrink-0 group"
              >
                <NovelCover
                  coverUrl={spotlight.coverUrl}
                  title={spotlight.title}
                  author={spotlight.author}
                  priority
                  className="object-cover transition-transform duration-500 group-hover:scale-105"
                  sizes="(max-width: 768px) 192px, 220px"
                />
              </Link>

              <div className="space-y-4 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  {spotlight.genres.slice(0, 3).map((genre) => (
                    <Badge key={genre}>{genre}</Badge>
                  ))}
                </div>

                <div className="space-y-1.5">
                  <h1 className="font-serif text-3xl sm:text-4xl font-medium tracking-tight text-text leading-tight">
                    <Link
                      href={`/novels/${spotlight.slug}`}
                      className="hover:text-accent transition-colors"
                    >
                      {spotlight.title}
                    </Link>
                  </h1>
                  <p className="text-sm text-text-muted font-serif italic">
                    by {spotlight.author}
                  </p>
                </div>

                {spotlight.synopsis && (
                  <p className="text-sm sm:text-base text-text-secondary leading-relaxed line-clamp-3 max-w-2xl">
                    {spotlight.synopsis}
                  </p>
                )}

                <div className="flex flex-wrap items-center gap-4 text-xs text-text-muted tabular-nums pt-1">
                  <span>{spotlight.chapterCount} chapters</span>
                  <span aria-hidden="true">·</span>
                  <span>{formatWordCount(spotlight.wordCount)} words</span>
                </div>

                <div className="flex flex-wrap items-center gap-3 pt-2">
                  <Link href={`/novels/${spotlight.slug}/1`}>
                    <Button size="md">
                      <BookOpen className="w-4 h-4" />
                      <span>Start Reading</span>
                    </Button>
                  </Link>
                  <Link href={`/novels/${spotlight.slug}`}>
                    <Button variant="secondary" size="md">
                      <span>View Chapters</span>
                      <ArrowRight className="w-4 h-4" />
                    </Button>
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Featured Stories */}
      <section className="py-10 md:py-14">
        <div className="container-site">
          <div className="flex items-center justify-between mb-8">
            <h2 className="font-serif text-2xl font-medium tracking-tight text-text">
              Featured Stories
            </h2>
            <Link
              href="/novels"
              className="inline-flex items-center gap-1 text-sm text-text-secondary hover:text-accent transition-colors"
            >
              <span>View all</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {featuredNovels && Array.isArray(featuredNovels) && featuredNovels.length > 0 ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-x-6 gap-y-10">
              {featuredNovels.map((novel, index) => (
                <NovelCard key={novel.id} novel={novel} priority={index < 4} />
              ))}
            </div>
          ) : (
            <div className="bg-surface border border-border rounded-xl p-10 text-center">
              <p className="text-text-muted text-sm">
                No featured novels published yet.
              </p>
            </div>
          )}
        </div>
      </section>

      {/* Latest Updates */}
      <section className="py-12 md:py-16 border-t border-border bg-elevated/35">
        <div className="container-site max-w-4xl">
          <div className="flex items-center justify-between mb-8">
            <h2 className="font-serif text-2xl font-medium tracking-tight text-text">
              Latest Updates
            </h2>
            <span className="text-xs text-text-muted tabular-nums">
              {latestUpdates?.length || 0} recent
            </span>
          </div>

          {latestUpdates && Array.isArray(latestUpdates) && latestUpdates.length > 0 ? (
            <LatestUpdates updates={latestUpdates} />
          ) : (
            <div className="bg-surface border border-border rounded-xl p-10 text-center">
              <p className="text-text-muted text-sm">
                No recent chapter updates available.
              </p>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
