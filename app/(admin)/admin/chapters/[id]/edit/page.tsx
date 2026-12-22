import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { getChapterById } from "@/services/chapters";
import { getNovelById } from "@/services/novels";
import ChapterForm from "@/components/admin/ChapterForm";

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function EditChapterPage({ params }: PageProps) {
  const { id } = await params;
  const chapter = await getChapterById(id);

  if (!chapter) {
    notFound();
  }

  const novel = await getNovelById(chapter.novelId);

  return (
    <div className="space-y-6">
      <div className="space-y-2 pb-5 border-b border-border">
        <Link
          href={`/admin/chapters?novelId=${chapter.novelId}`}
          className="inline-flex items-center gap-1.5 text-xs text-text-muted hover:text-text transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>
            Back to {novel?.title ? `${novel.title} Chapters` : "Chapters"}
          </span>
        </Link>
        <h1 className="font-serif text-3xl font-medium tracking-tight text-text">
          Edit Chapter {chapter.number}
        </h1>
        <p className="text-text-secondary text-sm">
          Update content and publishing status for{" "}
          <span className="font-serif italic text-text">&ldquo;{chapter.title}&rdquo;</span>.
        </p>
      </div>

      <div className="bg-surface border border-border rounded-xl p-6">
        <ChapterForm novelId={chapter.novelId} initialData={chapter} />
      </div>
    </div>
  );
}
