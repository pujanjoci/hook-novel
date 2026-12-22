"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { updateChapter } from "@/services/chapters";
import type { ChapterStatus } from "@/lib/types";
import { cn } from "@/lib/utils";

interface ToggleChapterStatusButtonProps {
  chapterId: string;
  status: ChapterStatus;
}

export default function ToggleChapterStatusButton({
  chapterId,
  status,
}: ToggleChapterStatusButtonProps) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  const isPublished = status === "published";

  const handleToggle = async () => {
    setBusy(true);
    try {
      const nextStatus: ChapterStatus = isPublished ? "draft" : "published";
      await updateChapter(chapterId, { status: nextStatus });
      router.refresh();
    } catch (err) {
      console.error("Failed to toggle chapter status:", err);
      alert(
        err instanceof Error ? err.message : "Failed to update chapter status"
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <button
      type="button"
      onClick={handleToggle}
      disabled={busy}
      title={isPublished ? "Click to move to Draft" : "Click to Publish"}
      className={cn(
        "inline-flex items-center gap-1.5 text-[11px] font-medium px-2.5 py-0.5 rounded-md border capitalize transition-colors cursor-pointer disabled:opacity-60",
        isPublished
          ? "bg-accent-soft text-accent border-accent/25 hover:bg-accent/20"
          : "bg-elevated text-text-muted border-border hover:text-text hover:border-border-strong"
      )}
    >
      {busy && <Loader2 className="w-3 h-3 animate-spin" />}
      <span>{status}</span>
    </button>
  );
}
