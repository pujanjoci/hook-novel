import React from "react";
import Skeleton from "@/components/ui/Skeleton";

export default function PublicLoading() {
  return (
    <div className="container-site py-16 space-y-12">
      {/* Title & Subtitle Skeletons */}
      <div className="space-y-3">
        <Skeleton className="h-8 w-48 sm:w-64" />
        <Skeleton className="h-4 w-72 sm:w-96" />
      </div>

      {/* Grid of Cards Skeleton */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="space-y-3">
            {/* Book Cover Aspect Ratio */}
            <Skeleton className="aspect-[2/3] w-full rounded-sm" />
            <Skeleton className="h-4 w-3/4" />
            <Skeleton className="h-3 w-1/2" />
          </div>
        ))}
      </div>
    </div>
  );
}
