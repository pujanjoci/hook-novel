import { StoryBibleData } from '@/types/novel';
import {
  syncProjectListFromStorage,
  getStoryBibleData,
  saveStoryBibleData,
  deleteProject,
} from '@/lib/storage/localStorage';
import { downloadTextFile } from '@/lib/export/manuscript';

export type DbTableName =
  | 'novels'
  | 'chapters'
  | 'tier_systems'
  | 'characters'
  | 'arcs'
  | 'powers'
  | 'locations'
  | 'organizations'
  | 'factions'
  | 'lore'
  | 'mysteries'
  | 'foreshadowing'
  | 'timeline'
  | 'plot_threads'
  | 'relationships'
  | 'notes'
  | 'raw_keys';

export interface DbColumnDef {
  key: string;
  label: string;
  mono?: boolean;
}

export interface DbRowRecord {
  rowId: string;
  projectId: string;
  novelTitle: string;
  columns: Record<string, string | number | boolean>;
  raw: unknown;
  byteSize: number;
  updatedAt?: string;
}

export interface DbTableDefinition {
  name: DbTableName;
  label: string;
  group: 'core' | 'world' | 'storage';
  columns: DbColumnDef[];
  rows: DbRowRecord[];
}

export interface DbSnapshot {
  tables: DbTableDefinition[];
  novelCount: number;
  totalRows: number;
  usedBytes: number;
  quotaEstimateBytes: number;
  novels: Array<{ id: string; title: string }>;
}

const QUOTA_ESTIMATE_BYTES = 5 * 1024 * 1024; // 5 MB standard browser localStorage estimate

function estimateJsonBytes(value: unknown): number {
  try {
    return JSON.stringify(value).length * 2;
  } catch {
    return 0;
  }
}

