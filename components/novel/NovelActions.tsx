"use client";

import { useEffect, useState } from "react";
import { Bookmark, UserCheck, UserPlus } from "lucide-react";
import Button from "@/components/ui/Button";

interface NovelActionsProps {
  novelId: string;
  novelSlug: string;
  novelTitle: string;
  coverUrl: string;
  authorName: string;
}

export default function NovelActions({
  novelId,
  novelSlug,
  novelTitle,
  coverUrl,
  authorName,
}: NovelActionsProps) {
  const [isBookmarked, setIsBookmarked] = useState(false);
  const [isFollowing, setIsFollowing] = useState(false);

  useEffect(() => {
    try {
      const bookmarksStr = localStorage.getItem("hook-novel-bookmarks") || "[]";
      const bookmarks = JSON.parse(bookmarksStr);
      if (Array.isArray(bookmarks)) {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setIsBookmarked(bookmarks.some((b: { novelSlug?: string }) => b.novelSlug === novelSlug));
      }

      const followsStr = localStorage.getItem("hook-novel-follows") || "[]";
      const follows = JSON.parse(followsStr);
      if (Array.isArray(follows)) {
        setIsFollowing(follows.includes(authorName));
      }
    } catch (e) {
      console.error("Failed to read bookmarks/follows from localStorage", e);
    }
  }, [novelSlug, authorName]);

  const toggleBookmark = () => {
    try {
      const bookmarksStr = localStorage.getItem("hook-novel-bookmarks") || "[]";
      let bookmarks = JSON.parse(bookmarksStr);
      if (!Array.isArray(bookmarks)) bookmarks = [];

      if (isBookmarked) {
        bookmarks = bookmarks.filter((b: { novelSlug?: string }) => b.novelSlug !== novelSlug);
        setIsBookmarked(false);
      } else {
        bookmarks.push({
          novelId,
          novelSlug,
          novelTitle,
          coverUrl,
          authorName,
          bookmarkedAt: new Date().toISOString(),
        });
        setIsBookmarked(true);
      }
      localStorage.setItem("hook-novel-bookmarks", JSON.stringify(bookmarks));
    } catch (e) {
      console.error("Failed to update bookmarks", e);
    }
  };

  const toggleFollow = () => {
    try {
      const followsStr = localStorage.getItem("hook-novel-follows") || "[]";
      let follows = JSON.parse(followsStr);
      if (!Array.isArray(follows)) follows = [];

      if (isFollowing) {
        follows = follows.filter((name: string) => name !== authorName);
        setIsFollowing(false);
      } else {
        follows.push(authorName);
        setIsFollowing(true);
      }
      localStorage.setItem("hook-novel-follows", JSON.stringify(follows));
    } catch (e) {
      console.error("Failed to update follows", e);
    }
  };

  return (
    <div className="flex flex-wrap gap-3 items-center">
      <Button
        variant={isBookmarked ? "primary" : "secondary"}
        onClick={toggleBookmark}
        className="h-10 px-4"
      >
        <Bookmark className={`w-4 h-4 ${isBookmarked ? "fill-current" : ""}`} />
        <span>{isBookmarked ? "Bookmarked" : "Bookmark"}</span>
      </Button>

      <Button
        variant={isFollowing ? "primary" : "secondary"}
        onClick={toggleFollow}
        className="h-10 px-4"
      >
        {isFollowing ? (
          <UserCheck className="w-4 h-4" />
        ) : (
          <UserPlus className="w-4 h-4" />
        )}
        <span>{isFollowing ? "Following" : "Follow Author"}</span>
      </Button>
    </div>
  );
}
