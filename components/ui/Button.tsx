import { cn } from "@/lib/utils";
import type { ButtonHTMLAttributes } from "react";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "ghost";
  size?: "sm" | "md" | "lg";
}

export default function Button({
  variant = "primary",
  size = "md",
  className,
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      className={cn(
        "inline-flex items-center justify-center gap-2 font-sans font-medium transition-colors rounded-lg cursor-pointer",
        "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
        "disabled:opacity-50 disabled:cursor-not-allowed",
        variant === "primary" &&
          "bg-accent text-accent-ink hover:bg-accent-hover",
        variant === "secondary" &&
          "bg-surface border border-border text-text hover:bg-elevated hover:border-border-strong",
        variant === "ghost" &&
          "text-text-secondary hover:text-text hover:bg-elevated",
        size === "sm" && "text-xs px-3 py-1.5",
        size === "md" && "text-sm px-4 py-2",
        size === "lg" && "text-sm px-5 py-2.5",
        className
      )}
      {...props}
    >
      {children}
    </button>
  );
}
