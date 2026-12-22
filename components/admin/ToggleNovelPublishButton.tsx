"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { updateNovel } from "@/services/novels";
import { cn } from "@/lib/utils";

interface ToggleNovelPublishButtonProps {
  novelId: string;
  isPublished: boolean;
  genres: string[];
}

export default function ToggleNovelPublishButton({
  novelId,
  isPublished,
  genres,
}: ToggleNovelPublishButtonProps) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  const handleToggle = async () => {
    setBusy(true);
    try {
      await updateNovel(novelId, {
        isPublished: !isPublished,
        // Always include genres array to avoid Code.gs updateNovel array corruption
        genres: Array.isArray(genres) ? genres : [],
      });
      router.refresh();
    } catch (err) {
      console.error("Failed to toggle novel status:", err);
      alert(
        err instanceof Error ? err.message : "Failed to update novel status"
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
      title={isPublished ? "Click to set as Draft" : "Click to Publish"}
      className={cn(
        "inline-flex items-center gap-1.5 text-[11px] font-medium px-2.5 py-0.5 rounded-md border transition-colors cursor-pointer disabled:opacity-60",
        isPublished
          ? "bg-accent-soft text-accent border-accent/25 hover:bg-accent/20"
          : "bg-elevated text-text-muted border-border hover:text-text hover:border-border-strong"
      )}
    >
      {busy && <Loader2 className="w-3 h-3 animate-spin" />}
      <span>{isPublished ? "Published" : "Draft"}</span>
    </button>
  );
}
