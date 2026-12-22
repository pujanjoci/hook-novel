'use client';

import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import { useProject } from '@/lib/context/ProjectContext';
import {
  getDatabaseSnapshot,
  updateDatabaseRow,
  deleteDatabaseRow,
  exportTableAsJson,
  exportTableAsCsv,
  DbSnapshot,
  DbTableName,
  DbRowRecord,
} from '@/lib/storage/dbEngine';
import { SelectMenu } from '@/components/ui/SelectMenu';
import { DbRowInspector } from './DbRowInspector';
import {
  Database,
  RefreshCw,
  Download,
  Upload,
  Search,
  ArrowUpDown,
  Table2,
  KeyRound,
} from 'lucide-react';

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function DbStorageExplorer() {
  const { exportAllProjects, importProject, reloadFromStorage, showToast } = useProject();

  const [snapshot, setSnapshot] = useState<DbSnapshot | null>(null);
  const [activeTable, setActiveTable] = useState<DbTableName>('novels');
  const [novelFilter, setNovelFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortCol, setSortCol] = useState<string | null>(null);
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc');
  const [selectedRowKey, setSelectedRowKey] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const refreshSnapshot = useCallback(() => {
    setSnapshot(getDatabaseSnapshot());
  }, []);

  useEffect(() => {
    let cancelled = false;
    queueMicrotask(() => {
      if (!cancelled) {
        setSnapshot(getDatabaseSnapshot());
      }
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const currentTable = useMemo(() => {
    if (!snapshot) return null;
    return snapshot.tables.find((t) => t.name === activeTable) || snapshot.tables[0] || null;
  }, [snapshot, activeTable]);

  const filteredRows = useMemo(() => {
    if (!currentTable) return [];
    const q = searchQuery.trim().toLowerCase();

    const rows = currentTable.rows.filter((row) => {
      if (
        novelFilter !== 'all' &&
        currentTable.name !== 'raw_keys' &&
        row.projectId !== novelFilter
      ) {
        return false;
      }
      if (!q) return true;
      if (row.rowId.toLowerCase().includes(q)) return true;
      if (row.novelTitle.toLowerCase().includes(q)) return true;
      for (const val of Object.values(row.columns)) {
        if (String(val).toLowerCase().includes(q)) return true;
      }
      try {
        return JSON.stringify(row.raw).toLowerCase().includes(q);
      } catch {
        return false;
      }
    });

    if (sortCol) {
      return [...rows].sort((a, b) => {
        const va = sortCol === '_novel' ? a.novelTitle : a.columns[sortCol] ?? '';
        const vb = sortCol === '_novel' ? b.novelTitle : b.columns[sortCol] ?? '';
        const cmp =
          typeof va === 'number' && typeof vb === 'number'
            ? va - vb
            : String(va).localeCompare(String(vb), undefined, { numeric: true });
        return sortDir === 'asc' ? cmp : -cmp;
      });
    }

    return rows;
  }, [currentTable, novelFilter, searchQuery, sortCol, sortDir]);

  const selectedRow: DbRowRecord | null = useMemo(() => {
    if (!selectedRowKey || !currentTable) return null;
    return (
      currentTable.rows.find((r) => `${r.projectId}::${r.rowId}` === selectedRowKey) || null
    );
  }, [selectedRowKey, currentTable]);

  const handleSort = (colKey: string) => {
    if (sortCol === colKey) {
      setSortDir((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortCol(colKey);
      setSortDir('asc');
    }
  };

  const handleSaveRow = (parsed: unknown): { ok: boolean; error?: string } => {
    if (!currentTable || !selectedRow) return { ok: false, error: 'No row selected.' };
    const res = updateDatabaseRow(
      currentTable.name,
      selectedRow.projectId,
      selectedRow.rowId,
      parsed
    );
    if (res.ok) {
      reloadFromStorage();
      refreshSnapshot();
      showToast(`Updated ${currentTable.name} record`);
    }
    return res;
  };

  const handleDeleteRow = () => {
    if (!currentTable || !selectedRow) return;
    const res = deleteDatabaseRow(
      currentTable.name,
      selectedRow.projectId,
      selectedRow.rowId
    );
    if (res.ok) {
      setSelectedRowKey(null);
      reloadFromStorage();
      refreshSnapshot();
      showToast(`Deleted record from ${currentTable.name}`, 'info');
    } else {
      showToast(res.error || 'Delete failed', 'error');
    }
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const text = ev.target?.result as string;
      if (text && importProject(text)) {
        refreshSnapshot();
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  if (!snapshot || !currentTable) {
    return (
      <div className="p-8 text-center text-xs text-[var(--ink-muted)]">
        Loading database...
      </div>
    );
  }

  const quotaPct = Math.min(
    100,
    Math.round((snapshot.usedBytes / snapshot.quotaEstimateBytes) * 100)
  );

  const groupedTables = [
    { title: 'Core', items: snapshot.tables.filter((t) => t.group === 'core') },
    { title: 'World & Plot', items: snapshot.tables.filter((t) => t.group === 'world') },
    { title: 'Storage Keys', items: snapshot.tables.filter((t) => t.group === 'storage') },
  ];

  return (
    <div className="h-full flex flex-col bg-[var(--bg-canvas)] text-[var(--ink-primary)] overflow-hidden">
      {/* Header Bar */}
      <div className="px-4 sm:px-6 py-3.5 border-b border-[var(--border-subtle)] bg-[var(--bg-surface)] flex flex-col lg:flex-row lg:items-center justify-between gap-3 shrink-0">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2">
            <Database className="w-5 h-5 text-[var(--accent)]" />
            <h1 className="text-base sm:text-lg font-semibold text-[var(--ink-primary)]">
              DB Storage
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-3 text-xs text-[var(--ink-muted)] tabular-nums">
            <span>{snapshot.tables.length} tables</span>
            <span>·</span>
            <span>{snapshot.totalRows.toLocaleString()} rows</span>
            <span>·</span>
            <span>
              {formatBytes(snapshot.usedBytes)} / {formatBytes(snapshot.quotaEstimateBytes)} ({quotaPct}%)
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={refreshSnapshot}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-subtle)] hover:border-[var(--border-strong)] text-xs text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Refresh</span>
          </button>

          <input
            ref={fileInputRef}
            type="file"
            accept=".json"
            className="hidden"
            onChange={handleImport}
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-subtle)] hover:border-[var(--border-strong)] text-xs text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] cursor-pointer"
          >
            <Upload className="w-3.5 h-3.5" />
            <span>Import JSON</span>
          </button>

          <button
            type="button"
            onClick={exportAllProjects}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--accent-ink)] text-xs font-semibold cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export DB (.json)</span>
          </button>
        </div>
      </div>

      {/* Main Split Workspace */}
      <div className="flex-1 flex min-h-0 overflow-hidden flex-col lg:flex-row">
        {/* Left Tables List */}
        <aside className="w-full lg:w-60 shrink-0 border-b lg:border-b-0 lg:border-r border-[var(--border-subtle)] bg-[var(--bg-surface)] overflow-y-auto custom-scrollbar max-h-48 lg:max-h-none p-3 space-y-4">
          {groupedTables.map((group) => (
            <div key={group.title} className="space-y-1">
              <div className="px-2 text-[11px] font-medium text-[var(--ink-muted)]">
                {group.title}
              </div>
              {group.items.map((t) => {
                const active = t.name === currentTable.name;
                const Icon = t.group === 'storage' ? KeyRound : Table2;
                return (
                  <button
                    key={t.name}
                    type="button"
                    onClick={() => {
                      setActiveTable(t.name);
                      setSelectedRowKey(null);
                      setSortCol(null);
                    }}
                    className={`w-full flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg text-xs transition-colors cursor-pointer ${
                      active
                        ? 'bg-[var(--accent-soft)] text-[var(--accent)] font-medium'
                        : 'text-[var(--ink-secondary)] hover:bg-[var(--bg-elevated)] hover:text-[var(--ink-primary)]'
                    }`}
                  >
                    <span className="flex items-center gap-2 min-w-0">
                      <Icon className="w-3.5 h-3.5 shrink-0" />
                      <span className="font-mono truncate">{t.label}</span>
                    </span>
                    <span className="text-[11px] font-mono tabular-nums text-[var(--ink-muted)] shrink-0">
                      {t.rows.length}
                    </span>
                  </button>
                );
              })}
            </div>
          ))}
        </aside>

        {/* Center Table Grid */}
        <div className="flex-1 min-w-0 flex flex-col overflow-hidden">
          {/* Query & Export Toolbar */}
          <div className="px-4 py-2.5 border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)] flex flex-wrap items-center justify-between gap-2.5 shrink-0">
            <div className="flex flex-wrap items-center gap-2 flex-1 min-w-0">
              <div className="relative flex-1 min-w-[180px] max-w-sm">
                <Search className="w-3.5 h-3.5 text-[var(--ink-muted)] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={`Query ${currentTable.name}...`}
                  className="w-full pl-8 pr-3 py-1.5 bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-lg text-xs text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:outline-none focus:border-[var(--accent)]"
                />
              </div>

              {currentTable.name !== 'raw_keys' && (
                <SelectMenu
                  value={novelFilter}
                  options={[
                    { value: 'all', label: `All Novels (${snapshot.novelCount})` },
                    ...snapshot.novels.map((n) => ({ value: n.id, label: n.title })),
                  ]}
                  onChange={setNovelFilter}
                  ariaLabel="Filter by Novel"
                />
              )}
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => exportTableAsCsv(currentTable)}
                className="px-2.5 py-1.5 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] hover:border-[var(--border-strong)] text-xs text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] cursor-pointer"
              >
                Export CSV
              </button>
              <button
                type="button"
                onClick={() => exportTableAsJson(currentTable)}
                className="px-2.5 py-1.5 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] hover:border-[var(--border-strong)] text-xs text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] cursor-pointer"
              >
                Export JSON
              </button>
            </div>
          </div>

          {/* Data Grid */}
          <div className="flex-1 overflow-auto custom-scrollbar">
            {filteredRows.length === 0 ? (
              <div className="p-12 text-center text-xs text-[var(--ink-muted)]">
                No rows in <span className="font-mono">{currentTable.name}</span> match the current filter.
              </div>
            ) : (
              <table className="w-full text-left border-collapse text-xs">
                <thead className="sticky top-0 z-10 bg-[var(--bg-surface)] border-b border-[var(--border-subtle)]">
                  <tr>
                    {currentTable.name !== 'novels' && currentTable.name !== 'raw_keys' && (
                      <th className="px-3 py-2.5 font-medium text-[var(--ink-muted)] whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => handleSort('_novel')}
                          className="inline-flex items-center gap-1 hover:text-[var(--ink-primary)] cursor-pointer"
                        >
                          <span>novel</span>
                          <ArrowUpDown className="w-3 h-3" />
                        </button>
                      </th>
                    )}
                    {currentTable.columns.map((col) => (
                      <th
                        key={col.key}
                        className="px-3 py-2.5 font-medium text-[var(--ink-muted)] whitespace-nowrap"
                      >
                        <button
                          type="button"
                          onClick={() => handleSort(col.key)}
                          className="inline-flex items-center gap-1 hover:text-[var(--ink-primary)] font-mono cursor-pointer"
                        >
                          <span>{col.label}</span>
                          <ArrowUpDown className="w-3 h-3" />
                        </button>
                      </th>
                    ))}
                    <th className="px-3 py-2.5 font-medium text-[var(--ink-muted)] whitespace-nowrap text-right font-mono">
                      size
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-subtle)]">
                  {filteredRows.map((row) => {
                    const rowKey = `${row.projectId}::${row.rowId}`;
                    const isSelected = selectedRowKey === rowKey;
                    return (
                      <tr
                        key={rowKey}
                        onClick={() => setSelectedRowKey(rowKey)}
                        className={`cursor-pointer transition-colors ${
                          isSelected
                            ? 'bg-[var(--accent-soft)]'
                            : 'hover:bg-[var(--bg-surface)]'
                        }`}
                      >
                        {currentTable.name !== 'novels' && currentTable.name !== 'raw_keys' && (
                          <td className="px-3 py-2 text-[var(--ink-secondary)] whitespace-nowrap max-w-[160px] truncate">
                            {row.novelTitle}
                          </td>
                        )}
                        {currentTable.columns.map((col) => (
                          <td
                            key={col.key}
                            className={`px-3 py-2 whitespace-nowrap max-w-[240px] truncate ${
                              col.mono
                                ? 'font-mono tabular-nums text-[var(--ink-secondary)]'
                                : 'text-[var(--ink-primary)]'
                            }`}
                          >
                            {String(row.columns[col.key] ?? '—')}
                          </td>
                        ))}
                        <td className="px-3 py-2 text-right font-mono tabular-nums text-[var(--ink-muted)] whitespace-nowrap">
                          {formatBytes(row.byteSize)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>
        </div>

        {/* Right Row Inspector */}
        {selectedRow && (
          <DbRowInspector
            key={`${currentTable.name}::${selectedRow.projectId}::${selectedRow.rowId}`}
            tableName={currentTable.name}
            row={selectedRow}
            onClose={() => setSelectedRowKey(null)}
            onSave={handleSaveRow}
            onDelete={handleDeleteRow}
          />
        )}
      </div>
    </div>
  );
}
