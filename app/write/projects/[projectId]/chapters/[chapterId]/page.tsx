'use client';

import React, { Suspense } from 'react';
import { useParams, useSearchParams } from 'next/navigation';
import { ChapterWriterStudio } from '@/components/chapters/ChapterWriterStudio';

function ChapterDetailInner() {
  const params = useParams();
  const searchParams = useSearchParams();
  const chapterId = (params?.chapterId as string) || '';
  const initialTab = searchParams?.get('tab') === 'outline' ? 'outline' : 'write';

  return <ChapterWriterStudio chapterId={chapterId} initialTab={initialTab} />;
}

export default function ChapterDetailPage() {
  return (
    <Suspense
      fallback={
        <div className="p-8 text-center text-xs text-[var(--ink-muted)]">
          Loading chapter editor...
        </div>
      }
    >
      <ChapterDetailInner />
    </Suspense>
  );
}
