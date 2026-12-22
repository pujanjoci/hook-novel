import type { Metadata } from 'next';
import { Geist, Geist_Mono, Newsreader } from 'next/font/google';
import { Suspense } from 'react';
import './writer-studio.css';
import { ProjectProvider } from '@/lib/context/ProjectContext';
import { AppLayout } from '@/components/layout/AppLayout';

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
});

const geistMono = Geist_Mono({
  variable: '--font-geist-mono',
  subsets: ['latin'],
});

const newsreader = Newsreader({
  variable: '--font-newsreader',
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  style: ['normal', 'italic'],
});

export const metadata: Metadata = {
  title: 'Writer Studio — hooknovel',
  description:
    'Write chapters across multiple novels, manage story arcs, characters, tier systems, worldbuilding, and publish to Google Sheets.',
  robots: {
    index: false,
    follow: false,
  },
};

export default function AdminWriterLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div
      className={`${geistSans.variable} ${geistMono.variable} ${newsreader.variable} writer-studio min-h-screen bg-[var(--bg-canvas)] text-[var(--ink-primary)]`}
    >
      <Suspense
        fallback={
          <div className="min-h-screen bg-[var(--bg-canvas)] flex items-center justify-center text-[var(--ink-muted)] text-sm">
            Loading Writer Studio...
          </div>
        }
      >
        <ProjectProvider>
          <AppLayout>{children}</AppLayout>
        </ProjectProvider>
      </Suspense>
    </div>
  );
}