export function getDatabaseSnapshot(): DbSnapshot {
  const summaries = syncProjectListFromStorage();
  const novelsData: StoryBibleData[] = summaries.map((s) => getStoryBibleData(s.id));

  const novels: Array<{ id: string; title: string }> = novelsData.map((d) => ({
    id: d.project.id,
    title: d.project.title,
  }));

  const makeRow = (
    rowId: string,
    projectId: string,
    novelTitle: string,
    columns: Record<string, string | number | boolean>,
    raw: unknown,
    updatedAt?: string
  ): DbRowRecord => ({
    rowId,
    projectId,
    novelTitle,
    columns,
    raw,
    byteSize: estimateJsonBytes(raw),
    updatedAt,
  });

  const novelRows: DbRowRecord[] = [];
  const chapterRows: DbRowRecord[] = [];
  const tierSystemRows: DbRowRecord[] = [];
  const characterRows: DbRowRecord[] = [];
  const arcRows: DbRowRecord[] = [];
  const powerRows: DbRowRecord[] = [];
  const locationRows: DbRowRecord[] = [];
  const orgRows: DbRowRecord[] = [];
  const factionRows: DbRowRecord[] = [];
  const loreRows: DbRowRecord[] = [];
  const mysteryRows: DbRowRecord[] = [];
  const foreshadowRows: DbRowRecord[] = [];
  const timelineRows: DbRowRecord[] = [];
  const threadRows: DbRowRecord[] = [];
  const relationshipRows: DbRowRecord[] = [];
  const noteRows: DbRowRecord[] = [];

  for (const data of novelsData) {
    const pid = data.project.id;
    const pTitle = data.project.title;

    novelRows.push(
      makeRow(
        pid,
        pid,
        pTitle,
        {
          id: pid,
          title: pTitle,
          genre: data.project.genre || 'Fiction',
          status: data.project.status,
          chapters: data.chapters.length,
          words: data.project.currentWordCount || 0,
          updatedAt: data.project.updatedAt,
        },
        data.project,
        data.project.updatedAt
      )
    );

    for (const ch of data.chapters) {
      chapterRows.push(
        makeRow(
          ch.id,
          pid,
          pTitle,
          {
            id: ch.id,
            chapterNumber: ch.chapterNumber,
            title: ch.title,
            status: ch.status,
            words: ch.wordCount || 0,
            updatedAt: ch.updatedAt,
          },
          ch,
          ch.updatedAt
        )
      );
    }

    for (const ts of data.tierSystems || []) {
      tierSystemRows.push(
        makeRow(
          ts.id,
          pid,
          pTitle,
          {
            id: ts.id,
            name: ts.name,
            domain: ts.domain,
            baseline: ts.isBaseline ? 'Yes' : 'No',
            stages: ts.stages.length,
            updatedAt: ts.updatedAt,
          },
          ts,
          ts.updatedAt
        )
      );
    }

    for (const c of data.characters) {
      characterRows.push(
        makeRow(
          c.id,
          pid,
          pTitle,
          {
            id: c.id,
            name: c.name,
            role: c.role,
            status: c.status,
            importance: c.importance,
            updatedAt: c.updatedAt,
          },
          c,
          c.updatedAt
        )
      );
    }

    for (const a of data.arcs) {
      arcRows.push(
        makeRow(
          a.id,
          pid,
          pTitle,
          {
            id: a.id,
            arcNumber: a.arcNumber,
            title: a.title,
            status: a.status,
            updatedAt: a.updatedAt,
          },
          a,
          a.updatedAt
        )
      );
    }

    for (const p of data.powers) {
      powerRows.push(
        makeRow(
          p.id,
          pid,
          pTitle,
          {
            id: p.id,
            name: p.name,
            category: p.category,
            tierLevel: p.tierLevel,
            updatedAt: p.updatedAt,
          },
          p,
          p.updatedAt
        )
      );
    }

    for (const l of data.locations) {
      locationRows.push(
        makeRow(
          l.id,
          pid,
          pTitle,
          {
            id: l.id,
            name: l.name,
            type: l.type,
            region: l.region || '—',
            updatedAt: l.updatedAt,
          },
          l,
          l.updatedAt
        )
      );
    }

    for (const o of data.organizations) {
      orgRows.push(
        makeRow(
          o.id,
          pid,
          pTitle,
          {
            id: o.id,
            name: o.name,
            members: o.memberIds.length,
            territory: o.territory || '—',
            updatedAt: o.updatedAt,
          },
          o,
          o.updatedAt
        )
      );
    }

    for (const f of data.factions) {
      factionRows.push(
        makeRow(
          f.id,
          pid,
          pTitle,
          {
            id: f.id,
            name: f.name,
            strength: f.strength,
            territory: f.territory || '—',
            updatedAt: f.updatedAt,
          },
          f,
          f.updatedAt
        )
      );
    }

    for (const lo of data.lore) {
      loreRows.push(
        makeRow(
          lo.id,
          pid,
          pTitle,
          {
            id: lo.id,
            title: lo.title,
            category: lo.category,
            updatedAt: lo.updatedAt,
          },
          lo,
          lo.updatedAt
        )
      );
    }

    for (const m of data.mysteries) {
      mysteryRows.push(
        makeRow(
          m.id,
          pid,
          pTitle,
          {
            id: m.id,
            name: m.name,
            status: m.status,
            importance: m.importance,
            updatedAt: m.updatedAt,
          },
          m,
          m.updatedAt
        )
      );
    }

    for (const fo of data.foreshadowing) {
      foreshadowRows.push(
        makeRow(
          fo.id,
          pid,
          pTitle,
          {
            id: fo.id,
            detail: fo.detail.slice(0, 60),
            status: fo.status,
            updatedAt: fo.updatedAt,
          },
          fo,
          fo.updatedAt
        )
      );
    }

    for (const t of data.timeline) {
      timelineRows.push(
        makeRow(
          t.id,
          pid,
          pTitle,
          {
            id: t.id,
            dateOrEra: t.dateOrEra,
            title: t.title,
            category: t.category,
            updatedAt: t.updatedAt,
          },
          t,
          t.updatedAt
        )
      );
    }

    for (const pt of data.plotThreads) {
      threadRows.push(
        makeRow(
          pt.id,
          pid,
          pTitle,
          {
            id: pt.id,
            name: pt.name,
            status: pt.status,
            updatedAt: pt.updatedAt,
          },
          pt,
          pt.updatedAt
        )
      );
    }

    for (const rel of data.relationships) {
      relationshipRows.push(
        makeRow(
          rel.id,
          pid,
          pTitle,
          {
            id: rel.id,
            type: rel.type,
            sourceCharacterId: rel.sourceCharacterId,
            targetCharacterId: rel.targetCharacterId,
            updatedAt: rel.updatedAt,
          },
          rel,
          rel.updatedAt
        )
      );
    }

    for (const n of data.notes) {
      noteRows.push(
        makeRow(
          n.id,
          pid,
          pTitle,
          {
            id: n.id,
            title: n.title,
            folder: n.folder || 'General',
            pinned: n.isPinned ? 'Yes' : 'No',
            updatedAt: n.updatedAt,
          },
          n,
          n.updatedAt
        )
      );
    }
  }

  // Raw localStorage keys
  const rawKeyRows: DbRowRecord[] = [];
  let usedBytes = 0;

  if (typeof window !== 'undefined' && typeof window.localStorage !== 'undefined') {
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (!key || !key.startsWith('novel_builder_')) continue;
      const val = localStorage.getItem(key) || '';
      const bytes = (key.length + val.length) * 2;
      usedBytes += bytes;

      let parsed: unknown = val;
      try {
        parsed = JSON.parse(val);
      } catch {
        // keep string
      }

      rawKeyRows.push({
        rowId: key,
        projectId: 'system',
        novelTitle: 'Browser Storage',
        columns: {
          key,
          type: typeof parsed === 'object' && parsed !== null ? 'JSON' : 'String',
          bytes,
        },
        raw: parsed,
        byteSize: bytes,
      });
    }
  }

  rawKeyRows.sort((a, b) => a.rowId.localeCompare(b.rowId));

  const tables: DbTableDefinition[] = [
    {
      name: 'novels',
      label: 'novels',
      group: 'core',
      columns: [
        { key: 'id', label: 'id', mono: true },
        { key: 'title', label: 'title' },
        { key: 'genre', label: 'genre' },
        { key: 'status', label: 'status' },
        { key: 'chapters', label: 'chapters', mono: true },
        { key: 'words', label: 'words', mono: true },
      ],
      rows: novelRows,
    },
    {
      name: 'chapters',
      label: 'chapters',
      group: 'core',
      columns: [
        { key: 'id', label: 'id', mono: true },
        { key: 'chapterNumber', label: 'ch #', mono: true },
        { key: 'title', label: 'title' },
        { key: 'status', label: 'status' },
        { key: 'words', label: 'words', mono: true },
      ],
      rows: chapterRows,
    },
    {
      name: 'tier_systems',
      label: 'tier_systems',
      group: 'core',
      columns: [
        { key: 'id', label: 'id', mono: true },
        { key: 'name', label: 'name' },
        { key: 'domain', label: 'domain' },
        { key: 'baseline', label: 'baseline' },
        { key: 'stages', label: 'stages', mono: true },
      ],
      rows: tierSystemRows,
    },
    {
      name: 'arcs',
      label: 'arcs',
      group: 'core',
      columns: [
        { key: 'id', label: 'id', mono: true },
        { key: 'arcNumber', label: 'arc #', mono: true },
        { key: 'title', label: 'title' },
        { key: 'status', label: 'status' },
      ],
      rows: arcRows,
    },
    {
      name: 'characters',
      label: 'characters',
      group: 'core',
      columns: [
        { key: 'id', label: 'id', mono: true },
        { key: 'name', label: 'name' },
        { key: 'role', label: 'role' },
        { key: 'status', label: 'status' },
        { key: 'importance', label: 'importance' },
      ],
      rows: characterRows,
    },
    {
      name: 'notes',
      label: 'notes',
      group: 'core',
      columns: [
        { key: 'id', label: 'id', mono: true },
        { key: 'title', label: 'title' },
        { key: 'folder', label: 'folder' },
        { key: 'pinned', label: 'pinned' },
      ],
      rows: noteRows,
    },
    {
      name: 'powers',
      label: 'powers',
      group: 'world',
      columns: [
        { key: 'id', label: 'id', mono: true },
        { key: 'name', label: 'name' },
        { key: 'category', label: 'category' },
        { key: 'tierLevel', label: 'tier', mono: true },
      ],
      rows: powerRows,
    },
    {
      name: 'locations',
      label: 'locations',
      group: 'world',
      columns: [
        { key: 'id', label: 'id', mono: true },
        { key: 'name', label: 'name' },
        { key: 'type', label: 'type' },
        { key: 'region', label: 'region' },
      ],
      rows: locationRows,
    },
    {
      name: 'organizations',
      label: 'organizations',
      group: 'world',
      columns: [
        { key: 'id', label: 'id', mono: true },
        { key: 'name', label: 'name' },
        { key: 'members', label: 'members', mono: true },
        { key: 'territory', label: 'territory' },
      ],
      rows: orgRows,
    },
    {
      name: 'factions',
      label: 'factions',
      group: 'world',
      columns: [
        { key: 'id', label: 'id', mono: true },
        { key: 'name', label: 'name' },
        { key: 'strength', label: 'strength' },
        { key: 'territory', label: 'territory' },
      ],
      rows: factionRows,
    },
    {
      name: 'lore',
      label: 'lore',
      group: 'world',
      columns: [
        { key: 'id', label: 'id', mono: true },
        { key: 'title', label: 'title' },
        { key: 'category', label: 'category' },
      ],
      rows: loreRows,
    },
    {
      name: 'mysteries',
      label: 'mysteries',
      group: 'world',
      columns: [
        { key: 'id', label: 'id', mono: true },
        { key: 'name', label: 'name' },
        { key: 'status', label: 'status' },
        { key: 'importance', label: 'importance' },
      ],
      rows: mysteryRows,
    },
    {
      name: 'foreshadowing',
      label: 'foreshadowing',
      group: 'world',
      columns: [
        { key: 'id', label: 'id', mono: true },
        { key: 'detail', label: 'detail' },
        { key: 'status', label: 'status' },
      ],
      rows: foreshadowRows,
    },
    {
      name: 'timeline',
      label: 'timeline',
      group: 'world',
      columns: [
        { key: 'id', label: 'id', mono: true },
        { key: 'dateOrEra', label: 'era / date' },
        { key: 'title', label: 'title' },
        { key: 'category', label: 'category' },
      ],
      rows: timelineRows,
    },
    {
      name: 'plot_threads',
      label: 'plot_threads',
      group: 'world',
      columns: [
        { key: 'id', label: 'id', mono: true },
        { key: 'name', label: 'name' },
        { key: 'status', label: 'status' },
      ],
      rows: threadRows,
    },
    {
      name: 'relationships',
      label: 'relationships',
      group: 'world',
      columns: [
        { key: 'id', label: 'id', mono: true },
        { key: 'type', label: 'type' },
        { key: 'sourceCharacterId', label: 'source_id', mono: true },
        { key: 'targetCharacterId', label: 'target_id', mono: true },
      ],
      rows: relationshipRows,
    },
    {
      name: 'raw_keys',
      label: 'raw_keys',
      group: 'storage',
      columns: [
        { key: 'key', label: 'storage_key', mono: true },
        { key: 'type', label: 'format' },
        { key: 'bytes', label: 'bytes', mono: true },
      ],
      rows: rawKeyRows,
    },
  ];

  const totalRows = tables.reduce((sum, t) => sum + t.rows.length, 0);

  return {
    tables,
    novelCount: novels.length,
    totalRows,
    usedBytes,
    quotaEstimateBytes: QUOTA_ESTIMATE_BYTES,
    novels,
  };
}

