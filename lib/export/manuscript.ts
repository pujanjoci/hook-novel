import { Chapter, StoryBibleData } from '@/types/novel';
import { htmlToMarkdown } from '@/lib/editor/richText';

function slugify(value: string): string {
  return (
    value
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '') || 'untitled'
  );
}

/**
 * Triggers a browser file download for a plain text or markdown payload.
 */
export function downloadTextFile(filename: string, content: string, mimeType: string): void {
  if (typeof window === 'undefined') return;
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

/**
 * Formats a single chapter into Markdown, falling back to summary if no prose is written yet.
 */
export function formatChapterMarkdown(novelTitle: string, chapter: Chapter): string {
  const title = chapter.title?.trim() || 'Untitled Chapter';
  const body =
    (chapter.contentHtml?.trim() ? htmlToMarkdown(chapter.contentHtml) : '') ||
    chapter.content?.trim() ||
    chapter.summary?.trim() ||
    '';
  const header = `# ${novelTitle}\n\n## Chapter ${chapter.chapterNumber}: ${title}\n`;
  return body ? `${header}\n${body}\n` : `${header}\n`;
}

/**
 * Formats a single chapter into plain text.
 */
export function formatChapterText(novelTitle: string, chapter: Chapter): string {
  const title = chapter.title?.trim() || 'Untitled Chapter';
  const body = chapter.content?.trim() || chapter.summary?.trim() || '';
  const heading = `${novelTitle}\nChapter ${chapter.chapterNumber}: ${title}\n${'='.repeat(
    Math.min(60, `Chapter ${chapter.chapterNumber}: ${title}`.length)
  )}\n`;
  return body ? `${heading}\n${body}\n` : `${heading}\n`;
}

/**
 * Formats an entire novel's chapters (sorted by chapter number) into Markdown.
 */
export function formatNovelMarkdown(data: StoryBibleData): string {
  const { project, chapters } = data;
  const sorted = [...chapters].sort(
    (a, b) => (a.chapterNumber || a.order) - (b.chapterNumber || b.order)
  );

  const lines: string[] = [`# ${project.title}`];
  if (project.subtitle?.trim()) {
    lines.push(`*${project.subtitle.trim()}*`);
  }
  if (project.genre?.trim()) {
    lines.push(`\n**Genre:** ${project.genre.trim()}`);
  }
  if (project.logline?.trim()) {
    lines.push(`\n> ${project.logline.trim()}`);
  } else if (project.premise?.trim()) {
    lines.push(`\n> ${project.premise.trim()}`);
  }

  if (sorted.length === 0) {
    lines.push('\n*No chapters written yet.*');
    return `${lines.join('\n')}\n`;
  }

  for (const ch of sorted) {
    const chTitle = ch.title?.trim() || 'Untitled Chapter';
    const body =
      (ch.contentHtml?.trim() ? htmlToMarkdown(ch.contentHtml) : '') ||
      ch.content?.trim() ||
      ch.summary?.trim() ||
      '';
    lines.push(`\n---\n\n## Chapter ${ch.chapterNumber}: ${chTitle}\n`);
    if (body) {
      lines.push(body);
    }
  }

  return `${lines.join('\n')}\n`;
}

/**
 * Formats an entire novel's chapters (sorted by chapter number) into plain text.
 */
export function formatNovelText(data: StoryBibleData): string {
  const { project, chapters } = data;
  const sorted = [...chapters].sort(
    (a, b) => (a.chapterNumber || a.order) - (b.chapterNumber || b.order)
  );

  const lines: string[] = [project.title.toUpperCase()];
  if (project.subtitle?.trim()) {
    lines.push(project.subtitle.trim());
  }
  if (project.genre?.trim()) {
    lines.push(`Genre: ${project.genre.trim()}`);
  }

  if (sorted.length === 0) {
    lines.push('\nNo chapters written yet.');
    return `${lines.join('\n')}\n`;
  }

  for (const ch of sorted) {
    const chTitle = ch.title?.trim() || 'Untitled Chapter';
    const body = ch.content?.trim() || ch.summary?.trim() || '';
    const heading = `Chapter ${ch.chapterNumber}: ${chTitle}`;
    lines.push(`\n${heading}\n${'-'.repeat(Math.min(60, heading.length))}\n`);
    if (body) {
      lines.push(body);
    }
  }

  return `${lines.join('\n')}\n`;
}

export function exportChapterFile(novelTitle: string, chapter: Chapter, format: 'md' | 'txt'): void {
  const base = `${slugify(novelTitle)}-ch-${chapter.chapterNumber}-${slugify(chapter.title || 'chapter')}`;
  if (format === 'md') {
    downloadTextFile(`${base}.md`, formatChapterMarkdown(novelTitle, chapter), 'text/markdown;charset=utf-8');
  } else {
    downloadTextFile(`${base}.txt`, formatChapterText(novelTitle, chapter), 'text/plain;charset=utf-8');
  }
}

export function exportNovelFile(data: StoryBibleData, format: 'md' | 'txt'): void {
  const base = slugify(data.project.title || 'novel');
  if (format === 'md') {
    downloadTextFile(`${base}-manuscript.md`, formatNovelMarkdown(data), 'text/markdown;charset=utf-8');
  } else {
    downloadTextFile(`${base}-manuscript.txt`, formatNovelText(data), 'text/plain;charset=utf-8');
  }
}
