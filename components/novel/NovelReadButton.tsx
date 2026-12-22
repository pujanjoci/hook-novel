"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { BookOpen } from "lucide-react";
import Button from "@/components/ui/Button";

interface NovelReadButtonProps {
  novelSlug: string;
  firstChapterNumber: number;
}

export default function NovelReadButton({
  novelSlug,
  firstChapterNumber,
}: NovelReadButtonProps) {
  const [lastReadChapter, setLastReadChapter] = useState<number | null>(null);

  useEffect(() => {
    try {
      const historyStr = localStorage.getItem("hook-novel-history");
      if (historyStr) {
        const history = JSON.parse(historyStr);
        if (Array.isArray(history)) {
          const entry = history.find((h: { novelSlug?: string }) => h.novelSlug === novelSlug);
          if (entry && typeof entry.chapterNumber === "number") {
            // eslint-disable-next-line react-hooks/set-state-in-effect
            setLastReadChapter(entry.chapterNumber);
          }
        }
      }
    } catch (e) {
      console.error("Failed to read reading history from localStorage", e);
    }
  }, [novelSlug]);

  const targetChapter = lastReadChapter !== null ? lastReadChapter : firstChapterNumber;
  const label =
    lastReadChapter !== null
      ? `Continue Reading (Ch. ${lastReadChapter})`
      : "Start Reading";

  return (
    <Link href={`/novels/${novelSlug}/${targetChapter}`}>
      <Button size="lg" className="px-6 h-10">
        <BookOpen className="w-4 h-4" />
        <span>{label}</span>
      </Button>
    </Link>
  );
}