function getArrayPropertyForTable(table: DbTableName): keyof StoryBibleData | null {
  switch (table) {
    case 'chapters':
      return 'chapters';
    case 'tier_systems':
      return 'tierSystems';
    case 'characters':
      return 'characters';
    case 'arcs':
      return 'arcs';
    case 'powers':
      return 'powers';
    case 'locations':
      return 'locations';
    case 'organizations':
      return 'organizations';
    case 'factions':
      return 'factions';
    case 'lore':
      return 'lore';
    case 'mysteries':
      return 'mysteries';
    case 'foreshadowing':
      return 'foreshadowing';
    case 'timeline':
      return 'timeline';
    case 'plot_threads':
      return 'plotThreads';
    case 'relationships':
      return 'relationships';
    case 'notes':
      return 'notes';
    default:
      return null;
  }
}

export function updateDatabaseRow(
  table: DbTableName,
  projectId: string,
  rowId: string,
  updatedObj: unknown
): { ok: boolean; error?: string } {
  if (table === 'raw_keys') {
    if (typeof window === 'undefined') return { ok: false, error: 'Browser unavailable.' };
    try {
      const serialized =
        typeof updatedObj === 'string' ? updatedObj : JSON.stringify(updatedObj);
      localStorage.setItem(rowId, serialized);
      syncProjectListFromStorage();
      return { ok: true };
    } catch (err: unknown) {
      return {
        ok: false,
        error: err instanceof Error ? err.message : 'Failed to update storage key.',
      };
    }
  }

  if (!updatedObj || typeof updatedObj !== 'object') {
    return { ok: false, error: 'Record must be a valid JSON object.' };
  }

  const data = getStoryBibleData(projectId);

  if (table === 'novels') {
    data.project = {
      ...data.project,
      ...(updatedObj as Partial<StoryBibleData['project']>),
      id: projectId,
    };
    return saveStoryBibleData(data);
  }

  const prop = getArrayPropertyForTable(table);
  if (!prop) return { ok: false, error: 'Unsupported table.' };

  const arr = (data[prop] as Array<{ id: string }> | undefined) || [];
  const idx = arr.findIndex((item) => item.id === rowId);
  if (idx === -1) {
    return { ok: false, error: 'Record not found.' };
  }

  const nextArr = [...arr];
  nextArr[idx] = {
    ...nextArr[idx],
    ...(updatedObj as Record<string, unknown>),
    id: rowId,
  } as { id: string };

  (data as unknown as Record<string, unknown>)[prop] = nextArr;
  return saveStoryBibleData(data);
}

