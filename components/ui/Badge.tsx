import { cn } from "@/lib/utils";
import type { ChapterStatus } from "@/lib/types";

interface BadgeProps {
  children: React.ReactNode;
  variant?: "default" | "status";
  status?: ChapterStatus;
  className?: string;
}

const STATUS_STYLES: Record<ChapterStatus, string> = {
  published: "bg-accent-soft text-accent border border-accent/20",
  draft: "bg-elevated text-text-muted border border-border",
  archived: "bg-surface text-text-muted/70 border border-border",
};

export default function Badge({
  children,
  variant = "default",
  status,
  className,
}: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center text-[11px] font-sans font-medium px-2 py-0.5 rounded-md",
        variant === "default" &&
          "bg-elevated text-text-secondary border border-border",
        variant === "status" && status && STATUS_STYLES[status],
        className
      )}
    >
      {children}
    </span>
  );
}
