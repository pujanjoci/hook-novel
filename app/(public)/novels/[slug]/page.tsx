import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight } from "lucide-react";
import { getNovelBySlug } from "@/services/novels";
import Badge from "@/components/ui/Badge";
import NovelReadButton from "@/components/novel/NovelReadButton";
import NovelActions from "@/components/novel/NovelActions";
import NovelCover from "@/components/novel/NovelCover";
import { formatDate, formatWordCount } from "@/lib/utils";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata(
  { params }: PageProps
): Promise<Metadata> {
  const { slug } = await params;
  const novel = await getNovelBySlug(slug);

  if (!novel) return { title: "Novel Not Found" };

  return {
    title: novel.title,
    description: novel.synopsis
      ? novel.synopsis.slice(0, 160)
      : "Read this novel on hooknovel.",
    openGraph: {
      images: novel.coverUrl ? [novel.coverUrl] : [],
    },
  };
}

export default async function NovelDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const novel = await getNovelBySlug(slug);

  if (!novel) {
    notFound();
  }

  const chapters = [...(novel.chapters || [])].sort(
    (a, b) => a.number - b.number
  );
  const firstChapter = chapters.find((c) => c.number === 1) || chapters[0];

  return (
    <article className="py-12 md:py-16">
      <div className="container-site space-y-16">
        <div className="flex flex-col md:flex-row gap-10 lg:gap-14 items-start">
          {/* Cover */}
          <div className="w-48 sm:w-56 md:w-64 shrink-0 mx-auto md:mx-0">
            <div className="relative aspect-[3/4] overflow-hidden bg-surface rounded-xl border border-border shadow-sm">
              <NovelCover
                coverUrl={novel.coverUrl}
                title={novel.title}
                author={novel.author}
                priority
                className="object-cover"
                sizes="(max-width: 768px) 224px, 256px"
              />
            </div>
          </div>

          {/* Metadata & Synopsis */}
          <div className="flex-1 min-w-0 space-y-6">
            <header className="space-y-4">
              {novel.genres && novel.genres.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {novel.genres.map((genre) => (
                    <Badge key={genre}>{genre}</Badge>
                  ))}
                </div>
              )}

              <div className="space-y-1.5">
                <h1 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-medium leading-tight tracking-tight text-text">
                  {novel.title}
                </h1>
                <p className="text-base sm:text-lg text-text-muted font-serif italic">
                  by {novel.author}
                </p>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-4 rounded-xl bg-surface border border-border text-sm">
                <div>
                  <span className="text-xs text-text-muted block">Status</span>
                  <span className="font-medium text-text">
                    {novel.isPublished ? "Ongoing" : "Draft"}
                  </span>
                </div>
                <div>
                  <span className="text-xs text-text-muted block">Words</span>
                  <span className="font-medium text-text tabular-nums">
                    {formatWordCount(novel.wordCount)}
                  </span>
                </div>
                <div>
                  <span className="text-xs text-text-muted block">Chapters</span>
                  <span className="font-medium text-text tabular-nums">
                    {chapters.length}
                  </span>
                </div>
                <div>
                  <span className="text-xs text-text-muted block">Updated</span>
                  <span className="font-medium text-text tabular-nums">
                    {formatDate(novel.updatedAt)}
                  </span>
                </div>
              </div>
            </header>

            <div className="space-y-6">
              <div className="max-w-2xl text-sm sm:text-base leading-relaxed text-text-secondary">
                <p className="whitespace-pre-line">{novel.synopsis}</p>
              </div>

              <div className="flex flex-wrap gap-3 items-center">
                {firstChapter && (
                  <NovelReadButton
                    novelSlug={novel.slug}
                    firstChapterNumber={firstChapter.number}
                  />
                )}
                <NovelActions
                  novelId={novel.id}
                  novelSlug={novel.slug}
                  novelTitle={novel.title}
                  coverUrl={novel.coverUrl}
                  authorName={novel.author}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Contents */}
        <section className="max-w-4xl space-y-5">
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-2xl font-medium tracking-tight text-text">
              Contents
            </h2>
            <span className="text-xs text-text-muted tabular-nums">
              {chapters.length} {chapters.length === 1 ? "chapter" : "chapters"}
            </span>
          </div>

          <div className="bg-surface border border-border rounded-xl divide-y divide-border overflow-hidden">
            {chapters.length > 0 ? (
              chapters.map((chapter) => (
                <Link
                  key={chapter.id}
                  href={`/novels/${novel.slug}/${chapter.number}`}
                  className="group flex items-center justify-between gap-4 px-5 py-4 hover:bg-elevated/50 transition-colors"
                >
                  <div className="flex items-baseline gap-3.5 min-w-0">
                    <span className="text-xs font-mono tabular-nums text-text-muted group-hover:text-accent shrink-0">
                      {String(chapter.number).padStart(2, "0")}
                    </span>
                    <span className="font-serif text-base sm:text-lg text-text group-hover:text-accent transition-colors truncate">
                      {chapter.title}
                    </span>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    {chapter.status === "draft" && (
                      <Badge variant="status" status="draft">
                        Draft
                      </Badge>
                    )}
                    {chapter.wordCount > 0 && (
                      <span className="text-xs text-text-muted tabular-nums hidden sm:inline">
                        {chapter.wordCount.toLocaleString()}w
                      </span>
                    )}
                    <span className="text-xs text-text-muted tabular-nums">
                      {formatDate(chapter.publishedAt || chapter.createdAt)}
                    </span>
                    <ChevronRight className="w-4 h-4 text-text-muted group-hover:text-accent transition-colors hidden sm:block" />
                  </div>
                </Link>
              ))
            ) : (
              <div className="p-12 text-center">
                <p className="text-text-muted text-sm">
                  No chapters published yet.
                </p>
              </div>
            )}
          </div>
        </section>
      </div>
    </article>
  );
}
