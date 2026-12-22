"use client";

import { useState } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { formatDate } from "@/lib/utils";
import type { ChapterListItem } from "@/lib/types";

type UpdateWithNovel = ChapterListItem & { novelTitle: string; novelSlug: string };

interface LatestUpdatesProps {
  updates: UpdateWithNovel[];
  perPage?: number;
}

const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;

export default function LatestUpdates({ updates, perPage = 10 }: LatestUpdatesProps) {
  const [page, setPage] = useState(0);
  const totalPages = Math.ceil(updates.length / perPage);
  const paged = updates.slice(page * perPage, (page + 1) * perPage);

  return (
    <div>
      <div className="bg-surface border border-border rounded-xl divide-y divide-border overflow-hidden">
        {paged.map((update) => {
          const publishDate = new Date(update.publishedAt || update.createdAt).getTime();
          // eslint-disable-next-line react-hooks/purity
          const isNew = Date.now() - publishDate < SEVEN_DAYS_MS;

          return (
            <Link
              key={update.id}
              href={`/novels/${update.novelSlug}/${update.number}`}
              className="group flex items-center justify-between gap-4 px-5 py-4 hover:bg-elevated/50 transition-colors"
            >
              <div className="min-w-0 flex-1 space-y-0.5">
                <div className="flex items-center gap-2">
                  <span className="font-serif text-base font-medium text-text group-hover:text-accent transition-colors truncate">
                    {update.novelTitle}
                  </span>
                  {isNew && (
                    <span className="shrink-0 bg-accent-soft text-accent text-[10px] font-medium px-1.5 py-0.5 rounded-md">
                      New
                    </span>
                  )}
                </div>
                <span className="text-xs sm:text-sm text-text-secondary group-hover:text-text transition-colors block truncate">
                  Chapter {update.number}: {update.title}
                </span>
              </div>

              <div className="flex items-center gap-3 shrink-0">
                <span className="text-xs text-text-muted tabular-nums whitespace-nowrap">
                  {formatDate(update.publishedAt || update.createdAt)}
                </span>
                <ChevronRight className="w-4 h-4 text-text-muted group-hover:text-accent transition-colors hidden sm:block" />
              </div>
            </Link>
          );
        })}
      </div>

      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-4 mt-6">
          <button
            type="button"
            onClick={() => setPage((p) => Math.max(0, p - 1))}
            disabled={page === 0}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-border bg-surface text-xs font-medium text-text-secondary hover:text-text hover:bg-elevated transition-colors disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
          >
            <ChevronLeft className="w-3.5 h-3.5" />
            <span>Previous</span>
          </button>

          <span className="text-xs text-text-muted font-mono tabular-nums">
            {page + 1} / {totalPages}
          </span>

          <button
            type="button"
            onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
            disabled={page >= totalPages - 1}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-border bg-surface text-xs font-medium text-text-secondary hover:text-text hover:bg-elevated transition-colors disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
          >
            <span>Next</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>
      )}
    </div>
  );
}