export function deleteDatabaseRow(
  table: DbTableName,
  projectId: string,
  rowId: string
): { ok: boolean; error?: string } {
  if (table === 'raw_keys') {
    if (typeof window === 'undefined') return { ok: false, error: 'Browser unavailable.' };
    localStorage.removeItem(rowId);
    syncProjectListFromStorage();
    return { ok: true };
  }

  if (table === 'novels') {
    deleteProject(rowId);
    return { ok: true };
  }

  const prop = getArrayPropertyForTable(table);
  if (!prop) return { ok: false, error: 'Unsupported table.' };

  const data = getStoryBibleData(projectId);
  const arr = (data[prop] as Array<{ id: string }> | undefined) || [];
  (data as unknown as Record<string, unknown>)[prop] = arr.filter((item) => item.id !== rowId);
  return saveStoryBibleData(data);
}

export function exportTableAsJson(table: DbTableDefinition): void {
  const payload = table.rows.map((r) => ({
    _novel: r.novelTitle,
    _projectId: r.projectId,
    ...(typeof r.raw === 'object' && r.raw !== null ? r.raw : { value: r.raw }),
  }));
  downloadTextFile(
    `${table.name}.json`,
    JSON.stringify(payload, null, 2),
    'application/json'
  );
}

function escapeCsvCell(val: unknown): string {
  const str = String(val ?? '');
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function exportTableAsCsv(table: DbTableDefinition): void {
  const headers = ['novel', ...table.columns.map((c) => c.key), 'bytes'];
  const lines = [headers.map(escapeCsvCell).join(',')];

  for (const row of table.rows) {
    const cells = [
      row.novelTitle,
      ...table.columns.map((c) => row.columns[c.key] ?? ''),
      row.byteSize,
    ];
    lines.push(cells.map(escapeCsvCell).join(','));
  }

  downloadTextFile(`${table.name}.csv`, `${lines.join('\n')}\n`, 'text/csv;charset=utf-8');
}
