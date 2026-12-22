import Link from "next/link";
import { Plus } from "lucide-react";
import { getAllNovels } from "@/services/novels";
import { getAllChapters } from "@/services/chapters";
import Button from "@/components/ui/Button";
import NovelSelector from "@/components/admin/NovelSelector";
import AdminChaptersTable from "@/components/admin/AdminChaptersTable";

interface PageProps {
  searchParams: Promise<{ novelId?: string }>;
}

export default async function AdminChaptersPage({ searchParams }: PageProps) {
  const { novelId } = await searchParams;
  const result = await getAllNovels();
  const novels = Array.isArray(result) ? result : [];

  const selectedNovel = novelId
    ? novels.find((n) => n.id === novelId)
    : novels.length > 0
    ? novels[0]
    : null;

  const chaptersResult = selectedNovel
    ? await getAllChapters(selectedNovel.id)
    : [];

  const chapters = Array.isArray(chaptersResult) ? chaptersResult : [];

  return (
    <div className="space-y-6">
      <div className="flex flex-col xl:flex-row xl:items-end justify-between gap-4 pb-5 border-b border-border">
        <div>
          <h1 className="font-serif text-3xl font-medium tracking-tight text-text">
            Chapters
          </h1>
          <p className="text-text-secondary text-sm mt-1">
            {selectedNovel
              ? `Managing chapters for "${selectedNovel.title}"`
              : "Select a novel to manage its chapters."}
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <div className="w-full sm:w-64">
            <NovelSelector novels={novels} selectedId={selectedNovel?.id} />
          </div>

          {selectedNovel && (
            <Link
              href={`/admin/chapters/new?novelId=${selectedNovel.id}`}
              className="w-full sm:w-auto"
            >
              <Button size="sm" className="w-full sm:w-auto">
                <Plus className="w-3.5 h-3.5" />
                <span>New Chapter</span>
              </Button>
            </Link>
          )}
        </div>
      </div>

      <AdminChaptersTable
        chapters={chapters}
        novelSlug={selectedNovel?.slug}
        hasSelectedNovel={Boolean(selectedNovel)}
      />
    </div>
  );
}
