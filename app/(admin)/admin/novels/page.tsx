import Link from "next/link";
import { Plus } from "lucide-react";
import { getAllNovels } from "@/services/novels";
import Button from "@/components/ui/Button";
import AdminNovelsTable from "@/components/admin/AdminNovelsTable";

export default async function AdminNovelsPage() {
  const result = await getAllNovels();
  const novels = Array.isArray(result) ? result : [];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-border">
        <div>
          <h1 className="font-serif text-3xl font-medium tracking-tight text-text">
            Novels
          </h1>
          <p className="text-text-secondary text-sm mt-1">
            Manage novels, genres, and visibility in your Google Sheets catalog.
          </p>
        </div>
        <Link href="/admin/novels/new" className="w-full sm:w-auto">
          <Button size="sm" className="w-full sm:w-auto">
            <Plus className="w-3.5 h-3.5" />
            <span>New Novel</span>
          </Button>
        </Link>
      </div>

      <AdminNovelsTable novels={novels} />
    </div>
  );
}
