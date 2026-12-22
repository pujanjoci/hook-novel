"use client";

import { useEffect } from "react";

interface ReadingHistoryTrackerProps {
  novelSlug: string;
  novelTitle: string;
  chapterNumber: number;
  chapterTitle: string;
}

export default function ReadingHistoryTracker({
  novelSlug,
  novelTitle,
  chapterNumber,
  chapterTitle,
}: ReadingHistoryTrackerProps) {
  useEffect(() => {
    try {
      const historyStr = localStorage.getItem("hook-novel-history") || "[]";
      let history = JSON.parse(historyStr);
      if (!Array.isArray(history)) history = [];

      // Filter out any existing progress entry for this specific novel
      history = history.filter((h: any) => h.novelSlug !== novelSlug);

      // Push new reading marker to the front of history list
      history.unshift({
        novelSlug,
        novelTitle,
        chapterNumber,
        chapterTitle,
        readAt: new Date().toISOString(),
      });

      // Maintain a maximum list of 10 items to prevent storage bloat
      const slicedHistory = history.slice(0, 10);
      localStorage.setItem("hook-novel-history", JSON.stringify(slicedHistory));
    } catch (e) {
      console.error("Failed to update reading history in localStorage", e);
    }
  }, [novelSlug, novelTitle, chapterNumber, chapterTitle]);

  return null;
}
