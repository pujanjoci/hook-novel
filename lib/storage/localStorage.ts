import {
  StoryBibleData,
  Project,
  ProjectStatus,
  Character,
  Relationship,
  Organization,
  Faction,
  Power,
  PowerTier,
  PowerSystemConfig,
  TierSystem,
  TierStage,
  TierConnection,
  Location,
  LoreEntry,
  Mystery,
  Foreshadowing,
  Arc,
  Chapter,
  TimelineEvent,
  PlotThread,
  ProgressionSnapshot,
  Note,
  EntityId,
  EditorPreferences,
  LocalStorageUsage,
} from '@/types/novel';
import { SAMPLE_PROJECT_DATA } from '@/data/sampleProject';

const STORAGE_KEY_PREFIX = 'novel_builder_data_v1_';
const ACTIVE_PROJECT_ID_KEY = 'novel_builder_active_project_id';
const PROJECT_LIST_KEY = 'novel_builder_project_list';
const EDITOR_PREFS_KEY = 'novel_builder_editor_prefs_v1';

export interface ProjectSummary {
  id: string;
  title: string;
  subtitle: string;
  genre: string;
  status: ProjectStatus;
  chapterCount: number;
  wordCount: number;
  targetWordCount: number;
  targetChapters: number;
  updatedAt: string;
  remoteNovelId?: string;
  remoteSlug?: string;
  isPublishedOnSite?: boolean;
}

export const DEFAULT_EDITOR_PREFERENCES: EditorPreferences = {
  theme: 'dark',
  fontFamily: 'serif',
  fontSize: 18,
  lineWidth: 'standard',
  focusMode: false,
};

export function countWords(text?: string): number {
  const trimmed = (text || '').trim();
  return trimmed ? trimmed.split(/\s+/).length : 0;
}

