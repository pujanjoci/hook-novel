'use client';

import React, { useState } from 'react';
import { DbRowRecord, DbTableName } from '@/lib/storage/dbEngine';
import { X, Save, Trash2, Copy, Check } from 'lucide-react';

interface DbRowInspectorProps {
  tableName: DbTableName;
  row: DbRowRecord;
  onClose: () => void;
  onSave: (parsedValue: unknown) => { ok: boolean; error?: string };
  onDelete: () => void;
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function DbRowInspector({
  tableName,
  row,
  onClose,
  onSave,
  onDelete,
}: DbRowInspectorProps) {
  const [jsonText, setJsonText] = useState(() =>
    typeof row.raw === 'string' ? row.raw : JSON.stringify(row.raw, null, 2)
  );
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const handleSave = () => {
    setError(null);
    let parsed: unknown = jsonText;
    if (tableName !== 'raw_keys' || jsonText.trim().startsWith('{') || jsonText.trim().startsWith('[')) {
      try {
        parsed = JSON.parse(jsonText);
      } catch (err: unknown) {
        setError(err instanceof Error ? err.message : 'Invalid JSON syntax.');
        return;
      }
    }
    const res = onSave(parsed);
    if (!res.ok) {
      setError(res.error || 'Failed to save record.');
    }
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(jsonText);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore
    }
  };

  return (
    <aside className="w-full lg:w-[440px] shrink-0 border-t lg:border-t-0 lg:border-l border-[var(--border-subtle)] bg-[var(--bg-surface)] flex flex-col h-[50vh] lg:h-full overflow-hidden">
      {/* Header */}
      <div className="px-4 py-3 border-b border-[var(--border-subtle)] flex items-center justify-between gap-2 shrink-0">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span className="text-xs font-mono font-semibold text-[var(--accent)]">
              {tableName}
            </span>
            <span className="text-[11px] font-mono tabular-nums text-[var(--ink-muted)]">
              {formatBytes(row.byteSize)}
            </span>
          </div>
          <div className="text-xs font-mono text-[var(--ink-primary)] truncate mt-0.5">
            {row.rowId}
          </div>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="p-1.5 rounded-lg text-[var(--ink-muted)] hover:text-[var(--ink-primary)] hover:bg-[var(--bg-elevated)] cursor-pointer"
          aria-label="Close Inspector"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Metadata strip */}
      <div className="px-4 py-2 border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)] flex items-center justify-between text-[11px] text-[var(--ink-muted)] shrink-0">
        <span className="truncate">Novel: {row.novelTitle}</span>
        {row.updatedAt && (
          <span className="font-mono tabular-nums shrink-0">
            {new Date(row.updatedAt).toLocaleString()}
          </span>
        )}
      </div>

      {/* JSON Editor */}
      <div className="flex-1 min-h-0 p-3 flex flex-col gap-2">
        <textarea
          value={jsonText}
          onChange={(e) => {
            setJsonText(e.target.value);
            if (error) setError(null);
          }}
          spellCheck={false}
          className="flex-1 w-full p-3 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] focus:border-[var(--accent)] focus:outline-none font-mono text-xs text-[var(--ink-primary)] leading-relaxed resize-none custom-scrollbar"
        />

        {error && (
          <div className="px-3 py-2 rounded-lg bg-[var(--status-danger-soft)] text-[var(--status-danger)] text-xs">
            {error}
          </div>
        )}
      </div>

      {/* Footer Actions */}
      <div className="px-4 py-3 border-t border-[var(--border-subtle)] flex items-center justify-between gap-2 shrink-0">
        {confirmDelete ? (
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onDelete}
              className="px-3 py-1.5 rounded-lg bg-[var(--status-danger)] text-white text-xs font-semibold cursor-pointer"
            >
              Confirm Delete
            </button>
            <button
              type="button"
              onClick={() => setConfirmDelete(false)}
              className="px-2.5 py-1.5 text-xs text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] cursor-pointer"
            >
              Cancel
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setConfirmDelete(true)}
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs text-[var(--status-danger)] hover:bg-[var(--status-danger-soft)] transition-colors cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Delete</span>
          </button>
        )}

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleCopy}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-subtle)] text-xs text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] cursor-pointer"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-[var(--accent)]" />
                <span>Copied</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                <span>Copy</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleSave}
            className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--accent-ink)] text-xs font-semibold cursor-pointer"
          >
            <Save className="w-3.5 h-3.5" />
            <span>Save</span>
          </button>
        </div>
      </div>
    </aside>
  );
}
