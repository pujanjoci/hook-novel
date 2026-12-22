import Link from "next/link";
import { BookMarked } from "lucide-react";

interface FooterProps {
  siteName?: string;
  contactEmail?: string;
}

export default function Footer({
  siteName = "hooknovel",
  contactEmail = "hello@hooknovel.com",
}: FooterProps) {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="border-t border-border bg-surface/50 mt-auto">
      <div className="container-site py-8 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-2.5 text-sm text-text-muted">
          <BookMarked className="w-4 h-4 text-accent" />
          <span className="font-serif font-medium text-text">{siteName}</span>
          <span aria-hidden="true">·</span>
          <span>{currentYear}</span>
        </div>

        <nav aria-label="Footer navigation">
          <ul className="flex flex-wrap items-center gap-5 list-none m-0 p-0 text-xs text-text-secondary">
            <li>
              <Link href="/novels" className="hover:text-text transition-colors">
                Browse Novels
              </Link>
            </li>
            <li>
              <Link href="/library" className="hover:text-text transition-colors">
                My Library
              </Link>
            </li>
            <li>
              <Link href="/write" className="hover:text-text transition-colors">
                Writer Studio
              </Link>
            </li>
            <li>
              <Link href="/admin" className="hover:text-text transition-colors">
                Admin
              </Link>
            </li>
            {contactEmail && (
              <li>
                <a
                  href={`mailto:${contactEmail}`}
                  className="hover:text-text transition-colors"
                >
                  Contact
                </a>
              </li>
            )}
          </ul>
        </nav>
      </div>
    </footer>
  );
}
