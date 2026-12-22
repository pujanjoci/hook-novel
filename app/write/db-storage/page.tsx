import React, { Suspense } from 'react';
import type { Metadata } from 'next';
import { DbStorageExplorer } from '@/components/db/DbStorageExplorer';

export const metadata: Metadata = {
  title: 'DB Storage',
  robots: {
    index: false,
    follow: false,
    nocache: true,
    googleBot: {
      index: false,
      follow: false,
      noimageindex: true,
      'max-video-preview': -1,
      'max-image-preview': 'none',
      'max-snippet': -1,
    },
  },
};

export default function DbStoragePage() {
  return (
    <Suspense
      fallback={
        <div className="p-8 text-center text-xs text-[var(--ink-muted)]">
          Loading database...
        </div>
      }
    >
      <DbStorageExplorer />
    </Suspense>
  );
}
