"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ArrowLeft,
  BookMarked,
  BookOpen,
  FileText,
  LayoutDashboard,
  Menu,
  Moon,
  PenLine,
  Settings,
  Sun,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useReader } from "@/hooks/useReader";

const ADMIN_NAV = [
  { href: "/admin", label: "Overview", icon: LayoutDashboard },
  { href: "/admin/novels", label: "Novels", icon: BookOpen },
  { href: "/admin/chapters", label: "Chapters", icon: FileText },
  { href: "/admin/settings", label: "Settings", icon: Settings },
] as const;

export default function AdminShell({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const { darkMode, toggleDarkMode, isMounted } = useReader();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [prevPathname, setPrevPathname] = useState(pathname);

  if (prevPathname !== pathname) {
    setPrevPathname(pathname);
    setIsSidebarOpen(false);
  }

  return (
    <div className="flex min-h-screen bg-bg text-text">
      {/* Mobile Header */}
      <div className="lg:hidden fixed top-0 left-0 right-0 h-14 bg-surface border-b border-border px-4 flex items-center justify-between z-30">
        <Link
          href="/"
          className="inline-flex items-center gap-2 font-serif text-lg font-medium tracking-tight text-text"
        >
          <BookMarked className="w-4.5 h-4.5 text-accent" />
          <span>hooknovel</span>
          <span className="text-[10px] font-sans font-medium px-1.5 py-0.5 rounded-md bg-accent-soft text-accent">
            Admin
          </span>
        </Link>
        <button
          type="button"
          onClick={() => setIsSidebarOpen(!isSidebarOpen)}
          className="p-2 rounded-lg text-text-secondary hover:text-text hover:bg-elevated transition-colors cursor-pointer"
          aria-label="Toggle Navigation"
        >
          {isSidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Mobile Backdrop */}
      {isSidebarOpen && (
        <div
          className="lg:hidden fixed inset-0 bg-black/45 backdrop-blur-[1px] z-40"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={cn(
          "fixed inset-y-0 left-0 w-64 lg:w-60 shrink-0 border-r border-border bg-surface z-50 flex flex-col transform transition-transform duration-200 lg:relative lg:translate-x-0",
          isSidebarOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        <div className="px-5 h-15 border-b border-border flex items-center justify-between shrink-0">
          <Link
            href="/"
            className="inline-flex items-center gap-2 font-serif text-lg font-medium tracking-tight text-text"
            aria-label="Return to public site"
          >
            <BookMarked className="w-4.5 h-4.5 text-accent" />
            <span>hooknovel</span>
          </Link>
          <span className="text-[11px] font-medium px-2 py-0.5 rounded-md bg-accent-soft text-accent">
            Admin
          </span>
        </div>

        <nav aria-label="Admin navigation" className="p-3 flex-1 space-y-1">
          {ADMIN_NAV.map(({ href, label, icon: Icon }) => {
            const isActive =
              href === "/admin"
                ? pathname === "/admin"
                : pathname.startsWith(href);

            return (
              <Link
                key={href}
                href={href}
                className={cn(
                  "flex items-center gap-2.5 px-3 py-2 text-sm rounded-lg transition-colors",
                  isActive
                    ? "bg-accent-soft text-accent font-medium"
                    : "text-text-secondary hover:text-text hover:bg-elevated"
                )}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="p-3 border-t border-border space-y-1.5 shrink-0">
          <Link
            href="/write"
            className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium text-accent bg-accent-soft/60 hover:bg-accent-soft transition-colors"
          >
            <PenLine className="w-3.5 h-3.5 shrink-0" />
            <span>Open Writer Studio</span>
          </Link>

          <div className="flex items-center justify-between gap-2 pt-1">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs text-text-secondary hover:text-text hover:bg-elevated transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Public Site</span>
            </Link>

            <button
              type="button"
              onClick={toggleDarkMode}
              className="p-1.5 rounded-lg border border-border bg-bg text-text-secondary hover:text-text hover:bg-elevated transition-colors cursor-pointer"
              aria-label="Toggle dark mode"
            >
              {isMounted && darkMode ? (
                <Sun className="w-3.5 h-3.5" />
              ) : (
                <Moon className="w-3.5 h-3.5" />
              )}
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 min-w-0 pt-14 lg:pt-0">
        <div className="p-5 sm:p-8 max-w-5xl mx-auto">{children}</div>
      </main>
    </div>
  );
}
