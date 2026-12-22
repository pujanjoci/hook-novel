'use client';

import React, { useEffect, useRef, useState, useCallback } from 'react';
import {
  Bold,
  Italic,
  Underline,
  Strikethrough,
  Quote,
  Minus,
  RemoveFormatting,
} from 'lucide-react';
import {
  plainTextToHtml,
  sanitizeRichHtml,
  htmlToPlainText,
} from '@/lib/editor/richText';

interface RichProseEditorProps {
  initialText: string;
  initialHtml?: string;
  fontClass: string;
  fontSize: number;
  placeholder?: string;
  onChange: (plainText: string, html: string) => void;
}

interface ActiveFormats {
  bold: boolean;
  italic: boolean;
  underline: boolean;
  strikethrough: boolean;
  blockquote: boolean;
}

const DEFAULT_FORMATS: ActiveFormats = {
  bold: false,
  italic: false,
  underline: false,
  strikethrough: false,
  blockquote: false,
};

export function RichProseEditor({
  initialText,
  initialHtml,
  fontClass,
  fontSize,
  placeholder = 'Begin writing your chapter here...',
  onChange,
}: RichProseEditorProps) {
  const editorRef = useRef<HTMLDivElement>(null);
  const initializedRef = useRef(false);
  const [formats, setFormats] = useState<ActiveFormats>(DEFAULT_FORMATS);

  const emitChange = useCallback(() => {
    const el = editorRef.current;
    if (!el) return;
    const rawHtml = el.innerHTML;
    const plain = htmlToPlainText(rawHtml);
    onChange(plain, plain ? rawHtml : '');
  }, [onChange]);

  const refreshActiveFormats = useCallback(() => {
    const el = editorRef.current;
    if (!el || typeof document === 'undefined') return;
    const sel = window.getSelection();
    if (!sel || sel.rangeCount === 0 || !el.contains(sel.anchorNode)) {
      return;
    }

    let inBlockquote = false;
    let node: Node | null = sel.anchorNode;
    while (node && node !== el) {
      if (node.nodeType === Node.ELEMENT_NODE && (node as HTMLElement).tagName === 'BLOCKQUOTE') {
        inBlockquote = true;
        break;
      }
      node = node.parentNode;
    }

    try {
      setFormats({
        bold: document.queryCommandState('bold'),
        italic: document.queryCommandState('italic'),
        underline: document.queryCommandState('underline'),
        strikethrough: document.queryCommandState('strikeThrough'),
        blockquote: inBlockquote,
      });
    } catch {
      // Ignore queryCommandState errors on detached ranges
    }
  }, []);

  // Initialize innerHTML once per mounted chapter so caret/scroll never jump
  useEffect(() => {
    const el = editorRef.current;
    if (!el || initializedRef.current) return;
    initializedRef.current = true;
    const startingHtml = initialHtml?.trim()
      ? sanitizeRichHtml(initialHtml)
      : plainTextToHtml(initialText);
    el.innerHTML = startingHtml;
  }, [initialHtml, initialText]);

  useEffect(() => {
    const handleSelectionChange = () => refreshActiveFormats();
    document.addEventListener('selectionchange', handleSelectionChange);
    return () => document.removeEventListener('selectionchange', handleSelectionChange);
  }, [refreshActiveFormats]);

  const runCommand = (command: string, value?: string) => {
    const el = editorRef.current;
    if (!el) return;
    el.focus();
    document.execCommand(command, false, value);
    refreshActiveFormats();
    emitChange();
  };

  const toggleBlockquote = () => {
    const el = editorRef.current;
    if (!el) return;
    el.focus();
    document.execCommand('formatBlock', false, formats.blockquote ? 'p' : 'blockquote');
    refreshActiveFormats();
    emitChange();
  };

  const insertSceneBreak = () => {
    const el = editorRef.current;
    if (!el) return;
    el.focus();
    document.execCommand('insertHTML', false, '<hr><p><br></p>');
    refreshActiveFormats();
    emitChange();
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLDivElement>) => {
    e.preventDefault();
    const html = e.clipboardData.getData('text/html');
    const text = e.clipboardData.getData('text/plain');
    const clean = html ? sanitizeRichHtml(html) : plainTextToHtml(text);
    if (clean) {
      document.execCommand('insertHTML', false, clean);
    } else if (text) {
      document.execCommand('insertText', false, text);
    }
    refreshActiveFormats();
    emitChange();
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const mod = e.ctrlKey || e.metaKey;
    const key = e.key.toLowerCase();

    if (mod && key === 'b') {
      e.preventDefault();
      runCommand('bold');
      return;
    }
    if (mod && key === 'i') {
      e.preventDefault();
      runCommand('italic');
      return;
    }
    if (mod && key === 'u') {
      e.preventDefault();
      runCommand('underline');
      return;
    }
    if (mod && e.shiftKey && key === 'x') {
      e.preventDefault();
      runCommand('strikeThrough');
      return;
    }
    if (e.key === 'Tab') {
      e.preventDefault();
      document.execCommand('insertText', false, '\u00a0\u00a0\u00a0\u00a0');
      emitChange();
    }
  };

  const toolButtons = [
    {
      label: 'Bold (Ctrl+B)',
      icon: Bold,
      active: formats.bold,
      command: 'bold',
    },
    {
      label: 'Italic (Ctrl+I)',
      icon: Italic,
      active: formats.italic,
      command: 'italic',
    },
    {
      label: 'Underline (Ctrl+U)',
      icon: Underline,
      active: formats.underline,
      command: 'underline',
    },
    {
      label: 'Strikethrough (Ctrl+Shift+X)',
      icon: Strikethrough,
      active: formats.strikethrough,
      command: 'strikeThrough',
    },
  ];

  return (
    <div className="space-y-4">
      {/* Compact Formatting Bar */}
      <div className="sticky top-2 z-20 inline-flex flex-wrap items-center gap-0.5 p-1 rounded-xl bg-[var(--bg-surface)]/95 backdrop-blur-sm border border-[var(--border-subtle)]" style={{ boxShadow: 'var(--shadow-sm)' }}>
        {toolButtons.map((btn) => {
          const Icon = btn.icon;
          return (
            <button
              key={btn.label}
              type="button"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => runCommand(btn.command)}
              title={btn.label}
              aria-label={btn.label}
              aria-pressed={btn.active}
              className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                btn.active
                  ? 'bg-[var(--accent-soft)] text-[var(--accent)]'
                  : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] hover:bg-[var(--bg-elevated)]'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
            </button>
          );
        })}

        <span className="w-px h-4 bg-[var(--border-subtle)] mx-1" aria-hidden="true" />

        <button
          type="button"
          onMouseDown={(e) => e.preventDefault()}
          onClick={toggleBlockquote}
          title="Quote"
          aria-label="Quote"
          aria-pressed={formats.blockquote}
          className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
            formats.blockquote
              ? 'bg-[var(--accent-soft)] text-[var(--accent)]'
              : 'text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] hover:bg-[var(--bg-elevated)]'
          }`}
        >
          <Quote className="w-3.5 h-3.5" />
        </button>

        <button
          type="button"
          onMouseDown={(e) => e.preventDefault()}
          onClick={insertSceneBreak}
          title="Scene Break"
          aria-label="Scene Break"
          className="p-1.5 rounded-lg text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] hover:bg-[var(--bg-elevated)] transition-colors cursor-pointer"
        >
          <Minus className="w-3.5 h-3.5" />
        </button>

        <button
          type="button"
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => runCommand('removeFormat')}
          title="Clear Formatting"
          aria-label="Clear Formatting"
          className="p-1.5 rounded-lg text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] hover:bg-[var(--bg-elevated)] transition-colors cursor-pointer"
        >
          <RemoveFormatting className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Rich ContentEditable Manuscript Surface */}
      <div
        ref={editorRef}
        contentEditable
        suppressContentEditableWarning
        role="textbox"
        aria-multiline="true"
        aria-label="Chapter manuscript"
        data-placeholder={placeholder}
        onInput={emitChange}
        onPaste={handlePaste}
        onKeyDown={handleKeyDown}
        onKeyUp={refreshActiveFormats}
        onMouseUp={refreshActiveFormats}
        className={`rich-prose-editor min-h-[480px] pb-28 text-[var(--ink-primary)] ${fontClass}`}
        style={{ fontSize: `${fontSize}px` }}
      />
    </div>
  );
}
