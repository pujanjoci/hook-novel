"use client";

import { useState } from "react";
import Image from "next/image";

interface NovelCoverProps {
  coverUrl?: string;
  title: string;
  author?: string;
  priority?: boolean;
  sizes?: string;
  className?: string;
}

function isValidCoverUrl(url?: string): url is string {
  if (!url) return false;
  const trimmed = url.trim();
  return /^https?:\/\//i.test(trimmed) || trimmed.startsWith("/");
}

export default function NovelCover({
  coverUrl,
  title,
  author,
  priority,
  sizes,
  className = "object-cover",
}: NovelCoverProps) {
  const [failed, setFailed] = useState(false);

  if (!isValidCoverUrl(coverUrl) || failed) {
    return (
      <div className="absolute inset-0 flex flex-col items-center justify-center p-5 text-center bg-surface">
        <span className="text-[10px] uppercase tracking-[0.2em] text-text-muted mb-2">
          hooknovel
        </span>
        <span className="font-serif text-base sm:text-lg leading-snug text-text line-clamp-3">
          {title}
        </span>
        {author && (
          <span className="text-xs text-text-muted italic font-serif mt-2 truncate max-w-full">
            {author}
          </span>
        )}
      </div>
    );
  }

  return (
    <Image
      src={coverUrl}
      alt={title}
      fill
      priority={priority}
      sizes={sizes}
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
