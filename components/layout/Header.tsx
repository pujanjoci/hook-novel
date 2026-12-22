"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BookMarked,
  BookOpen,
  Bookmark,
  Home,
  Moon,
  PenLine,
  Sun,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useReader } from "@/hooks/useReader";

const NAV_LINKS = [
  { href: "/", label: "Home", icon: Home },
  { href: "/novels", label: "Novels", icon: BookOpen },
  { href: "/library", label: "Library", icon: Bookmark },
] as const;

interface HeaderProps {
  siteName?: string;
  showWriteLink?: boolean;
}

export default function Header({
  siteName = "hooknovel",
  showWriteLink = true,
}: HeaderProps) {
  const pathname = usePathname();
  const { darkMode, toggleDarkMode, isMounted } = useReader();

  return (
    <>
      <header className="border-b border-border bg-bg/92 backdrop-blur-md sticky top-0 z-40">
        <div className="container-site flex items-center justify-between h-15 gap-4">
          <Link
            href="/"
            className="inline-flex items-center gap-2 font-serif text-xl font-medium tracking-tight text-text hover:text-accent transition-colors shrink-0"
            aria-label={`${siteName} home`}
          >
            <BookMarked className="w-5 h-5 text-accent shrink-0" />
            <span>{siteName}</span>
          </Link>

          <div className="flex items-center gap-2 sm:gap-3">
            <nav aria-label="Main navigation" className="hidden md:block">
              <ul className="flex items-center gap-1 list-none m-0 p-0">
                {NAV_LINKS.map(({ href, label }) => {
                  const isActive =
                    href === "/"
                      ? pathname === "/"
                      : pathname.startsWith(href);

                  return (
                    <li key={href}>
                      <Link
                        href={href}
                        className={cn(
                          "px-3 py-1.5 rounded-lg text-sm transition-colors",
                          isActive
                            ? "bg-elevated text-text font-medium"
                            : "text-text-secondary hover:text-text hover:bg-elevated/60"
                        )}
                      >
                        {label}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </nav>

            {showWriteLink && (
              <Link
                href="/write"
                className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-border bg-surface hover:bg-elevated hover:border-border-strong text-xs font-medium text-text transition-colors"
              >
                <PenLine className="w-3.5 h-3.5 text-accent" />
                <span>Write</span>
              </Link>
            )}

            <button
              type="button"
              onClick={toggleDarkMode}
              className="w-9 h-9 flex items-center justify-center rounded-lg border border-border bg-surface text-text-secondary hover:text-text hover:bg-elevated transition-colors cursor-pointer"
              aria-label="Toggle dark mode"
            >
              {isMounted && darkMode ? (
                <Sun className="w-4 h-4" />
              ) : (
                <Moon className="w-4 h-4" />
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Bottom Navigation Bar */}
      <nav
        className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-bg/95 backdrop-blur-md border-t border-border pb-safe"
        aria-label="Mobile navigation"
      >
        <ul className="flex items-center justify-around h-16 m-0 p-0 list-none">
          {NAV_LINKS.map(({ href, label, icon: Icon }) => {
            const isActive =
              href === "/" ? pathname === "/" : pathname.startsWith(href);

            return (
              <li key={href} className="flex-1">
                <Link
                  href={href}
                  className={cn(
                    "flex flex-col items-center justify-center w-full h-full gap-1 transition-colors",
                    isActive
                      ? "text-accent font-medium"
                      : "text-text-muted hover:text-text"
                  )}
                >
                  <Icon className="w-5 h-5" />
                  <span className="text-[11px]">{label}</span>
                </Link>
              </li>
            );
          })}
          {showWriteLink && (
            <li className="flex-1">
              <Link
                href="/write"
                className={cn(
                  "flex flex-col items-center justify-center w-full h-full gap-1 transition-colors",
                  pathname.startsWith("/write")
                    ? "text-accent font-medium"
                    : "text-text-muted hover:text-text"
                )}
              >
                <PenLine className="w-5 h-5" />
                <span className="text-[11px]">Write</span>
              </Link>
            </li>
          )}
        </ul>
      </nav>
    </>
  );
}
