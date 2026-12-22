import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import NovelForm from "@/components/admin/NovelForm";

export default function NewNovelPage() {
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
          Create Novel
        </h1>
        <p className="text-text-secondary text-sm">
          Add a new web novel to your Google Sheets catalog.
        </p>
      </div>

      <div className="bg-surface border border-border rounded-xl p-6">
        <NovelForm />
      </div>
    </div>
  );
}
