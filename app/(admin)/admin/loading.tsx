import React from "react";
import Skeleton from "@/components/ui/Skeleton";

export default function DashboardLoading() {
  return (
    <div className="space-y-10">
      {/* Title skeleton */}
      <div className="space-y-2">
        <Skeleton className="h-8 w-40" />
        <Skeleton className="h-4 w-72" />
      </div>

      {/* Grid of 4 stat cards skeleton */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="border border-border/50 rounded-md p-6 space-y-3 bg-surface/30">
            <Skeleton className="h-3 w-24" />
            <Skeleton className="h-8 w-16" />
          </div>
        ))}
      </div>

      {/* Bottom panel skeleton */}
      <div className="border border-border/50 border-dashed rounded-md p-12 flex flex-col items-center">
        <Skeleton className="h-4 w-72" />
      </div>
    </div>
  );
}
