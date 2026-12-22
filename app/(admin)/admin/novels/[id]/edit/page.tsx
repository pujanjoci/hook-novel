import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { getNovelById } from "@/services/novels";
import NovelForm from "@/components/admin/NovelForm";

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function EditNovelPage({ params }: PageProps) {
  const { id } = await params;
  const novel = await getNovelById(id);

  if (!novel) {
    notFound();
  }

  return (
    <div className="space-y-6">
      <div className="space-y-2 pb-5 border-b border-border">
        <Link
          href="/admin/novels"
          className="inline-flex items-center gap-1.5 text-xs text-text-muted hover:text-text transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Novels</span>
        </Link>
        <h1 className="font-serif text-3xl font-medium tracking-tight text-text">
          Edit Novel
        </h1>
        <p className="text-text-secondary text-sm">
          Update the metadata for{" "}
          <span className="font-serif italic text-text">&ldquo;{novel.title}&rdquo;</span>.
        </p>
      </div>

      <div className="bg-surface border border-border rounded-xl p-6">
        <NovelForm initialData={novel} />
      </div>
    </div>
  );
}