// Generate unique ID
export function generateId(prefix: string = 'id'): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).substring(2, 7)}`;
}

// Internal memory cache for SSR & fast reads
let memoryCache: { [key: string]: StoryBibleData } = {};

function isBrowser(): boolean {
  return typeof window !== 'undefined' && typeof window.localStorage !== 'undefined';
}

export const DEFAULT_BLANK_PROJECT_ID = 'proj-my-novel';

export function createDefaultTierSystems(
  projectId: string,
  legacyTiers?: PowerTier[]
): TierSystem[] {
  const now = new Date().toISOString();
  const baseStages: TierStage[] =
    legacyTiers && legacyTiers.length > 0
      ? legacyTiers.map((t, idx) => ({
          id: `stage-${projectId}-base-${idx}`,
          rank: t.level ?? idx,
          name: idx === 0 && !t.name.toLowerCase().includes('mortal') ? t.name : t.name,
          subRanks: [],
          description: t.description || '',
          requirements: '',
          connections: [],
        }))
      : [
          {
            id: `stage-${projectId}-mortal`,
            rank: 0,
            name: 'Mortal',
            subRanks: [],
            description: 'Unawakened baseline shared across paths.',
            requirements: '',
            connections: [],
          },
        ];

  return [
    {
      id: `ts-${projectId}-universal`,
      projectId,
      name: 'Mortal & Universal',
      domain: 'universal',
      isBaseline: true,
      color: 'slate',
      description: 'Shared baseline that other progression systems branch from or connect to.',
      stages: baseStages,
      createdAt: now,
      updatedAt: now,
    },
  ];
}

export function createBlankStoryBibleData(
  projectId: string = DEFAULT_BLANK_PROJECT_ID,
  title: string = 'Untitled Novel',
  genre: string = 'Fiction'
): StoryBibleData {
  const now = new Date().toISOString();
  return {
    project: {
      id: projectId,
      title: title || 'Untitled Novel',
      subtitle: '',
      status: 'planning',
      targetWordCount: 100000,
      currentWordCount: 0,
      targetChapters: 40,
      genre: genre || 'Fiction',
      tone: '',
      themes: [],
      logline: '',
      premise: '',
      elevatorPitch: '',
      coreConflict: '',
      centralQuestion: '',
      endingConcept: '',
      storyHook: '',
      protagonistGoal: '',
      stakes: '',
      centralMystery: '',
      storyPromise: '',
      whatMakesDifferent: '',
      storyFormula: '',
      protagonistId: '',
      mainOrganizationId: '',
      createdAt: now,
      updatedAt: now,
    },
    characters: [],
    relationships: [],
    organizations: [],
    factions: [],
    powerSystem: {
      id: `ps-${projectId}`,
      projectId,
      name: 'Primary Power System',
      origin: '',
      rules: [],
      limitations: [],
      costs: [],
      risks: [],
      progressionDescription: '',
      categories: ['Offensive', 'Defensive', 'Mental', 'Utility', 'Supernatural'],
      tiers: [
        { level: 0, name: 'Tier 0 — Dormant', description: 'Latent ability or unawakened potential.' },
        { level: 1, name: 'Tier 1 — Initiate', description: 'First manifestation and basic control.' },
        { level: 2, name: 'Tier 2 — Practitioner', description: 'Stable application and specialized technique.' },
        { level: 3, name: 'Tier 3 — Adept', description: 'Refined mastery under extreme pressure.' },
        { level: 4, name: 'Tier 4 — Master', description: 'Dominant command with wide influence.' },
        { level: 5, name: 'Tier 5 — Apex', description: 'Pinnacle power level exceeding normal boundaries.' },
      ],
      createdAt: now,
      updatedAt: now,
    },
    powers: [],
    locations: [],
    lore: [],
    worldOverview: {
      id: `wo-${projectId}`,
      projectId,
      history: '',
      geography: '',
      countries: '',
      cities: '',
      cultures: '',
      technology: '',
      supernaturalRules: '',
      religionBeliefs: '',
      importantEvents: '',
      updatedAt: now,
    },
    mysteries: [],
    foreshadowing: [],
    arcs: [],
    chapters: [],
    timeline: [],
    plotThreads: [],
    progressionSnapshots: [],
    notes: [],
    tierSystems: createDefaultTierSystems(projectId),
  };
}

export const DEFAULT_BLANK_PROJECT_DATA = createBlankStoryBibleData();

export function normalizeStoryBibleData(raw: StoryBibleData): StoryBibleData {
  const projectId = raw.project?.id || DEFAULT_BLANK_PROJECT_ID;
  const fallback = createBlankStoryBibleData(projectId, raw.project?.title || 'Untitled Novel', raw.project?.genre || 'Fiction');

  const chapters: Chapter[] = (raw.chapters || []).map((ch) => {
    const content = ch.content ?? '';
    const hasProse = content.trim().length > 0;
    const wordCount = hasProse ? countWords(content) : (ch.wordCount ?? 0);
    return {
      ...ch,
      projectId,
      content,
      contentHtml: ch.contentHtml,
      authorNotes: ch.authorNotes ?? '',
      mainCharacterIds: ch.mainCharacterIds || [],
      chronologicalEvents: ch.chronologicalEvents || [],
      characterDevelopment: ch.characterDevelopment || [],
      infoRevealed: ch.infoRevealed || [],
      infoHidden: ch.infoHidden || [],
      foreshadowingIds: ch.foreshadowingIds || [],
      consequences: ch.consequences || [],
      wordCount,
    };
  });

  const totalWords = chapters.reduce((sum, c) => sum + (c.wordCount || 0), 0);

  const rawTierSystems = raw.tierSystems;
  const tierSystems: TierSystem[] =
    Array.isArray(rawTierSystems) && rawTierSystems.length > 0
      ? rawTierSystems.map((sys) => ({
          ...sys,
          projectId,
          color: sys.color || 'sage',
          domain: sys.domain || 'custom',
          description: sys.description || '',
          stages: (sys.stages || []).map((st) => ({
            ...st,
            subRanks: st.subRanks || [],
            description: st.description || '',
            requirements: st.requirements || '',
            connections: (st.connections || []).map((conn: TierConnection) => ({
              ...conn,
              relation: conn.relation || 'branches_from',
            })),
          })),
        }))
      : createDefaultTierSystems(projectId, raw.powerSystem?.tiers);

  return {
    project: {
      ...fallback.project,
      ...raw.project,
      id: projectId,
      currentWordCount: totalWords,
      themes: raw.project?.themes || [],
    },
    characters: raw.characters || [],
    relationships: raw.relationships || [],
    organizations: raw.organizations || [],
    factions: raw.factions || [],
    powerSystem: raw.powerSystem || fallback.powerSystem,
    powers: raw.powers || [],
    locations: raw.locations || [],
    lore: raw.lore || [],
    worldOverview: raw.worldOverview || fallback.worldOverview,
    mysteries: raw.mysteries || [],
    foreshadowing: raw.foreshadowing || [],
    arcs: raw.arcs || [],
    chapters,
    timeline: raw.timeline || [],
    plotThreads: raw.plotThreads || [],
    progressionSnapshots: raw.progressionSnapshots || [],
    notes: raw.notes || [],
    tierSystems,
  };
}

function buildProjectSummary(data: StoryBibleData): ProjectSummary {
  const normalized = normalizeStoryBibleData(data);
  return {
    id: normalized.project.id,
    title: normalized.project.title,
    subtitle: normalized.project.subtitle || '',
    genre: normalized.project.genre || 'Fiction',
    status: normalized.project.status || 'planning',
    chapterCount: normalized.chapters.length,
    wordCount: normalized.project.currentWordCount || 0,
    targetWordCount: normalized.project.targetWordCount || 100000,
    targetChapters: normalized.project.targetChapters || 40,
    updatedAt: normalized.project.updatedAt || new Date().toISOString(),
    remoteNovelId: normalized.project.remoteNovelId,
    remoteSlug: normalized.project.remoteSlug,
    isPublishedOnSite: normalized.project.isPublishedOnSite,
  };
}

export function hasStoredProject(projectId: string): boolean {
  if (!projectId) return false;
  if (!isBrowser()) {
    return Boolean(memoryCache[projectId]) || projectId === DEFAULT_BLANK_PROJECT_ID;
  }
  return localStorage.getItem(`${STORAGE_KEY_PREFIX}${projectId}`) !== null;
}

// Read data (always returns a fresh normalized object, never a shared mutable singleton)
export function getStoryBibleData(projectId: string = DEFAULT_BLANK_PROJECT_ID): StoryBibleData {
  if (!isBrowser()) {
    if (memoryCache[projectId]) {
      return normalizeStoryBibleData(structuredClone(memoryCache[projectId]));
    }
    if (projectId === SAMPLE_PROJECT_DATA.project.id) {
      return normalizeStoryBibleData(structuredClone(SAMPLE_PROJECT_DATA));
    }
    return createBlankStoryBibleData(projectId);
  }

  const key = `${STORAGE_KEY_PREFIX}${projectId}`;
  try {
    const raw = localStorage.getItem(key);
    if (!raw) {
      const fresh = createBlankStoryBibleData(projectId);
      saveStoryBibleData(fresh);
      return fresh;
    }
    const parsed = JSON.parse(raw) as StoryBibleData;
    return normalizeStoryBibleData(parsed);
  } catch (err) {
    console.error('Failed to read from localStorage, creating fresh blank novel:', err);
    return createBlankStoryBibleData(projectId);
  }
}

// Save complete story bible data
export function saveStoryBibleData(data: StoryBibleData): { ok: boolean; error?: string } {
  if (!data?.project?.id) {
    return { ok: false, error: 'Invalid project payload.' };
  }
  const normalized = normalizeStoryBibleData(data);
  const projectId = normalized.project.id;
  normalized.project.updatedAt = new Date().toISOString();

  memoryCache[projectId] = normalized;

  if (isBrowser()) {
    try {
      const key = `${STORAGE_KEY_PREFIX}${projectId}`;
      localStorage.setItem(key, JSON.stringify(normalized));
      ensureProjectInList(normalized);
      broadcastStorageUpdate(projectId);
      return { ok: true };
    } catch (err: unknown) {
      console.error('Failed to save to localStorage:', err);
      const storageErr = err as { name?: string; code?: number };
      const isQuota =
        storageErr?.name === 'QuotaExceededError' ||
        storageErr?.code === 22 ||
        storageErr?.code === 1014;
      return {
        ok: false,
        error: isQuota
          ? 'Browser storage is full. Export a backup and remove unused novels.'
          : 'Failed to save changes to browser storage.',
      };
    }
  }
  return { ok: true };
}

/**
 * Rebuilds the project summary list directly from all novel_builder_data_v1_* keys in localStorage.
 * Guarantees the library never drifts out of sync with stored novels.
 */
export function syncProjectListFromStorage(): ProjectSummary[] {
  if (!isBrowser()) {
    return [buildProjectSummary(createBlankStoryBibleData(DEFAULT_BLANK_PROJECT_ID))];
  }

  const summaries: ProjectSummary[] = [];
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (!key || !key.startsWith(STORAGE_KEY_PREFIX)) continue;
      const raw = localStorage.getItem(key);
      if (!raw) continue;
      try {
        const parsed = JSON.parse(raw) as StoryBibleData;
        if (parsed?.project?.id) {
          summaries.push(buildProjectSummary(parsed));
        }
      } catch {
        // Ignore malformed entries
      }
    }

    if (summaries.length === 0) {
      const initial = createBlankStoryBibleData(DEFAULT_BLANK_PROJECT_ID, 'Untitled Novel', 'Fiction');
      saveStoryBibleData(initial);
      localStorage.setItem(ACTIVE_PROJECT_ID_KEY, initial.project.id);
      return [buildProjectSummary(initial)];
    }

    summaries.sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());
    localStorage.setItem(PROJECT_LIST_KEY, JSON.stringify(summaries));
    return summaries;
  } catch (err) {
    console.error('Failed to sync project list from localStorage:', err);
    return [];
  }
}

// Project list management
export function getProjectList(): ProjectSummary[] {
  if (!isBrowser()) {
    return [buildProjectSummary(createBlankStoryBibleData(DEFAULT_BLANK_PROJECT_ID))];
  }

  try {
    const raw = localStorage.getItem(PROJECT_LIST_KEY);
    if (!raw) {
      return syncProjectListFromStorage();
    }
    const parsed = JSON.parse(raw) as ProjectSummary[];
    if (!Array.isArray(parsed) || parsed.length === 0) {
      return syncProjectListFromStorage();
    }
    return parsed.sort(
      (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
    );
  } catch {
    return syncProjectListFromStorage();
  }
}

function ensureProjectInList(data: StoryBibleData): void {
  if (!isBrowser()) return;
  try {
    const list = getProjectListWithoutSyncFallback();
    const summary = buildProjectSummary(data);
    const index = list.findIndex((p) => p.id === summary.id);

    if (index >= 0) {
      list[index] = summary;
    } else {
      list.unshift(summary);
    }
    list.sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());
    localStorage.setItem(PROJECT_LIST_KEY, JSON.stringify(list));
  } catch (err) {
    console.error('Failed to update project list:', err);
  }
}

function getProjectListWithoutSyncFallback(): ProjectSummary[] {
  if (!isBrowser()) return [];
  try {
    const raw = localStorage.getItem(PROJECT_LIST_KEY);
    return raw ? (JSON.parse(raw) as ProjectSummary[]) : [];
  } catch {
    return [];
  }
}

export function getActiveProjectId(): string {
  if (!isBrowser()) return DEFAULT_BLANK_PROJECT_ID;
  const stored = localStorage.getItem(ACTIVE_PROJECT_ID_KEY);
  if (stored && hasStoredProject(stored)) {
    return stored;
  }
  const list = syncProjectListFromStorage();
  const nextId = list[0]?.id || DEFAULT_BLANK_PROJECT_ID;
  localStorage.setItem(ACTIVE_PROJECT_ID_KEY, nextId);
  return nextId;
}

export function setActiveProjectId(projectId: string): void {
  if (!isBrowser()) return;
  localStorage.setItem(ACTIVE_PROJECT_ID_KEY, projectId);
  broadcastStorageUpdate(projectId);
}

// Editor preferences (theme, typography, focus mode)
export function getEditorPreferences(): EditorPreferences {
  if (!isBrowser()) return { ...DEFAULT_EDITOR_PREFERENCES };
  try {
    const raw = localStorage.getItem(EDITOR_PREFS_KEY);
    if (!raw) return { ...DEFAULT_EDITOR_PREFERENCES };
    return { ...DEFAULT_EDITOR_PREFERENCES, ...JSON.parse(raw) };
  } catch {
    return { ...DEFAULT_EDITOR_PREFERENCES };
  }
}

export function saveEditorPreferences(prefs: EditorPreferences): void {
  if (!isBrowser()) return;
  try {
    localStorage.setItem(EDITOR_PREFS_KEY, JSON.stringify(prefs));
  } catch (err) {
    console.error('Failed to save editor preferences:', err);
  }
}

export function getLocalStorageUsage(): LocalStorageUsage {
  if (!isBrowser()) {
    return { usedBytes: 0, novelCount: 1, chapterCount: 0, totalWords: 0 };
  }
  let usedBytes = 0;
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && k.startsWith('novel_builder_')) {
        const val = localStorage.getItem(k) || '';
        usedBytes += (k.length + val.length) * 2; // UTF-16 byte estimate
      }
    }
  } catch {
    // ignore
  }
  const list = getProjectList();
  return {
    usedBytes,
    novelCount: list.length,
    chapterCount: list.reduce((acc, p) => acc + (p.chapterCount || 0), 0),
    totalWords: list.reduce((acc, p) => acc + (p.wordCount || 0), 0),
  };
}

// Storage update broadcaster (for multi-tab or local hooks)
const listeners = new Set<(projectId: string) => void>();

export function subscribeToStorageUpdates(callback: (projectId: string) => void): () => void {
  listeners.add(callback);
  return () => {
    listeners.delete(callback);
  };
}

function broadcastStorageUpdate(projectId: string): void {
  listeners.forEach((listener) => {
    try {
      listener(projectId);
    } catch (err) {
      console.error('Error in storage listener', err);
    }
  });
}

// Clear all data and reset to completely fresh blank novel
export function clearAllDataAndReset(): StoryBibleData {
  if (isBrowser()) {
    try {
      const keysToRemove: string[] = [];
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        if (
          k &&
          (k.startsWith(STORAGE_KEY_PREFIX) ||
            k === PROJECT_LIST_KEY ||
            k === ACTIVE_PROJECT_ID_KEY)
        ) {
          keysToRemove.push(k);
        }
      }
      keysToRemove.forEach((k) => localStorage.removeItem(k));
    } catch (err) {
      console.error('Failed to clear storage:', err);
    }
  }

  memoryCache = {};
  const blank = createBlankStoryBibleData(DEFAULT_BLANK_PROJECT_ID, 'Untitled Novel', 'Fiction');
  saveStoryBibleData(blank);
  setActiveProjectId(DEFAULT_BLANK_PROJECT_ID);
  return blank;
}

// Reset specific project to blank state
export function resetToBlankProject(projectId: string = DEFAULT_BLANK_PROJECT_ID): StoryBibleData {
  const existing = getStoryBibleData(projectId);
  const blank = createBlankStoryBibleData(
    projectId,
    existing?.project?.title || 'Untitled Novel',
    existing?.project?.genre || 'Fiction'
  );
  saveStoryBibleData(blank);
  setActiveProjectId(projectId);
  return blank;
}

// Reset sample data
export function resetToSampleProject(): StoryBibleData {
  const cloned = normalizeStoryBibleData(structuredClone(SAMPLE_PROJECT_DATA));
  saveStoryBibleData(cloned);
  setActiveProjectId(cloned.project.id);
  return cloned;
}

// Create new blank project
export function createBlankProject(title: string, genre: string = 'Fiction'): StoryBibleData {
  const projectId = generateId('proj');
  const newData = createBlankStoryBibleData(projectId, title || 'Untitled Novel', genre || 'Fiction');
  saveStoryBibleData(newData);
  setActiveProjectId(projectId);
  return newData;
}

// Duplicate an existing project
export function duplicateProject(projectId: string): StoryBibleData | null {
  if (!hasStoredProject(projectId)) return null;
  const source = getStoryBibleData(projectId);
  const newId = generateId('proj');
  const now = new Date().toISOString();
  const cloned = structuredClone(source);

  cloned.project = {
    ...cloned.project,
    id: newId,
    title: `${cloned.project.title} (Copy)`,
    remoteNovelId: undefined,
    remoteSlug: undefined,
    lastSyncedAt: undefined,
    isPublishedOnSite: false,
    createdAt: now,
    updatedAt: now,
  };
  cloned.powerSystem = { ...cloned.powerSystem, projectId: newId };
  cloned.worldOverview = { ...cloned.worldOverview, projectId: newId };
  cloned.characters = cloned.characters.map((x) => ({ ...x, projectId: newId }));
  cloned.relationships = cloned.relationships.map((x) => ({ ...x, projectId: newId }));
  cloned.organizations = cloned.organizations.map((x) => ({ ...x, projectId: newId }));
  cloned.factions = cloned.factions.map((x) => ({ ...x, projectId: newId }));
  cloned.powers = cloned.powers.map((x) => ({ ...x, projectId: newId }));
  cloned.locations = cloned.locations.map((x) => ({ ...x, projectId: newId }));
  cloned.lore = cloned.lore.map((x) => ({ ...x, projectId: newId }));
  cloned.mysteries = cloned.mysteries.map((x) => ({ ...x, projectId: newId }));
  cloned.foreshadowing = cloned.foreshadowing.map((x) => ({ ...x, projectId: newId }));
  cloned.arcs = cloned.arcs.map((x) => ({ ...x, projectId: newId }));
  cloned.chapters = cloned.chapters.map((x) => ({
    ...x,
    projectId: newId,
    remoteChapterId: undefined,
    remoteStatus: undefined,
    lastSyncedAt: undefined,
  }));
  cloned.timeline = cloned.timeline.map((x) => ({ ...x, projectId: newId }));
  cloned.plotThreads = cloned.plotThreads.map((x) => ({ ...x, projectId: newId }));
  cloned.progressionSnapshots = cloned.progressionSnapshots.map((x) => ({ ...x, projectId: newId }));
  cloned.notes = cloned.notes.map((x) => ({ ...x, projectId: newId }));
  if (cloned.tierSystems) {
    cloned.tierSystems = cloned.tierSystems.map((x) => ({ ...x, projectId: newId }));
  }

  saveStoryBibleData(cloned);
  setActiveProjectId(newId);
  return cloned;
}

// Delete project and return the next active projectId
export function deleteProject(projectId: string): string {
  delete memoryCache[projectId];
  if (!isBrowser()) return DEFAULT_BLANK_PROJECT_ID;

  try {
    localStorage.removeItem(`${STORAGE_KEY_PREFIX}${projectId}`);
    const list = getProjectListWithoutSyncFallback().filter((p) => p.id !== projectId);

    if (list.length === 0) {
      const fresh = createBlankStoryBibleData(generateId('proj'), 'Untitled Novel', 'Fiction');
      saveStoryBibleData(fresh);
      setActiveProjectId(fresh.project.id);
      return fresh.project.id;
    }

    localStorage.setItem(PROJECT_LIST_KEY, JSON.stringify(list));
    const currentActive = localStorage.getItem(ACTIVE_PROJECT_ID_KEY);
    if (currentActive === projectId || !currentActive || !hasStoredProject(currentActive)) {
      const nextId = list[0].id;
      setActiveProjectId(nextId);
      return nextId;
    }
    return currentActive;
  } catch (err) {
    console.error('Failed to delete project:', err);
    return DEFAULT_BLANK_PROJECT_ID;
  }
}

// Export single project JSON
export function exportProjectToJson(projectId: string): string {
  const data = getStoryBibleData(projectId);
  return JSON.stringify(
    {
      version: '1.0',
      exportedAt: new Date().toISOString(),
      storyBible: data,
    },
    null,
    2
  );
}

// Export all novels in localStorage as a full library backup
export function exportAllProjectsToJson(): string {
  const list = syncProjectListFromStorage();
  const novels = list.map((summary) => getStoryBibleData(summary.id));
  return JSON.stringify(
    {
      version: '2.0',
      type: 'novel-builder-library',
      exportedAt: new Date().toISOString(),
      activeProjectId: getActiveProjectId(),
      novels,
    },
    null,
    2
  );
}

// Import single-novel or full-library JSON
export function importProjectsFromJson(jsonString: string): {
  imported: StoryBibleData[];
  active: StoryBibleData;
} {
  try {
    const parsed = JSON.parse(jsonString);
    const rawNovels: StoryBibleData[] = Array.isArray(parsed?.novels)
      ? parsed.novels
      : [parsed?.storyBible || parsed];

    if (rawNovels.length === 0 || !rawNovels[0]?.project?.title) {
      throw new Error('Invalid project file format: missing project information.');
    }

    const imported = rawNovels.map((raw) => {
      const normalized = normalizeStoryBibleData(raw);
      saveStoryBibleData(normalized);
      return normalized;
    });

    const preferredActive =
      imported.find((n) => n.project.id === parsed?.activeProjectId) || imported[0];
    setActiveProjectId(preferredActive.project.id);
    return { imported, active: preferredActive };
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Unknown import error';
    throw new Error(`Failed to import project: ${message}`);
  }
}

// Backward-compatible single-project import helper
export function importProjectFromJson(jsonString: string): StoryBibleData {
  return importProjectsFromJson(jsonString).active;
}

// Save an already-constructed StoryBibleData (e.g. pulled from Google Sheets)
export function saveImportedStoryBible(storyBible: StoryBibleData): StoryBibleData {
  const normalized = normalizeStoryBibleData(storyBible);
  saveStoryBibleData(normalized);
  setActiveProjectId(normalized.project.id);
  return normalized;
}

export function isUntouchedBlankProject(data: StoryBibleData): boolean {
  const normalizedTitle = (data.project.title || '').trim().toLowerCase();
  const isPlaceholderIdentity =
    data.project.id === DEFAULT_BLANK_PROJECT_ID ||
    normalizedTitle === 'untitled novel' ||
    normalizedTitle === 'my novel';
  const hasProse = data.chapters.some((c) => countWords(c.content) > 0);

  return (
    !data.project.remoteNovelId &&
    isPlaceholderIdentity &&
    !hasProse &&
    data.characters.length === 0 &&
    data.arcs.length === 0 &&
    data.notes.length === 0 &&
    data.lore.length === 0 &&
    data.locations.length === 0 &&
    data.mysteries.length === 0 &&
    !data.project.premise &&
    !data.project.logline
  );
}

export function removeStoredProjectSilently(projectId: string): void {
  delete memoryCache[projectId];
  if (!isBrowser()) return;
  try {
    localStorage.removeItem(`${STORAGE_KEY_PREFIX}${projectId}`);
    syncProjectListFromStorage();
  } catch (err) {
    console.error('Failed to remove placeholder project:', err);
  }
}

function getProjectRichnessScore(data: StoryBibleData): number {
  return (
    data.characters.length +
    data.arcs.length +
    data.notes.length +
    data.lore.length +
    data.locations.length +
    data.mysteries.length +
    data.factions.length +
    data.organizations.length
  );
}

export function cleanupDuplicateAndPlaceholderProjects(): string | null {
  if (!isBrowser()) return null;
  try {
    const allProjects: StoryBibleData[] = [];
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (!key || !key.startsWith(STORAGE_KEY_PREFIX)) continue;
      const raw = localStorage.getItem(key);
      if (!raw) continue;
      try {
        const parsed = JSON.parse(raw) as StoryBibleData;
        if (parsed?.project?.id) {
          allProjects.push(normalizeStoryBibleData(parsed));
        }
      } catch {
        // Ignore malformed entries
      }
    }

    if (allProjects.length === 0) return null;

    const toDelete = new Set<string>();

    // 1. Deduplicate by remoteNovelId, keeping the richest/most recent copy
    const byRemoteId = new Map<string, StoryBibleData[]>();
    for (const p of allProjects) {
      if (p.project.remoteNovelId) {
        const group = byRemoteId.get(p.project.remoteNovelId) || [];
        group.push(p);
        byRemoteId.set(p.project.remoteNovelId, group);
      }
    }

    for (const group of byRemoteId.values()) {
      if (group.length <= 1) continue;
      group.sort((a, b) => {
        const richDiff = getProjectRichnessScore(b) - getProjectRichnessScore(a);
        if (richDiff !== 0) return richDiff;
        const wordDiff = (b.project.currentWordCount || 0) - (a.project.currentWordCount || 0);
        if (wordDiff !== 0) return wordDiff;
        return (
          new Date(b.project.updatedAt).getTime() - new Date(a.project.updatedAt).getTime()
        );
      });
      for (let i = 1; i < group.length; i++) {
        toDelete.add(group[i].project.id);
      }
    }

    // 2. Remove untouched placeholder novels ("My Novel" / "Untitled Novel") if any real novel exists
    const survivingCandidates = allProjects.filter((p) => !toDelete.has(p.project.id));
    const hasNonPlaceholder = survivingCandidates.some((p) => !isUntouchedBlankProject(p));
    if (hasNonPlaceholder) {
      for (const p of survivingCandidates) {
        if (isUntouchedBlankProject(p)) {
          toDelete.add(p.project.id);
        }
      }
    }

    for (const id of toDelete) {
      delete memoryCache[id];
      localStorage.removeItem(`${STORAGE_KEY_PREFIX}${id}`);
    }

    const synced = syncProjectListFromStorage();
    const currentActive = localStorage.getItem(ACTIVE_PROJECT_ID_KEY);
    if (!currentActive || toDelete.has(currentActive) || !hasStoredProject(currentActive)) {
      const nextActive = synced[0]?.id || null;
      if (nextActive) {
        localStorage.setItem(ACTIVE_PROJECT_ID_KEY, nextActive);
      }
      return nextActive;
    }

    return currentActive;
  } catch (err) {
    console.error('Failed to cleanup duplicate/placeholder projects:', err);
    return null;
  }
}

// -------------------------------------------------------------------------
// CRUD Helpers for individual entities
// -------------------------------------------------------------------------

export function updateProject(projectId: string, partial: Partial<Project>): Project {
  const data = getStoryBibleData(projectId);
  data.project = { ...data.project, ...partial, updatedAt: new Date().toISOString() };
  saveStoryBibleData(data);
  return data.project;
}

// CHARACTERS
export function createCharacter(projectId: string, char: Omit<Character, 'id' | 'projectId' | 'createdAt' | 'updatedAt'>): Character {
  const data = getStoryBibleData(projectId);
  const now = new Date().toISOString();
  const newChar: Character = {
    ...char,
    id: generateId('char'),
    projectId,
    createdAt: now,
    updatedAt: now,
  };
  data.characters.push(newChar);
  saveStoryBibleData(data);
  return newChar;
}

export function updateCharacter(projectId: string, characterId: EntityId, partial: Partial<Character>): Character | null {
  const data = getStoryBibleData(projectId);
  const index = data.characters.findIndex((c) => c.id === characterId);
  if (index === -1) return null;
  data.characters[index] = {
    ...data.characters[index],
    ...partial,
    updatedAt: new Date().toISOString(),
  };
  saveStoryBibleData(data);
  return data.characters[index];
}

export function deleteCharacter(projectId: string, characterId: EntityId): void {
  const data = getStoryBibleData(projectId);
  data.characters = data.characters.filter((c) => c.id !== characterId);
  data.relationships = data.relationships.filter(
    (r) => r.sourceCharacterId !== characterId && r.targetCharacterId !== characterId
  );
  saveStoryBibleData(data);
}

// RELATIONSHIPS
export function createRelationship(
  projectId: string,
  rel: Omit<Relationship, 'id' | 'projectId' | 'createdAt' | 'updatedAt'>
): Relationship {
  const data = getStoryBibleData(projectId);
  const now = new Date().toISOString();
  const newRel: Relationship = {
    ...rel,
    id: generateId('rel'),
    projectId,
    createdAt: now,
    updatedAt: now,
  };
  data.relationships.push(newRel);
  saveStoryBibleData(data);
  return newRel;
}

export function updateRelationship(
  projectId: string,
  relId: EntityId,
  partial: Partial<Relationship>
): Relationship | null {
  const data = getStoryBibleData(projectId);
  const index = data.relationships.findIndex((r) => r.id === relId);
  if (index === -1) return null;
  data.relationships[index] = {
    ...data.relationships[index],
    ...partial,
    updatedAt: new Date().toISOString(),
  };
  saveStoryBibleData(data);
  return data.relationships[index];
}

export function deleteRelationship(projectId: string, relId: EntityId): void {
  const data = getStoryBibleData(projectId);
  data.relationships = data.relationships.filter((r) => r.id !== relId);
  saveStoryBibleData(data);
}

// ORGANIZATIONS
export function createOrganization(
  projectId: string,
  org: Omit<Organization, 'id' | 'projectId' | 'createdAt' | 'updatedAt'>
): Organization {
  const data = getStoryBibleData(projectId);
  const now = new Date().toISOString();
  const newOrg: Organization = {
    ...org,
    id: generateId('org'),
    projectId,
    createdAt: now,
    updatedAt: now,
  };
  data.organizations.push(newOrg);
  saveStoryBibleData(data);
  return newOrg;
}

export function updateOrganization(
  projectId: string,
  orgId: EntityId,
  partial: Partial<Organization>
): Organization | null {
  const data = getStoryBibleData(projectId);
  const index = data.organizations.findIndex((o) => o.id === orgId);
  if (index === -1) return null;
  data.organizations[index] = {
    ...data.organizations[index],
    ...partial,
    updatedAt: new Date().toISOString(),
  };
  saveStoryBibleData(data);
  return data.organizations[index];
}

export function deleteOrganization(projectId: string, orgId: EntityId): void {
  const data = getStoryBibleData(projectId);
  data.organizations = data.organizations.filter((o) => o.id !== orgId);
  saveStoryBibleData(data);
}

// FACTIONS
export function createFaction(
  projectId: string,
  faction: Omit<Faction, 'id' | 'projectId' | 'createdAt' | 'updatedAt'>
): Faction {
  const data = getStoryBibleData(projectId);
  const now = new Date().toISOString();
  const newFaction: Faction = {
    ...faction,
    id: generateId('fac'),
    projectId,
    createdAt: now,
    updatedAt: now,
  };
  data.factions.push(newFaction);
  saveStoryBibleData(data);
  return newFaction;
}

export function updateFaction(
  projectId: string,
  factionId: EntityId,
  partial: Partial<Faction>
): Faction | null {
  const data = getStoryBibleData(projectId);
  const index = data.factions.findIndex((f) => f.id === factionId);
  if (index === -1) return null;
  data.factions[index] = {
    ...data.factions[index],
    ...partial,
    updatedAt: new Date().toISOString(),
  };
  saveStoryBibleData(data);
  return data.factions[index];
}

export function deleteFaction(projectId: string, factionId: EntityId): void {
  const data = getStoryBibleData(projectId);
  data.factions = data.factions.filter((f) => f.id !== factionId);
  saveStoryBibleData(data);
}

// POWER SYSTEM & POWERS
export function updatePowerSystem(
  projectId: string,
  partial: Partial<PowerSystemConfig>
): PowerSystemConfig {
  const data = getStoryBibleData(projectId);
  data.powerSystem = {
    ...data.powerSystem,
    ...partial,
    updatedAt: new Date().toISOString(),
  };
  saveStoryBibleData(data);
  return data.powerSystem;
}

export function createPower(
  projectId: string,
  power: Omit<Power, 'id' | 'projectId' | 'createdAt' | 'updatedAt'>
): Power {
  const data = getStoryBibleData(projectId);
  const now = new Date().toISOString();
  const newPower: Power = {
    ...power,
    id: generateId('pow'),
    projectId,
    createdAt: now,
    updatedAt: now,
  };
  data.powers.push(newPower);
  saveStoryBibleData(data);
  return newPower;
}

export function updatePower(
  projectId: string,
  powerId: EntityId,
  partial: Partial<Power>
): Power | null {
  const data = getStoryBibleData(projectId);
  const index = data.powers.findIndex((p) => p.id === powerId);
  if (index === -1) return null;
  data.powers[index] = {
    ...data.powers[index],
    ...partial,
    updatedAt: new Date().toISOString(),
  };
  saveStoryBibleData(data);
  return data.powers[index];
}

export function deletePower(projectId: string, powerId: EntityId): void {
  const data = getStoryBibleData(projectId);
  data.powers = data.powers.filter((p) => p.id !== powerId);
  saveStoryBibleData(data);
}

// WORLD & LOCATIONS & LORE
export function updateWorldOverview(
  projectId: string,
  partial: Partial<StoryBibleData['worldOverview']>
): StoryBibleData['worldOverview'] {
  const data = getStoryBibleData(projectId);
  data.worldOverview = {
    ...data.worldOverview,
    ...partial,
    updatedAt: new Date().toISOString(),
  };
  saveStoryBibleData(data);
  return data.worldOverview;
}

export function createLocation(
  projectId: string,
  loc: Omit<Location, 'id' | 'projectId' | 'createdAt' | 'updatedAt'>
): Location {
  const data = getStoryBibleData(projectId);
  const now = new Date().toISOString();
  const newLoc: Location = {
    ...loc,
    id: generateId('loc'),
    projectId,
    createdAt: now,
    updatedAt: now,
  };
  data.locations.push(newLoc);
  saveStoryBibleData(data);
  return newLoc;
}

export function updateLocation(
  projectId: string,
  locId: EntityId,
  partial: Partial<Location>
): Location | null {
  const data = getStoryBibleData(projectId);
  const index = data.locations.findIndex((l) => l.id === locId);
  if (index === -1) return null;
  data.locations[index] = {
    ...data.locations[index],
    ...partial,
    updatedAt: new Date().toISOString(),
  };
  saveStoryBibleData(data);
  return data.locations[index];
}

export function deleteLocation(projectId: string, locId: EntityId): void {
  const data = getStoryBibleData(projectId);
  data.locations = data.locations.filter((l) => l.id !== locId);
  saveStoryBibleData(data);
}

export function createLore(
  projectId: string,
  lore: Omit<LoreEntry, 'id' | 'projectId' | 'createdAt' | 'updatedAt'>
): LoreEntry {
  const data = getStoryBibleData(projectId);
  const now = new Date().toISOString();
  const newLore: LoreEntry = {
    ...lore,
    id: generateId('lore'),
    projectId,
    createdAt: now,
    updatedAt: now,
  };
  data.lore.push(newLore);
  saveStoryBibleData(data);
  return newLore;
}

export function updateLore(
  projectId: string,
  loreId: EntityId,
  partial: Partial<LoreEntry>
): LoreEntry | null {
  const data = getStoryBibleData(projectId);
  const index = data.lore.findIndex((l) => l.id === loreId);
  if (index === -1) return null;
  data.lore[index] = {
    ...data.lore[index],
    ...partial,
    updatedAt: new Date().toISOString(),
  };
  saveStoryBibleData(data);
  return data.lore[index];
}

export function deleteLore(projectId: string, loreId: EntityId): void {
  const data = getStoryBibleData(projectId);
  data.lore = data.lore.filter((l) => l.id !== loreId);
  saveStoryBibleData(data);
}

// MYSTERIES
export function createMystery(
  projectId: string,
  mystery: Omit<Mystery, 'id' | 'projectId' | 'createdAt' | 'updatedAt'>
): Mystery {
  const data = getStoryBibleData(projectId);
  const now = new Date().toISOString();
  const newMystery: Mystery = {
    ...mystery,
    id: generateId('myst'),
    projectId,
    createdAt: now,
    updatedAt: now,
  };
  data.mysteries.push(newMystery);
  saveStoryBibleData(data);
  return newMystery;
}

export function updateMystery(
  projectId: string,
  mysteryId: EntityId,
  partial: Partial<Mystery>
): Mystery | null {
  const data = getStoryBibleData(projectId);
  const index = data.mysteries.findIndex((m) => m.id === mysteryId);
  if (index === -1) return null;
  data.mysteries[index] = {
    ...data.mysteries[index],
    ...partial,
    updatedAt: new Date().toISOString(),
  };
  saveStoryBibleData(data);
  return data.mysteries[index];
}

export function deleteMystery(projectId: string, mysteryId: EntityId): void {
  const data = getStoryBibleData(projectId);
  data.mysteries = data.mysteries.filter((m) => m.id !== mysteryId);
  saveStoryBibleData(data);
}

// FORESHADOWING
export function createForeshadowing(
  projectId: string,
  foreshadow: Omit<Foreshadowing, 'id' | 'projectId' | 'createdAt' | 'updatedAt'>
): Foreshadowing {
  const data = getStoryBibleData(projectId);
  const now = new Date().toISOString();
  const newForeshadow: Foreshadowing = {
    ...foreshadow,
    id: generateId('fore'),
    projectId,
    createdAt: now,
    updatedAt: now,
  };
  data.foreshadowing.push(newForeshadow);
  saveStoryBibleData(data);
  return newForeshadow;
}

export function updateForeshadowing(
  projectId: string,
  foreshadowId: EntityId,
  partial: Partial<Foreshadowing>
): Foreshadowing | null {
  const data = getStoryBibleData(projectId);
  const index = data.foreshadowing.findIndex((f) => f.id === foreshadowId);
  if (index === -1) return null;
  data.foreshadowing[index] = {
    ...data.foreshadowing[index],
    ...partial,
    updatedAt: new Date().toISOString(),
  };
  saveStoryBibleData(data);
  return data.foreshadowing[index];
}

export function deleteForeshadowing(projectId: string, foreshadowId: EntityId): void {
  const data = getStoryBibleData(projectId);
  data.foreshadowing = data.foreshadowing.filter((f) => f.id !== foreshadowId);
  saveStoryBibleData(data);
}

// ARCS
export function createArc(
  projectId: string,
  arc: Omit<Arc, 'id' | 'projectId' | 'createdAt' | 'updatedAt'>
): Arc {
  const data = getStoryBibleData(projectId);
  const now = new Date().toISOString();
  const newArc: Arc = {
    ...arc,
    id: generateId('arc'),
    projectId,
    createdAt: now,
    updatedAt: now,
  };
  data.arcs.push(newArc);
  saveStoryBibleData(data);
  return newArc;
}

export function updateArc(
  projectId: string,
  arcId: EntityId,
  partial: Partial<Arc>
): Arc | null {
  const data = getStoryBibleData(projectId);
  const index = data.arcs.findIndex((a) => a.id === arcId);
  if (index === -1) return null;
  data.arcs[index] = {
    ...data.arcs[index],
    ...partial,
    updatedAt: new Date().toISOString(),
  };
  saveStoryBibleData(data);
  return data.arcs[index];
}

export function deleteArc(projectId: string, arcId: EntityId): void {
  const data = getStoryBibleData(projectId);
  data.arcs = data.arcs.filter((a) => a.id !== arcId);
  // Reset arcId in chapters that were in this arc
  data.chapters.forEach((c) => {
    if (c.arcId === arcId) c.arcId = undefined;
  });
  saveStoryBibleData(data);
}

// CHAPTERS
export function createChapter(
  projectId: string,
  chapter: Omit<Chapter, 'id' | 'projectId' | 'createdAt' | 'updatedAt'>
): Chapter {
  const data = getStoryBibleData(projectId);
  const now = new Date().toISOString();
  const newChapter: Chapter = {
    ...chapter,
    id: generateId('chap'),
    projectId,
    createdAt: now,
    updatedAt: now,
  };
  data.chapters.push(newChapter);
  saveStoryBibleData(data);
  return newChapter;
}

export function updateChapter(
  projectId: string,
  chapterId: EntityId,
  partial: Partial<Chapter>
): Chapter | null {
  const data = getStoryBibleData(projectId);
  const index = data.chapters.findIndex((c) => c.id === chapterId);
  if (index === -1) return null;
  data.chapters[index] = {
    ...data.chapters[index],
    ...partial,
    updatedAt: new Date().toISOString(),
  };
  saveStoryBibleData(data);
  return data.chapters[index];
}

export function deleteChapter(projectId: string, chapterId: EntityId): void {
  const data = getStoryBibleData(projectId);
  data.chapters = data.chapters.filter((c) => c.id !== chapterId);
  saveStoryBibleData(data);
}

// TIMELINE EVENTS
export function createTimelineEvent(
  projectId: string,
  event: Omit<TimelineEvent, 'id' | 'projectId' | 'createdAt' | 'updatedAt'>
): TimelineEvent {
  const data = getStoryBibleData(projectId);
  const now = new Date().toISOString();
  const newEvent: TimelineEvent = {
    ...event,
    id: generateId('time'),
    projectId,
    createdAt: now,
    updatedAt: now,
  };
  data.timeline.push(newEvent);
  saveStoryBibleData(data);
  return newEvent;
}

export function updateTimelineEvent(
  projectId: string,
  eventId: EntityId,
  partial: Partial<TimelineEvent>
): TimelineEvent | null {
  const data = getStoryBibleData(projectId);
  const index = data.timeline.findIndex((t) => t.id === eventId);
  if (index === -1) return null;
  data.timeline[index] = {
    ...data.timeline[index],
    ...partial,
    updatedAt: new Date().toISOString(),
  };
  saveStoryBibleData(data);
  return data.timeline[index];
}

export function deleteTimelineEvent(projectId: string, eventId: EntityId): void {
  const data = getStoryBibleData(projectId);
  data.timeline = data.timeline.filter((t) => t.id !== eventId);
  saveStoryBibleData(data);
}

// PLOT THREADS
export function createPlotThread(
  projectId: string,
  thread: Omit<PlotThread, 'id' | 'projectId' | 'createdAt' | 'updatedAt'>
): PlotThread {
  const data = getStoryBibleData(projectId);
  const now = new Date().toISOString();
  const newThread: PlotThread = {
    ...thread,
    id: generateId('pt'),
    projectId,
    createdAt: now,
    updatedAt: now,
  };
  data.plotThreads.push(newThread);
  saveStoryBibleData(data);
  return newThread;
}

export function updatePlotThread(
  projectId: string,
  threadId: EntityId,
  partial: Partial<PlotThread>
): PlotThread | null {
  const data = getStoryBibleData(projectId);
  const index = data.plotThreads.findIndex((t) => t.id === threadId);
  if (index === -1) return null;
  data.plotThreads[index] = {
    ...data.plotThreads[index],
    ...partial,
    updatedAt: new Date().toISOString(),
  };
  saveStoryBibleData(data);
  return data.plotThreads[index];
}

export function deletePlotThread(projectId: string, threadId: EntityId): void {
  const data = getStoryBibleData(projectId);
  data.plotThreads = data.plotThreads.filter((t) => t.id !== threadId);
  saveStoryBibleData(data);
}

// PROGRESSION SNAPSHOTS
export function createProgressionSnapshot(
  projectId: string,
  snapshot: Omit<ProgressionSnapshot, 'id' | 'projectId' | 'createdAt' | 'updatedAt'>
): ProgressionSnapshot {
  const data = getStoryBibleData(projectId);
  const now = new Date().toISOString();
  const newSnap: ProgressionSnapshot = {
    ...snapshot,
    id: generateId('prog'),
    projectId,
    createdAt: now,
    updatedAt: now,
  };
  data.progressionSnapshots.push(newSnap);
  saveStoryBibleData(data);
  return newSnap;
}

export function updateProgressionSnapshot(
  projectId: string,
  snapshotId: EntityId,
  partial: Partial<ProgressionSnapshot>
): ProgressionSnapshot | null {
  const data = getStoryBibleData(projectId);
  const index = data.progressionSnapshots.findIndex((s) => s.id === snapshotId);
  if (index === -1) return null;
  data.progressionSnapshots[index] = {
    ...data.progressionSnapshots[index],
    ...partial,
    updatedAt: new Date().toISOString(),
  };
  saveStoryBibleData(data);
  return data.progressionSnapshots[index];
}

export function deleteProgressionSnapshot(projectId: string, snapshotId: EntityId): void {
  const data = getStoryBibleData(projectId);
  data.progressionSnapshots = data.progressionSnapshots.filter((s) => s.id !== snapshotId);
  saveStoryBibleData(data);
}

// NOTES
export function createNote(
  projectId: string,
  note: Omit<Note, 'id' | 'projectId' | 'createdAt' | 'updatedAt'>
): Note {
  const data = getStoryBibleData(projectId);
  const now = new Date().toISOString();
  const newNote: Note = {
    ...note,
    id: generateId('note'),
    projectId,
    createdAt: now,
    updatedAt: now,
  };
  data.notes.push(newNote);
  saveStoryBibleData(data);
  return newNote;
}

export function updateNote(
  projectId: string,
  noteId: EntityId,
  partial: Partial<Note>
): Note | null {
  const data = getStoryBibleData(projectId);
  const index = data.notes.findIndex((n) => n.id === noteId);
  if (index === -1) return null;
  data.notes[index] = {
    ...data.notes[index],
    ...partial,
    updatedAt: new Date().toISOString(),
  };
  saveStoryBibleData(data);
  return data.notes[index];
}

export function deleteNote(projectId: string, noteId: EntityId): void {
  const data = getStoryBibleData(projectId);
  data.notes = data.notes.filter((n) => n.id !== noteId);
  saveStoryBibleData(data);
}
