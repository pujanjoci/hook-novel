import Link from "next/link";
import type { Novel } from "@/lib/types";
import Badge from "@/components/ui/Badge";
import NovelCover from "@/components/novel/NovelCover";

interface NovelCardProps {
  novel: Novel;
  priority?: boolean;
}

const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;

export default function NovelCard({ novel, priority }: NovelCardProps) {
  // eslint-disable-next-line react-hooks/purity
  const isNewUpdate =
    novel.chapterCount > 0 &&
    Date.now() - new Date(novel.updatedAt).getTime() < SEVEN_DAYS_MS;

  return (
    <Link
      href={`/novels/${novel.slug}`}
      className="group block space-y-3 focus:outline-none"
    >
      <div className="relative aspect-[3/4] overflow-hidden bg-surface rounded-xl border border-border transition-colors group-hover:border-border-strong shadow-xs">
        {isNewUpdate && (
          <div className="absolute top-2.5 right-2.5 z-10 bg-accent text-accent-ink text-[10px] font-sans font-medium px-2 py-0.5 rounded-md shadow-sm">
            Updated
          </div>
        )}
        <NovelCover
          coverUrl={novel.coverUrl}
          title={novel.title}
          author={novel.author}
          priority={priority}
          className="object-cover transition-transform duration-500 group-hover:scale-105"
          sizes="(max-width: 768px) 50vw, (max-width: 1200px) 33vw, 25vw"
        />
      </div>

      <div className="space-y-1.5 min-w-0">
        <h3 className="font-serif text-base sm:text-lg font-medium leading-snug text-text group-hover:text-accent transition-colors line-clamp-2">
          {novel.title}
        </h3>
        <p className="text-xs text-text-muted truncate tabular-nums">
          {novel.author} · {novel.chapterCount} ch
        </p>
        {novel.genres && novel.genres.length > 0 && (
          <div className="flex flex-wrap gap-1 pt-0.5">
            {novel.genres.slice(0, 2).map((genre) => (
              <Badge key={genre} variant="default" className="text-[10px] px-1.5 py-0">
                {genre}
              </Badge>
            ))}
          </div>
        )}
      </div>
    </Link>
  );
}
