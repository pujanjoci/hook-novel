import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getChapter, getAllChapters, getChapterById } from "@/services/chapters";
import { getNovelBySlug } from "@/services/novels";
import ReaderShell from "@/components/reader/ReaderShell";
import ReaderContent from "@/components/reader/ReaderContent";
import Badge from "@/components/ui/Badge";
import ReadingHistoryTracker from "@/components/reader/ReadingHistoryTracker";

interface PageProps {
  params: Promise<{ slug: string; chapter: string }>;
}

export async function generateMetadata(
  { params }: PageProps
): Promise<Metadata> {
  const { slug, chapter: chapterNum } = await params;
  const num = parseInt(chapterNum, 10);

  let chapter = await getChapter(slug, num);

  if (!chapter) {
    const novel = await getNovelBySlug(slug);
    if (novel) {
      const allChapters = await getAllChapters(novel.id);
      const targetMeta = allChapters.find((c) => c.number === num);
      if (targetMeta) {
        chapter = await getChapterById(targetMeta.id);
      }
    }
  }

  if (!chapter) return { title: "Chapter Not Found" };

  return {
    title: `Chapter ${chapter.number}: ${chapter.title}`,
  };
}

export default async function ChapterReaderPage({ params }: PageProps) {
  const { slug, chapter: chapterNum } = await params;
  const num = parseInt(chapterNum, 10);

  const novel = await getNovelBySlug(slug);
  if (!novel) {
    notFound();
  }

  let chapter = await getChapter(slug, num);
  if (!chapter) {
    const allChapters = await getAllChapters(novel.id);
    const targetMeta = allChapters.find((c) => c.number === num);
    if (targetMeta) {
      chapter = await getChapterById(targetMeta.id);
    }
  }

  if (!chapter) {
    notFound();
  }

  const chaptersList = [...(novel.chapters || [])].sort(
    (a, b) => a.number - b.number
  );
  const currentIndex = chaptersList.findIndex((c) => c.number === num);
  const prevChapter = currentIndex > 0 ? chaptersList[currentIndex - 1] : null;
  const nextChapter =
    currentIndex >= 0 && currentIndex < chaptersList.length - 1
      ? chaptersList[currentIndex + 1]
      : null;

  const readingMinutes = Math.max(1, Math.ceil((chapter.wordCount || 0) / 250));

  return (
    <>
      <ReadingHistoryTracker
        novelSlug={novel.slug}
        novelTitle={novel.title}
        chapterNumber={chapter.number}
        chapterTitle={chapter.title}
      />

      <ReaderShell
        novelSlug={novel.slug}
        novelTitle={novel.title}
        author={novel.author}
        currentChapterNumber={chapter.number}
        chapters={chaptersList}
        prevChapter={prevChapter}
        nextChapter={nextChapter}
      >
        <article>
          <header className="mb-10 pb-8 border-b border-[var(--reader-border)] text-center space-y-3">
            <div className="flex flex-wrap items-center justify-center gap-2 text-xs text-[var(--reader-ink-muted)] tabular-nums">
              <span>Chapter {chapter.number}</span>
              <span aria-hidden="true">·</span>
              <span>{(chapter.wordCount || 0).toLocaleString()} words</span>
              <span aria-hidden="true">·</span>
              <span>~{readingMinutes} min read</span>
              {chapter.status !== "published" && (
                <Badge
                  variant="status"
                  status={chapter.status as "draft" | "published" | "archived"}
                  className="text-[10px]"
                >
                  {chapter.status} Preview
                </Badge>
              )}
            </div>

            <h1 className="font-serif text-3xl sm:text-4xl leading-tight tracking-tight text-[var(--reader-ink)] text-balance">
              {chapter.title}
            </h1>
          </header>

          <ReaderContent content={chapter.content} />
        </article>
      </ReaderShell>
    </>
  );
}
