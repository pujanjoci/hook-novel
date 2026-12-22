'use client';

import React from 'react';
import { Chapter } from '@/types/novel';
import { getChapterSyncState } from '@/lib/sheets/client';

interface SheetSyncBadgeProps {
  chapter: Chapter;
  compact?: boolean;
}

export function SheetSyncBadge({ chapter, compact = false }: SheetSyncBadgeProps) {
  const state = getChapterSyncState(chapter);

  const config: Record<
    typeof state,
    { label: string; dotClass: string; badgeClass: string }
  > = {
    local: {
      label: compact ? 'Local' : 'Local only',
      dotClass: 'bg-[var(--ink-muted)]',
      badgeClass:
        'bg-[var(--bg-elevated)] text-[var(--ink-muted)] border-[var(--border-subtle)]',
    },
    unsynced: {
      label: 'Unsynced',
      dotClass: 'bg-[var(--status-drafting)]',
      badgeClass:
        'bg-[var(--bg-elevated)] text-[var(--status-drafting)] border-[var(--status-drafting)]/40',
    },
    draft: {
      label: compact ? 'Draft' : 'Sheet draft',
      dotClass: 'bg-[var(--status-drafting)]',
      badgeClass:
        'bg-[var(--bg-elevated)] text-[var(--ink-secondary)] border-[var(--border-subtle)]',
    },
    published: {
      label: 'Published',
      dotClass: 'bg-[var(--status-done)]',
      badgeClass:
        'bg-[var(--accent-soft)] text-[var(--status-done)] border-[var(--status-done)]/30',
    },
    archived: {
      label: 'Archived',
      dotClass: 'bg-[var(--ink-muted)]',
      badgeClass:
        'bg-[var(--bg-elevated)] text-[var(--ink-muted)] border-[var(--border-subtle)]',
    },
  };

  const current = config[state];

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md border text-[10px] font-medium whitespace-nowrap ${current.badgeClass}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${current.dotClass}`} />
      <span>{current.label}</span>
    </span>
  );
}
