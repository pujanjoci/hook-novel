import Link from "next/link";
import {
  AlignLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  FileEdit,
  PenLine,
  Plus,
  Settings,
} from "lucide-react";
import { getDashboardStats } from "@/services/admin";
import { getAllNovels } from "@/services/novels";
import { getSiteSettings } from "@/lib/siteSettings";
import Button from "@/components/ui/Button";
import ToggleNovelPublishButton from "@/components/admin/ToggleNovelPublishButton";
import { formatDate, formatWordCount } from "@/lib/utils";

export default async function AdminOverviewPage() {
  const [stats, novels, settings] = await Promise.all([
    getDashboardStats(),
    getAllNovels(),
    getSiteSettings(),
  ]);

  const recentNovels = [...novels]
    .sort(
      (a, b) =>
        new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
    )
    .slice(0, 5);

  const cards = [
    {
      label: "Total Novels",
      value: (stats.novelCount ?? 0).toString(),
      icon: BookOpen,
    },
    {
      label: "Published Chapters",
      value: (stats.publishedChapters ?? 0).toString(),
      icon: CheckCircle2,
    },
    {
      label: "Draft Chapters",
      value: (stats.draftChapters ?? 0).toString(),
      icon: FileEdit,
    },
    {
      label: "Total Words",
      value: formatWordCount(stats.totalWordCount ?? 0),
      icon: AlignLeft,
    },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-border">
        <div>
          <h1 className="font-serif text-3xl font-medium tracking-tight text-text">
            Admin Overview
          </h1>
          <p className="text-text-secondary text-sm mt-1">
            Library metrics, Google Sheets catalog, and site configuration.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link href="/admin/novels/new">
            <Button size="sm">
              <Plus className="w-3.5 h-3.5" />
              <span>New Novel</span>
            </Button>
          </Link>
          <Link href="/admin/settings">
            <Button variant="secondary" size="sm">
              <Settings className="w-3.5 h-3.5" />
              <span>Settings</span>
            </Button>
          </Link>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {cards.map(({ label, value, icon: Icon }) => (
          <div
            key={label}
            className="bg-surface border border-border rounded-xl p-5 space-y-3"
          >
            <div className="flex items-center justify-between text-text-muted">
              <span className="text-xs font-medium">{label}</span>
              <Icon className="w-4 h-4 text-accent" />
            </div>
            <p className="text-2xl sm:text-3xl font-serif font-medium text-text tabular-nums">
              {value}
            </p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Novels */}
        <div className="lg:col-span-2 bg-surface border border-border rounded-xl overflow-hidden">
          <div className="px-5 py-4 border-b border-border flex items-center justify-between">
            <h2 className="font-serif text-lg font-medium text-text">
              Recent Novels
            </h2>
            <Link
              href="/admin/novels"
              className="text-xs text-accent hover:underline font-medium"
            >
              View all &rarr;
            </Link>
          </div>

          {recentNovels.length > 0 ? (
            <div className="divide-y divide-border">
              {recentNovels.map((novel) => (
                <div
                  key={novel.id}
                  className="px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-elevated/35 transition-colors"
                >
                  <div className="min-w-0 space-y-0.5">
                    <div className="flex items-center gap-2.5">
                      <span className="font-serif text-base font-medium text-text truncate">
                        {novel.title}
                      </span>
                      <ToggleNovelPublishButton
                        novelId={novel.id}
                        isPublished={novel.isPublished}
                        genres={novel.genres}
                      />
                    </div>
                    <p className="text-xs text-text-muted tabular-nums">
                      by {novel.author} · {novel.chapterCount} ch · updated{" "}
                      {formatDate(novel.updatedAt)}
                    </p>
                  </div>

                  <div className="flex items-center gap-3 text-xs shrink-0">
                    <Link
                      href={`/admin/chapters?novelId=${novel.id}`}
                      className="text-accent hover:underline font-medium"
                    >
                      Chapters
                    </Link>
                    <Link
                      href={`/admin/novels/${novel.id}/edit`}
                      className="text-text-secondary hover:text-text"
                    >
                      Edit
                    </Link>
                    <Link
                      href={`/novels/${novel.slug}`}
                      target="_blank"
                      className="text-text-secondary hover:text-text"
                    >
                      View
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="p-10 text-center text-sm text-text-muted">
              No novels in Google Sheets yet.
            </div>
          )}
        </div>

        {/* Site Configuration Summary */}
        <div className="bg-surface border border-border rounded-xl p-5 flex flex-col justify-between gap-5">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-serif text-lg font-medium text-text">
                Site Settings
              </h2>
              <Link
                href="/admin/settings"
                className="text-xs text-accent hover:underline font-medium"
              >
                Configure
              </Link>
            </div>

            <dl className="space-y-2.5 text-xs">
              <div className="flex items-center justify-between gap-2">
                <dt className="text-text-muted">Brand Name</dt>
                <dd className="font-medium text-text">{settings.siteName}</dd>
              </div>
              <div className="flex items-center justify-between gap-2">
                <dt className="text-text-muted">Homepage Spotlight</dt>
                <dd className="font-medium text-text">
                  {settings.showSpotlight ? "Enabled" : "Hidden"}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-2">
                <dt className="text-text-muted">Featured Limit</dt>
                <dd className="font-medium text-text tabular-nums">
                  {settings.featuredLimit} novels
                </dd>
              </div>
              <div className="flex items-center justify-between gap-2">
                <dt className="text-text-muted">Header Write Link</dt>
                <dd className="font-medium text-text">
                  {settings.showWriteLinkInHeader ? "Visible" : "Hidden"}
                </dd>
              </div>
            </dl>
          </div>

          <Link href="/admin/settings" className="block">
            <Button variant="secondary" size="sm" className="w-full">
              <Settings className="w-3.5 h-3.5" />
              <span>Open Admin Settings</span>
            </Button>
          </Link>
        </div>
      </div>

      {/* Writer Studio Handoff */}
      <div className="bg-surface border border-border rounded-xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
        <div className="space-y-1.5">
          <h2 className="font-serif text-xl font-medium text-text flex items-center gap-2">
            <PenLine className="w-4.5 h-4.5 text-accent" />
            <span>Writer Studio</span>
          </h2>
          <p className="text-text-secondary text-sm max-w-xl">
            Draft chapters, organize characters and story arcs in browser localStorage, and publish directly to Google Sheets.
          </p>
        </div>

        <Link href="/write" className="shrink-0">
          <Button size="md">
            <span>Open Writer Studio</span>
            <ArrowRight className="w-4 h-4" />
          </Button>
        </Link>
      </div>
    </div>
  );
}
