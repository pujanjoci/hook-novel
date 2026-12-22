"use client";

import { useMemo } from "react";
import { useReader } from "@/hooks/useReader";
import { cn } from "@/lib/utils";

interface ReaderContentProps {
  content: string;
}

const ALLOWED_HTML_RE = /<(p|br|strong|b|em|i|u|s|blockquote|hr|ul|ol|li)\b/i;

function sanitizeReaderHtml(raw: string): string {
  // Strip dangerous tags and their contents first
  let cleaned = raw
    .replace(/<(script|style|iframe|object|embed|svg|math|form|input|textarea|button)[^>]*>[\s\S]*?<\/\1>/gi, "")
    .replace(/<(script|style|iframe|object|embed|svg|math|form|input|textarea|button)[^>]*\/?>/gi, "");

  // Keep only safe semantic tags and strip all attributes from them
  cleaned = cleaned.replace(/<\/?([a-zA-Z0-9-]+)(?:\s+[^>]*)?>/g, (match, tagName: string) => {
    const tag = tagName.toLowerCase();
    const isClosing = match.startsWith("</");

    if (tag === "br" || tag === "hr") {
      return isClosing ? "" : `<${tag}>`;
    }
    if (
      tag === "p" ||
      tag === "strong" ||
      tag === "b" ||
      tag === "em" ||
      tag === "i" ||
      tag === "u" ||
      tag === "s" ||
      tag === "blockquote" ||
      tag === "ul" ||
      tag === "ol" ||
      tag === "li"
    ) {
      return isClosing ? `</${tag}>` : `<${tag}>`;
    }
    if (tag === "strike" || tag === "del") {
      return isClosing ? "</s>" : "<s>";
    }
    if (tag === "div" || tag === "h1" || tag === "h2" || tag === "h3" || tag === "h4") {
      return isClosing ? "</p>" : "<p>";
    }
    return "";
  });

  return cleaned;
}

export default function ReaderContent({ content }: ReaderContentProps) {
  const { fontSize, fontFamily, lineHeight, readingWidth, isMounted } = useReader();

  const rendered = useMemo(() => {
    const raw = content || "";
    if (ALLOWED_HTML_RE.test(raw)) {
      return { isHtml: true as const, html: sanitizeReaderHtml(raw), blocks: [] as string[] };
    }
    const blocks = raw
      .replace(/\r\n?/g, "\n")
      .split(/\n{2,}/)
      .map((b) => b.trim())
      .filter(Boolean);
    return { isHtml: false as const, html: "", blocks };
  }, [content]);

  const proseClasses = cn(
    "prose-reader transition-[font-size] duration-150",
    isMounted && fontFamily === "sans" ? "reader-font-sans" : "reader-font-serif",
    isMounted && fontSize === "sm" && "reader-sm",
    (!isMounted || fontSize === "md") && "reader-md",
    isMounted && fontSize === "lg" && "reader-lg",
    isMounted && fontSize === "xl" && "reader-xl",
    isMounted && lineHeight === "compact" && "reader-lh-compact",
    (!isMounted || lineHeight === "comfortable") && "reader-lh-comfortable",
    isMounted && lineHeight === "airy" && "reader-lh-airy",
    isMounted && readingWidth === "narrow" && "reader-width-narrow",
    (!isMounted || readingWidth === "book") && "reader-width-book",
    isMounted && readingWidth === "wide" && "reader-width-wide"
  );

  if (rendered.isHtml) {
    return (
      <div
        className={proseClasses}
        dangerouslySetInnerHTML={{ __html: rendered.html }}
      />
    );
  }

  return (
    <div className={proseClasses}>
      {rendered.blocks.map((block, idx) =>
        block === "***" || block === "---" ? (
          <hr key={idx} />
        ) : (
          <p key={idx} className="whitespace-pre-line">
            {block}
          </p>
        )
      )}
    </div>
  );
}
