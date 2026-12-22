import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { getNovelById } from "@/services/novels";
import ChapterForm from "@/components/admin/ChapterForm";
import Button from "@/components/ui/Button";

interface PageProps {
  searchParams: Promise<{ novelId?: string }>;
}

export default async function NewChapterPage({ searchParams }: PageProps) {
  const { novelId } = await searchParams;

  if (!novelId) {
    return (
      <div className="py-20 text-center bg-surface border border-border rounded-xl space-y-4">
        <h1 className="font-serif text-2xl font-medium text-text">
          No Novel Selected
        </h1>
        <p className="text-text-secondary text-sm">
          Please select a novel from the chapters list first.
        </p>
        <Link href="/admin/chapters" className="inline-block">
          <Button variant="secondary" size="sm">
            Go to Chapters
          </Button>
        </Link>
      </div>
    );
  }

  const novel = await getNovelById(novelId);

  if (!novel) {
    notFound();
  }

  return (
    <div className="space-y-6">
      <div className="space-y-2 pb-5 border-b border-border">
        <Link
          href={`/admin/chapters?novelId=${novelId}`}
          className="inline-flex items-center gap-1.5 text-xs text-text-muted hover:text-text transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to {novel.title} Chapters</span>
        </Link>
        <h1 className="font-serif text-3xl font-medium tracking-tight text-text">
          Compose Chapter
        </h1>
        <p className="text-text-secondary text-sm">
          Write and publish a new chapter for{" "}
          <span className="font-serif italic text-text">{novel.title}</span>.
        </p>
      </div>

      <div className="bg-surface border border-border rounded-xl p-6">
        <ChapterForm novelId={novelId} />
      </div>
    </div>
  );
}
