 'use client';

import React, {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
  useRef,
} from 'react';
import { usePathname, useRouter } from 'next/navigation';
import {
  StoryBibleData,
  Project,
  Character,
  Relationship,
  Organization,
  Faction,
  Power,
  PowerSystemConfig,
  TierSystem,
  Location,
  LoreEntry,
  Mystery,
  Foreshadowing,
  Arc,
  Chapter,
  RemoteChapterStatus,
  TimelineEvent,
  PlotThread,
  ProgressionSnapshot,
  Note,
  EntityId,
  EditorPreferences,
  LocalStorageUsage,
} from '@/types/novel';
import {
  getStoryBibleData,
  saveStoryBibleData,
  getActiveProjectId,
  setActiveProjectId,
  getProjectList,
  syncProjectListFromStorage,
  hasStoredProject,
  ProjectSummary,
  resetToSampleProject,
  saveImportedStoryBible,
  createBlankProject,
  duplicateProject as storageDuplicateProject,
  deleteProject as deleteStorageProject,
  exportProjectToJson,
  exportAllProjectsToJson,
  importProjectsFromJson,
  DEFAULT_BLANK_PROJECT_ID,
  DEFAULT_BLANK_PROJECT_DATA,
  DEFAULT_EDITOR_PREFERENCES,
  getEditorPreferences,
  saveEditorPreferences,
  getLocalStorageUsage,
  normalizeStoryBibleData,
  countWords,
  generateId,
  clearAllDataAndReset,
  resetToBlankProject,
  isUntouchedBlankProject,
  removeStoredProjectSilently,
  cleanupDuplicateAndPlaceholderProjects,
} from '@/lib/storage/localStorage';
import {
  fetchRemoteNovels,
  fetchRemoteChapters,
  buildStoryBibleFromRemote,
  parseSheetContentForEditor,
} from '@/lib/sheets/client';
import { downloadTextFile } from '@/lib/export/manuscript';

export type SaveStatus = 'saved' | 'saving' | 'unsaved' | 'error';

interface ProjectContextValue {
  data: StoryBibleData;
  projectId: string;
  projectsList: ProjectSummary[];
  saveStatus: SaveStatus;
  isHydrated: boolean;
  isSyncingFromSheets: boolean;
  syncNovelsFromSheets: (options?: { silent?: boolean }) => Promise<void>;
  lastSavedAt: string | null;
  storageUsage: LocalStorageUsage;
  editorPrefs: EditorPreferences;
  updateEditorPrefs: (partial: Partial<EditorPreferences>) => void;
  isAssistantOpen: boolean;
  setIsAssistantOpen: (open: boolean) => void;
  isSearchOpen: boolean;
  setIsSearchOpen: (open: boolean) => void;
  quickAddType: string | null;
  setQuickAddType: (type: string | null) => void;
  toast: { message: string; type?: 'success' | 'info' | 'error' } | null;
  showToast: (message: string, type?: 'success' | 'info' | 'error') => void;

  // Multi-novel actions
  switchProject: (projectId: string, destination?: string) => void;
  createNewProject: (title: string, genre?: string) => StoryBibleData;
  deleteCurrentProject: () => void;
  deleteProjectById: (targetId: string) => void;
  duplicateProjectById: (targetId: string) => StoryBibleData | null;
  resetToSample: () => void;
  clearAllDataAndStartFresh: () => void;
  resetProjectToBlank: () => void;
  exportProject: () => void;
  exportAllProjects: () => void;
  importProject: (jsonStr: string) => boolean;
  reloadFromStorage: () => void;

  // Entity updates
  updateProject: (partial: Partial<Project>) => void;
  createCharacter: (char: Omit<Character, 'id' | 'projectId' | 'createdAt' | 'updatedAt'>) => Character;
  updateCharacter: (charId: EntityId, partial: Partial<Character>) => void;
  deleteCharacter: (charId: EntityId) => void;

  createRelationship: (rel: Omit<Relationship, 'id' | 'projectId' | 'createdAt' | 'updatedAt'>) => Relationship;
  updateRelationship: (relId: EntityId, partial: Partial<Relationship>) => void;
  deleteRelationship: (relId: EntityId) => void;

  createOrganization: (org: Omit<Organization, 'id' | 'projectId' | 'createdAt' | 'updatedAt'>) => Organization;
  updateOrganization: (orgId: EntityId, partial: Partial<Organization>) => void;
  deleteOrganization: (orgId: EntityId) => void;

  createFaction: (faction: Omit<Faction, 'id' | 'projectId' | 'createdAt' | 'updatedAt'>) => Faction;
  updateFaction: (factionId: EntityId, partial: Partial<Faction>) => void;
  deleteFaction: (factionId: EntityId) => void;

  updatePowerSystem: (partial: Partial<PowerSystemConfig>) => void;
  createPower: (power: Omit<Power, 'id' | 'projectId' | 'createdAt' | 'updatedAt'>) => Power;
  updatePower: (powerId: EntityId, partial: Partial<Power>) => void;
  deletePower: (powerId: EntityId) => void;

  createTierSystem: (
    sys: Omit<TierSystem, 'id' | 'projectId' | 'createdAt' | 'updatedAt'>
  ) => TierSystem;
  updateTierSystem: (sysId: EntityId, partial: Partial<TierSystem>) => void;
  deleteTierSystem: (sysId: EntityId) => void;

  updateWorldOverview: (partial: Partial<StoryBibleData['worldOverview']>) => void;
  createLocation: (loc: Omit<Location, 'id' | 'projectId' | 'createdAt' | 'updatedAt'>) => Location;
  updateLocation: (locId: EntityId, partial: Partial<Location>) => void;
  deleteLocation: (locId: EntityId) => void;

  createLore: (lore: Omit<LoreEntry, 'id' | 'projectId' | 'createdAt' | 'updatedAt'>) => LoreEntry;
  updateLore: (loreId: EntityId, partial: Partial<LoreEntry>) => void;
  deleteLore: (loreId: EntityId) => void;

  createMystery: (mystery: Omit<Mystery, 'id' | 'projectId' | 'createdAt' | 'updatedAt'>) => Mystery;
  updateMystery: (mysteryId: EntityId, partial: Partial<Mystery>) => void;
  deleteMystery: (mysteryId: EntityId) => void;

  createForeshadowing: (f: Omit<Foreshadowing, 'id' | 'projectId' | 'createdAt' | 'updatedAt'>) => Foreshadowing;
  updateForeshadowing: (fId: EntityId, partial: Partial<Foreshadowing>) => void;
  deleteForeshadowing: (fId: EntityId) => void;

  createArc: (arc: Omit<Arc, 'id' | 'projectId' | 'createdAt' | 'updatedAt'>) => Arc;
  updateArc: (arcId: EntityId, partial: Partial<Arc>) => void;
  deleteArc: (arcId: EntityId) => void;

  createChapter: (chap: Omit<Chapter, 'id' | 'projectId' | 'createdAt' | 'updatedAt'>) => Chapter;
  updateChapter: (chapId: EntityId, partial: Partial<Chapter>) => void;
  deleteChapter: (chapId: EntityId) => void;
  markProjectSynced: (partial: Partial<Project>) => void;
  markChapterSynced: (
    chapId: EntityId,
    syncMeta: {
      remoteChapterId?: string;
      remoteStatus?: RemoteChapterStatus;
      lastSyncedAt?: string;
    }
  ) => void;
  mergePulledChapters: (
    remoteChapters: Array<{
      remoteChapterId: string;
      number: number;
      title: string;
      content: string;
      contentHtml?: string;
      wordCount: number;
      status: RemoteChapterStatus;
      createdAt?: string;
      publishedAt?: string | null;
    }>,
    projectUpdates?: Partial<Project>
  ) => void;
  importRemoteStoryBible: (storyBible: StoryBibleData) => StoryBibleData;

  createTimelineEvent: (event: Omit<TimelineEvent, 'id' | 'projectId' | 'createdAt' | 'updatedAt'>) => TimelineEvent;
  updateTimelineEvent: (eventId: EntityId, partial: Partial<TimelineEvent>) => void;
  deleteTimelineEvent: (eventId: EntityId) => void;

  createPlotThread: (thread: Omit<PlotThread, 'id' | 'projectId' | 'createdAt' | 'updatedAt'>) => PlotThread;
  updatePlotThread: (threadId: EntityId, partial: Partial<PlotThread>) => void;
  deletePlotThread: (threadId: EntityId) => void;

  createProgressionSnapshot: (snap: Omit<ProgressionSnapshot, 'id' | 'projectId' | 'createdAt' | 'updatedAt'>) => ProgressionSnapshot;
  updateProgressionSnapshot: (snapId: EntityId, partial: Partial<ProgressionSnapshot>) => void;
  deleteProgressionSnapshot: (snapId: EntityId) => void;

  createNote: (note: Omit<Note, 'id' | 'projectId' | 'createdAt' | 'updatedAt'>) => Note;
  updateNote: (noteId: EntityId, partial: Partial<Note>) => void;
  deleteNote: (noteId: EntityId) => void;
}

const ProjectContext = createContext<ProjectContextValue | null>(null);

// Module-level locks prevent React 19 Strict Mode double-mount races
let activeSheetsSyncPromise: Promise<void> | null = null;
let hasAutoSyncedSheetsSession = false;

function extractProjectIdFromPath(pathname: string | null): string | null {
  if (!pathname) return null;
  const match = pathname.match(/^\/write\/projects\/([^/]+)/);
  return match ? match[1] : null;
}

export function ProjectProvider({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();

  const [projectId, setProjectIdState] = useState<string>(DEFAULT_BLANK_PROJECT_ID);
  const [data, setData] = useState<StoryBibleData>(DEFAULT_BLANK_PROJECT_DATA);
  const [projectsList, setProjectsList] = useState<ProjectSummary[]>([]);
  const [saveStatus, setSaveStatus] = useState<SaveStatus>('saved');
  const [isHydrated, setIsHydrated] = useState(false);
  const [isSyncingFromSheets, setIsSyncingFromSheets] = useState(false);
  const [lastSavedAt, setLastSavedAt] = useState<string | null>(null);
  const [storageUsage, setStorageUsage] = useState<LocalStorageUsage>({
    usedBytes: 0,
    novelCount: 1,
    chapterCount: 0,
    totalWords: 0,
  });
  const [editorPrefs, setEditorPrefs] = useState<EditorPreferences>(DEFAULT_EDITOR_PREFERENCES);
  const [isAssistantOpen, setIsAssistantOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [quickAddType, setQuickAddType] = useState<string | null>(null);
  const [toast, setToast] = useState<{ message: string; type?: 'success' | 'info' | 'error' } | null>(
    null
  );

  const dataRef = useRef<StoryBibleData>(DEFAULT_BLANK_PROJECT_DATA);
  const projectIdRef = useRef<string>(DEFAULT_BLANK_PROJECT_ID);
  const pendingSaveRef = useRef<StoryBibleData | null>(null);
  const saveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const showToast = useCallback(
    (message: string, type: 'success' | 'info' | 'error' = 'success') => {
      setToast({ message, type });
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
      toastTimerRef.current = setTimeout(() => {
        setToast(null);
      }, 3200);
    },
    []
  );

  const refreshMeta = useCallback(() => {
    setProjectsList(getProjectList());
    setStorageUsage(getLocalStorageUsage());
  }, []);

  const applyThemeClass = useCallback((_theme: 'dark' | 'light') => {
    // Theme is scoped to .writer-studio in AppLayout.tsx so hook-novel's reader theme is untouched.
  }, []);

  const updateEditorPrefs = useCallback(
    (partial: Partial<EditorPreferences>) => {
      setEditorPrefs((prev) => {
        const next = { ...prev, ...partial };
        saveEditorPreferences(next);
        if (partial.theme) {
          applyThemeClass(partial.theme);
        }
        return next;
      });
    },
    [applyThemeClass]
  );

  const flushPendingSave = useCallback(() => {
    if (saveTimerRef.current) {
      clearTimeout(saveTimerRef.current);
      saveTimerRef.current = null;
    }
    const pending = pendingSaveRef.current;
    if (!pending) return;

    pendingSaveRef.current = null;
    const res = saveStoryBibleData(pending);
    if (res.ok) {
      setSaveStatus('saved');
      setLastSavedAt(new Date().toISOString());
      refreshMeta();
    } else {
      setSaveStatus('error');
      showToast(res.error || 'Failed to save to localStorage', 'error');
    }
  }, [refreshMeta, showToast]);

  const commitImmediately = useCallback(
    (updater: (prev: StoryBibleData) => StoryBibleData): StoryBibleData => {
      if (saveTimerRef.current) {
        clearTimeout(saveTimerRef.current);
        saveTimerRef.current = null;
      }
      pendingSaveRef.current = null;

      const next = normalizeStoryBibleData(updater(dataRef.current));
      dataRef.current = next;
      setData(next);

      const res = saveStoryBibleData(next);
      if (res.ok) {
        setSaveStatus('saved');
        setLastSavedAt(new Date().toISOString());
        refreshMeta();
      } else {
        setSaveStatus('error');
        showToast(res.error || 'Failed to save to localStorage', 'error');
      }
      return next;
    },
    [refreshMeta, showToast]
  );

  const updateStateAndSave = useCallback(
    (updater: (prev: StoryBibleData) => StoryBibleData) => {
      const next = normalizeStoryBibleData(updater(dataRef.current));
      dataRef.current = next;
      pendingSaveRef.current = next;
      setData(next);
      setSaveStatus('saving');

      if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
      saveTimerRef.current = setTimeout(() => {
        flushPendingSave();
      }, 350);
    },
    [flushPendingSave]
  );

  // Hydrate from localStorage on mount
  useEffect(() => {
    let cancelled = false;
    queueMicrotask(() => {
      if (cancelled) return;
      cleanupDuplicateAndPlaceholderProjects();
      const syncedList = syncProjectListFromStorage();
      const prefs = getEditorPreferences();
      setEditorPrefs(prefs);
      applyThemeClass(prefs.theme);

      const urlProjectId = extractProjectIdFromPath(pathname);
      const activeId =
        urlProjectId && hasStoredProject(urlProjectId) ? urlProjectId : getActiveProjectId();

      if (urlProjectId && hasStoredProject(urlProjectId)) {
        setActiveProjectId(urlProjectId);
      }

      const loaded = getStoryBibleData(activeId);
      dataRef.current = loaded;
      projectIdRef.current = activeId;
      setProjectIdState(activeId);
      setData(loaded);
      setProjectsList(syncedList);
      setStorageUsage(getLocalStorageUsage());
      setLastSavedAt(loaded.project.updatedAt || new Date().toISOString());
      setIsHydrated(true);
    });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Sync novels from Google Sheets into localStorage (non-destructive & Strict-Mode safe)
  const syncNovelsFromSheets = useCallback(
    async (options?: { silent?: boolean }) => {
      if (activeSheetsSyncPromise) {
        await activeSheetsSyncPromise;
        return;
      }

      setIsSyncingFromSheets(true);

      const run = async () => {
        try {
          const remoteNovels = await fetchRemoteNovels();
          cleanupDuplicateAndPlaceholderProjects();
          const localList = syncProjectListFromStorage();
          const missingRemotes = remoteNovels.filter(
            (rn) => !localList.some((lp) => lp.remoteNovelId === rn.id)
          );

          if (missingRemotes.length > 0) {
            const importedList: StoryBibleData[] = [];
            for (const rn of missingRemotes) {
              const remoteChapters = await fetchRemoteChapters(rn.id, true);
              const built = buildStoryBibleFromRemote(rn, remoteChapters);
              saveStoryBibleData(built);
              importedList.push(built);
            }

            if (importedList.length > 0 && isUntouchedBlankProject(dataRef.current)) {
              const first = importedList[0];
              setActiveProjectId(first.project.id);
              dataRef.current = first;
              projectIdRef.current = first.project.id;
              setProjectIdState(first.project.id);
              setData(first);
              removeStoredProjectSilently(DEFAULT_BLANK_PROJECT_ID);
            }

            const survivingId = cleanupDuplicateAndPlaceholderProjects();
            if (survivingId && survivingId !== projectIdRef.current) {
              const nextLoaded = getStoryBibleData(survivingId);
              dataRef.current = nextLoaded;
              projectIdRef.current = survivingId;
              setProjectIdState(survivingId);
              setData(nextLoaded);
            }

            refreshMeta();
            showToast(
              importedList.length === 1
                ? `Loaded "${importedList[0].project.title}" from Google Sheets`
                : `Loaded ${importedList.length} novels from Google Sheets`
            );
          } else {
            const survivingId = cleanupDuplicateAndPlaceholderProjects();
            if (survivingId && survivingId !== projectIdRef.current) {
              const nextLoaded = getStoryBibleData(survivingId);
              dataRef.current = nextLoaded;
              projectIdRef.current = survivingId;
              setProjectIdState(survivingId);
              setData(nextLoaded);
            }
            refreshMeta();

            if (!options?.silent) {
              // If active project is linked to Sheets, pull any missing remote chapters
              const activeRemoteId = dataRef.current.project.remoteNovelId;
              if (activeRemoteId) {
                const remoteChapters = await fetchRemoteChapters(activeRemoteId, true);
                const localChapters = dataRef.current.chapters;
                const missingChapters = remoteChapters.filter(
                  (rc) =>
                    !localChapters.some(
                      (lc) => lc.remoteChapterId === rc.id || lc.chapterNumber === rc.number
                    )
                );
                if (missingChapters.length > 0) {
                  const mapped = missingChapters.map((rc) => {
                    const parsed = parseSheetContentForEditor(rc.content);
                    return {
                      remoteChapterId: rc.id,
                      number: rc.number,
                      title: rc.title,
                      content: parsed.content,
                      contentHtml: parsed.contentHtml,
                      wordCount: countWords(parsed.content) || rc.wordCount,
                      status: rc.status,
                      createdAt: rc.createdAt,
                      publishedAt: rc.publishedAt,
                    };
                  });
                  const now = new Date().toISOString();
                  commitImmediately((prev) => {
                    const nextChapters = [...prev.chapters];
                    for (const m of mapped) {
                      nextChapters.push({
                        id: generateId('chap'),
                        projectId: prev.project.id,
                        chapterNumber: m.number,
                        title: m.title,
                        status:
                          m.status === 'published'
                            ? 'final'
                            : m.status === 'archived'
                            ? 'revised'
                            : 'drafting',
                        mainCharacterIds: [],
                        summary: '',
                        purpose: '',
                        chronologicalEvents: [],
                        characterDevelopment: [],
                        infoRevealed: [],
                        infoHidden: [],
                        foreshadowingIds: [],
                        consequences: [],
                        cliffhanger: '',
                        content: m.content,
                        contentHtml: m.contentHtml,
                        authorNotes: '',
                        wordCount: m.wordCount,
                        order: m.number,
                        remoteChapterId: m.remoteChapterId,
                        remoteStatus: m.status,
                        lastSyncedAt: now,
                        createdAt: m.createdAt || now,
                        updatedAt: now,
                      });
                    }
                    nextChapters.sort(
                      (a, b) => (a.chapterNumber || a.order) - (b.chapterNumber || b.order)
                    );
                    return { ...prev, chapters: nextChapters };
                  });
                  showToast(`Pulled ${mapped.length} new chapter(s) from Google Sheets`);
                } else {
                  showToast('All Google Sheet novels are already in your workspace', 'info');
                }
              } else {
                showToast('All Google Sheet novels are already in your workspace', 'info');
              }
            }
          }
        } catch (err) {
          if (!options?.silent) {
            showToast(
              err instanceof Error ? err.message : 'Failed to sync from Google Sheets',
              'error'
            );
          }
        } finally {
          activeSheetsSyncPromise = null;
          setIsSyncingFromSheets(false);
        }
      };

      activeSheetsSyncPromise = run();
      await activeSheetsSyncPromise;
    },
    [commitImmediately, refreshMeta, showToast]
  );

  // Auto-discover Google Sheet novels once per session after localStorage hydration
  useEffect(() => {
    if (!isHydrated || hasAutoSyncedSheetsSession) return;
    hasAutoSyncedSheetsSession = true;
    queueMicrotask(() => {
      void syncNovelsFromSheets({ silent: true });
    });
  }, [isHydrated, syncNovelsFromSheets]);

  // Sync URL /projects/[projectId]/... with active project
  useEffect(() => {
    if (!isHydrated) return;

    const urlProjectId = extractProjectIdFromPath(pathname);
    if (urlProjectId && urlProjectId !== projectIdRef.current && hasStoredProject(urlProjectId)) {
      queueMicrotask(() => {
        flushPendingSave();
        setActiveProjectId(urlProjectId);
        const loaded = getStoryBibleData(urlProjectId);
        dataRef.current = loaded;
        projectIdRef.current = urlProjectId;
        setProjectIdState(urlProjectId);
        setData(loaded);
        refreshMeta();
      });
    }
  }, [pathname, isHydrated, flushPendingSave, refreshMeta]);

  // Flush pending saves when tab hides or closes + cross-tab storage listener
  useEffect(() => {
    const handleBeforeUnload = () => {
      flushPendingSave();
    };
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'hidden') {
        flushPendingSave();
      }
    };
    const handleStorageEvent = (e: StorageEvent) => {
      if (!e.key || !e.key.startsWith('novel_builder_')) return;
      const currentId = projectIdRef.current;
      if (e.key === `novel_builder_data_v1_${currentId}` && !pendingSaveRef.current) {
        const fresh = getStoryBibleData(currentId);
        dataRef.current = fresh;
        setData(fresh);
      }
      refreshMeta();
    };

    window.addEventListener('beforeunload', handleBeforeUnload);
    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('storage', handleStorageEvent);

    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('storage', handleStorageEvent);
    };
  }, [flushPendingSave, refreshMeta]);

  // Keyboard shortcut Ctrl+K for search
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Multi-novel actions
  const switchProject = useCallback(
    (newId: string, destination?: string) => {
      flushPendingSave();
      setActiveProjectId(newId);
      const loaded = getStoryBibleData(newId);
      dataRef.current = loaded;
      projectIdRef.current = newId;
      setProjectIdState(newId);
      setData(loaded);
      refreshMeta();

      if (destination) {
        router.push(destination);
      } else if (pathname && pathname.startsWith('/write/projects/')) {
        router.push(`/write/projects/${newId}`);
      }
    },
    [flushPendingSave, refreshMeta, router, pathname]
  );

  const reloadFromStorage = useCallback(() => {
    if (saveTimerRef.current) {
      clearTimeout(saveTimerRef.current);
      saveTimerRef.current = null;
    }
    pendingSaveRef.current = null;

    const syncedList = syncProjectListFromStorage();
    const activeId = getActiveProjectId();
    const loaded = getStoryBibleData(activeId);
    dataRef.current = loaded;
    projectIdRef.current = activeId;
    setProjectIdState(activeId);
    setData(loaded);
    setProjectsList(syncedList);
    setStorageUsage(getLocalStorageUsage());
    setSaveStatus('saved');
  }, []);

  const createNewProject = useCallback(
    (title: string, genre: string = 'Fiction'): StoryBibleData => {
      flushPendingSave();
      const created = createBlankProject(title, genre);
      dataRef.current = created;
      projectIdRef.current = created.project.id;
      setProjectIdState(created.project.id);
      setData(created);
      refreshMeta();
      showToast(`Created "${created.project.title}"`);
      router.push(`/write/projects/${created.project.id}`);
      return created;
    },
    [flushPendingSave, refreshMeta, showToast, router]
  );

  const deleteProjectById = useCallback(
    (targetId: string) => {
      flushPendingSave();
      const deletingActive = targetId === projectIdRef.current;
      const nextId = deleteStorageProject(targetId);
      const loaded = getStoryBibleData(nextId);
      dataRef.current = loaded;
      projectIdRef.current = nextId;
      setProjectIdState(nextId);
      setData(loaded);
      refreshMeta();
      showToast('Novel deleted', 'info');

      if (deletingActive && pathname && pathname.startsWith('/write/projects/')) {
        router.push(`/write/projects/${nextId}`);
      }
    },
    [flushPendingSave, refreshMeta, showToast, pathname, router]
  );

  const deleteCurrentProject = useCallback(() => {
    deleteProjectById(projectIdRef.current);
  }, [deleteProjectById]);

  const duplicateProjectById = useCallback(
    (targetId: string): StoryBibleData | null => {
      flushPendingSave();
      const cloned = storageDuplicateProject(targetId);
      if (!cloned) return null;
      dataRef.current = cloned;
      projectIdRef.current = cloned.project.id;
      setProjectIdState(cloned.project.id);
      setData(cloned);
      refreshMeta();
      showToast(`Duplicated "${cloned.project.title}"`);
      router.push(`/write/projects/${cloned.project.id}`);
      return cloned;
    },
    [flushPendingSave, refreshMeta, showToast, router]
  );

  const resetToSample = useCallback(() => {
    flushPendingSave();
    const sample = resetToSampleProject();
    dataRef.current = sample;
    projectIdRef.current = sample.project.id;
    setProjectIdState(sample.project.id);
    setData(sample);
    refreshMeta();
    showToast('Loaded sample novel');
    router.push(`/write/projects/${sample.project.id}`);
  }, [flushPendingSave, refreshMeta, showToast, router]);

  const clearAllDataAndStartFresh = useCallback(() => {
    if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    pendingSaveRef.current = null;
    const blank = clearAllDataAndReset();
    dataRef.current = blank;
    projectIdRef.current = blank.project.id;
    setProjectIdState(blank.project.id);
    setData(blank);
    refreshMeta();
    showToast('Cleared all data. Ready for your new novel.', 'info');
    router.push('/write');
  }, [refreshMeta, showToast, router]);

  const resetProjectToBlank = useCallback(() => {
    if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    pendingSaveRef.current = null;
    const blank = resetToBlankProject(projectIdRef.current);
    dataRef.current = blank;
    setData(blank);
    refreshMeta();
    showToast('Novel reset to blank state', 'info');
  }, [refreshMeta, showToast]);

  const exportProject = useCallback(() => {
    flushPendingSave();
    const jsonStr = exportProjectToJson(projectIdRef.current);
    const slug =
      dataRef.current.project.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') ||
      'novel';
    downloadTextFile(`${slug}-backup.json`, jsonStr, 'application/json');
    showToast('Exported novel JSON backup');
  }, [flushPendingSave, showToast]);

  const exportAllProjects = useCallback(() => {
    flushPendingSave();
    const jsonStr = exportAllProjectsToJson();
    downloadTextFile('novel-builder-all-novels-backup.json', jsonStr, 'application/json');
    showToast('Exported full library backup');
  }, [flushPendingSave, showToast]);

  const importProject = useCallback(
    (jsonStr: string) => {
      try {
        flushPendingSave();
        const { imported, active } = importProjectsFromJson(jsonStr);
        dataRef.current = active;
        projectIdRef.current = active.project.id;
        setProjectIdState(active.project.id);
        setData(active);
        refreshMeta();
        showToast(
          imported.length > 1
            ? `Imported ${imported.length} novels`
            : `Imported "${active.project.title}"`
        );
        router.push(`/write/projects/${active.project.id}`);
        return true;
      } catch (err: unknown) {
        const message = err instanceof Error ? err.message : 'Import failed';
        showToast(message, 'error');
        return false;
      }
    },
    [flushPendingSave, refreshMeta, showToast, router]
  );

  // ENTITY METHODS
  const updateProjectDetails = useCallback(
    (partial: Partial<Project>) => {
      updateStateAndSave((prev) => ({
        ...prev,
        project: { ...prev.project, ...partial, updatedAt: new Date().toISOString() },
      }));
    },
    [updateStateAndSave]
  );

  // Characters
  const createCharacter = useCallback(
    (char: Omit<Character, 'id' | 'projectId' | 'createdAt' | 'updatedAt'>) => {
      const now = new Date().toISOString();
      const created: Character = {
        ...char,
        id: generateId('char'),
        projectId: projectIdRef.current,
        createdAt: now,
        updatedAt: now,
      };
      commitImmediately((prev) => ({
        ...prev,
        characters: [...prev.characters, created],
      }));
      showToast(`Created character ${created.name}`);
      return created;
    },
    [commitImmediately, showToast]
  );

  const updateCharacter = useCallback(
    (charId: EntityId, partial: Partial<Character>) => {
      updateStateAndSave((prev) => {
        const index = prev.characters.findIndex((c) => c.id === charId);
        if (index === -1) return prev;
        const updated = [...prev.characters];
        updated[index] = { ...updated[index], ...partial, updatedAt: new Date().toISOString() };
        return { ...prev, characters: updated };
      });
    },
    [updateStateAndSave]
  );

  const deleteCharacter = useCallback(
    (charId: EntityId) => {
      commitImmediately((prev) => ({
        ...prev,
        characters: prev.characters.filter((c) => c.id !== charId),
        relationships: prev.relationships.filter(
          (r) => r.sourceCharacterId !== charId && r.targetCharacterId !== charId
        ),
      }));
      showToast('Character deleted', 'info');
    },
    [commitImmediately, showToast]
  );

  // Relationships
  const createRelationship = useCallback(
    (rel: Omit<Relationship, 'id' | 'projectId' | 'createdAt' | 'updatedAt'>) => {
      const now = new Date().toISOString();
      const created: Relationship = {
        ...rel,
        id: generateId('rel'),
        projectId: projectIdRef.current,
        createdAt: now,
        updatedAt: now,
      };
      commitImmediately((prev) => ({
        ...prev,
        relationships: [...prev.relationships, created],
      }));
      showToast('Created character relationship');
      return created;
    },
    [commitImmediately, showToast]
  );

  const updateRelationship = useCallback(
    (relId: EntityId, partial: Partial<Relationship>) => {
      updateStateAndSave((prev) => {
        const index = prev.relationships.findIndex((r) => r.id === relId);
        if (index === -1) return prev;
        const updated = [...prev.relationships];
        updated[index] = { ...updated[index], ...partial, updatedAt: new Date().toISOString() };
        return { ...prev, relationships: updated };
      });
    },
    [updateStateAndSave]
  );

  const deleteRelationship = useCallback(
    (relId: EntityId) => {
      commitImmediately((prev) => ({
        ...prev,
        relationships: prev.relationships.filter((r) => r.id !== relId),
      }));
      showToast('Relationship removed', 'info');
    },
    [commitImmediately, showToast]
  );

  // Organizations
  const createOrganization = useCallback(
    (org: Omit<Organization, 'id' | 'projectId' | 'createdAt' | 'updatedAt'>) => {
      const now = new Date().toISOString();
      const created: Organization = {
        ...org,
        id: generateId('org'),
        projectId: projectIdRef.current,
        createdAt: now,
        updatedAt: now,
      };
      commitImmediately((prev) => ({
        ...prev,
        organizations: [...prev.organizations, created],
      }));
      showToast(`Created organization ${created.name}`);
      return created;
    },
    [commitImmediately, showToast]
  );

  const updateOrganization = useCallback(
    (orgId: EntityId, partial: Partial<Organization>) => {
      updateStateAndSave((prev) => {
        const index = prev.organizations.findIndex((o) => o.id === orgId);
        if (index === -1) return prev;
        const updated = [...prev.organizations];
        updated[index] = { ...updated[index], ...partial, updatedAt: new Date().toISOString() };
        return { ...prev, organizations: updated };
      });
    },
    [updateStateAndSave]
  );

  const deleteOrganization = useCallback(
    (orgId: EntityId) => {
      commitImmediately((prev) => ({
        ...prev,
        organizations: prev.organizations.filter((o) => o.id !== orgId),
      }));
      showToast('Organization deleted', 'info');
    },
    [commitImmediately, showToast]
  );

  // Factions
  const createFaction = useCallback(
    (faction: Omit<Faction, 'id' | 'projectId' | 'createdAt' | 'updatedAt'>) => {
      const now = new Date().toISOString();
      const created: Faction = {
        ...faction,
        id: generateId('fac'),
        projectId: projectIdRef.current,
        createdAt: now,
        updatedAt: now,
      };
      commitImmediately((prev) => ({
        ...prev,
        factions: [...prev.factions, created],
      }));
      showToast(`Created faction ${created.name}`);
      return created;
    },
    [commitImmediately, showToast]
  );

  const updateFaction = useCallback(
    (factionId: EntityId, partial: Partial<Faction>) => {
      updateStateAndSave((prev) => {
        const index = prev.factions.findIndex((f) => f.id === factionId);
        if (index === -1) return prev;
        const updated = [...prev.factions];
        updated[index] = { ...updated[index], ...partial, updatedAt: new Date().toISOString() };
        return { ...prev, factions: updated };
      });
    },
    [updateStateAndSave]
  );

  const deleteFaction = useCallback(
    (factionId: EntityId) => {
      commitImmediately((prev) => ({
        ...prev,
        factions: prev.factions.filter((f) => f.id !== factionId),
      }));
      showToast('Faction deleted', 'info');
    },
    [commitImmediately, showToast]
  );

  // Power System & Powers
  const updatePowerSystem = useCallback(
    (partial: Partial<PowerSystemConfig>) => {
      updateStateAndSave((prev) => ({
        ...prev,
        powerSystem: { ...prev.powerSystem, ...partial, updatedAt: new Date().toISOString() },
      }));
    },
    [updateStateAndSave]
  );

  const createPower = useCallback(
    (power: Omit<Power, 'id' | 'projectId' | 'createdAt' | 'updatedAt'>) => {
      const now = new Date().toISOString();
      const created: Power = {
        ...power,
        id: generateId('pow'),
        projectId: projectIdRef.current,
        createdAt: now,
        updatedAt: now,
      };
      commitImmediately((prev) => ({
        ...prev,
        powers: [...prev.powers, created],
      }));
      showToast(`Created power ${created.name}`);
      return created;
    },
    [commitImmediately, showToast]
  );

  const updatePower = useCallback(
    (powerId: EntityId, partial: Partial<Power>) => {
      updateStateAndSave((prev) => {
        const index = prev.powers.findIndex((p) => p.id === powerId);
        if (index === -1) return prev;
        const updated = [...prev.powers];
        updated[index] = { ...updated[index], ...partial, updatedAt: new Date().toISOString() };
        return { ...prev, powers: updated };
      });
    },
    [updateStateAndSave]
  );

  const deletePower = useCallback(
    (powerId: EntityId) => {
      commitImmediately((prev) => ({
        ...prev,
        powers: prev.powers.filter((p) => p.id !== powerId),
      }));
      showToast('Power deleted', 'info');
    },
    [commitImmediately, showToast]
  );

  // Connected Tier Systems
  const createTierSystem = useCallback(
    (sys: Omit<TierSystem, 'id' | 'projectId' | 'createdAt' | 'updatedAt'>) => {
      const now = new Date().toISOString();
      const created: TierSystem = {
        ...sys,
        id: generateId('ts'),
        projectId: projectIdRef.current,
        createdAt: now,
        updatedAt: now,
      };
      commitImmediately((prev) => ({
        ...prev,
        tierSystems: [...(prev.tierSystems || []), created],
      }));
      showToast(`Created tier system "${created.name}"`);
      return created;
    },
    [commitImmediately, showToast]
  );

  const updateTierSystem = useCallback(
    (sysId: EntityId, partial: Partial<TierSystem>) => {
      updateStateAndSave((prev) => {
        const list = prev.tierSystems || [];
        const index = list.findIndex((s) => s.id === sysId);
        if (index === -1) return prev;
        const nextSys: TierSystem = {
          ...list[index],
          ...partial,
          updatedAt: new Date().toISOString(),
        };
        const validStageIds = new Set(nextSys.stages.map((st) => st.id));
        const updatedList = list.map((s, idx) => {
          if (idx === index) return nextSys;
          return {
            ...s,
            stages: s.stages.map((st) => ({
              ...st,
              connections: st.connections.filter(
                (conn) => conn.targetSystemId !== sysId || validStageIds.has(conn.targetStageId)
              ),
            })),
          };
        });
        return { ...prev, tierSystems: updatedList };
      });
    },
    [updateStateAndSave]
  );

  const deleteTierSystem = useCallback(
    (sysId: EntityId) => {
      commitImmediately((prev) => ({
        ...prev,
        tierSystems: (prev.tierSystems || [])
          .filter((s) => s.id !== sysId)
          .map((s) => ({
            ...s,
            stages: s.stages.map((st) => ({
              ...st,
              connections: st.connections.filter((conn) => conn.targetSystemId !== sysId),
            })),
          })),
      }));
      showToast('Tier system deleted', 'info');
    },
    [commitImmediately, showToast]
  );

  // World & Locations & Lore
  const updateWorldOverview = useCallback(
    (partial: Partial<StoryBibleData['worldOverview']>) => {
      updateStateAndSave((prev) => ({
        ...prev,
        worldOverview: { ...prev.worldOverview, ...partial, updatedAt: new Date().toISOString() },
      }));
    },
    [updateStateAndSave]
  );

  const createLocation = useCallback(
    (loc: Omit<Location, 'id' | 'projectId' | 'createdAt' | 'updatedAt'>) => {
      const now = new Date().toISOString();
      const created: Location = {
        ...loc,
        id: generateId('loc'),
        projectId: projectIdRef.current,
        createdAt: now,
        updatedAt: now,
      };
      commitImmediately((prev) => ({
        ...prev,
        locations: [...prev.locations, created],
      }));
      showToast(`Created location ${created.name}`);
      return created;
    },
    [commitImmediately, showToast]
  );

  const updateLocation = useCallback(
    (locId: EntityId, partial: Partial<Location>) => {
      updateStateAndSave((prev) => {
        const index = prev.locations.findIndex((l) => l.id === locId);
        if (index === -1) return prev;
        const updated = [...prev.locations];
        updated[index] = { ...updated[index], ...partial, updatedAt: new Date().toISOString() };
        return { ...prev, locations: updated };
      });
    },
    [updateStateAndSave]
  );

  const deleteLocation = useCallback(
    (locId: EntityId) => {
      commitImmediately((prev) => ({
        ...prev,
        locations: prev.locations.filter((l) => l.id !== locId),
      }));
      showToast('Location deleted', 'info');
    },
    [commitImmediately, showToast]
  );

  const createLore = useCallback(
    (lore: Omit<LoreEntry, 'id' | 'projectId' | 'createdAt' | 'updatedAt'>) => {
      const now = new Date().toISOString();
      const created: LoreEntry = {
        ...lore,
        id: generateId('lore'),
        projectId: projectIdRef.current,
        createdAt: now,
        updatedAt: now,
      };
      commitImmediately((prev) => ({
        ...prev,
        lore: [...prev.lore, created],
      }));
      showToast(`Created lore entry "${created.title}"`);
      return created;
    },
    [commitImmediately, showToast]
  );

  const updateLore = useCallback(
    (loreId: EntityId, partial: Partial<LoreEntry>) => {
      updateStateAndSave((prev) => {
        const index = prev.lore.findIndex((l) => l.id === loreId);
        if (index === -1) return prev;
        const updated = [...prev.lore];
        updated[index] = { ...updated[index], ...partial, updatedAt: new Date().toISOString() };
        return { ...prev, lore: updated };
      });
    },
    [updateStateAndSave]
  );

  const deleteLore = useCallback(
    (loreId: EntityId) => {
      commitImmediately((prev) => ({
        ...prev,
        lore: prev.lore.filter((l) => l.id !== loreId),
      }));
      showToast('Lore entry deleted', 'info');
    },
    [commitImmediately, showToast]
  );

  // Mysteries
  const createMystery = useCallback(
    (mystery: Omit<Mystery, 'id' | 'projectId' | 'createdAt' | 'updatedAt'>) => {
      const now = new Date().toISOString();
      const created: Mystery = {
        ...mystery,
        id: generateId('myst'),
        projectId: projectIdRef.current,
        createdAt: now,
        updatedAt: now,
      };
      commitImmediately((prev) => ({
        ...prev,
        mysteries: [...prev.mysteries, created],
      }));
      showToast(`Created mystery "${created.name}"`);
      return created;
    },
    [commitImmediately, showToast]
  );

  const updateMystery = useCallback(
    (mysteryId: EntityId, partial: Partial<Mystery>) => {
      updateStateAndSave((prev) => {
        const index = prev.mysteries.findIndex((m) => m.id === mysteryId);
        if (index === -1) return prev;
        const updated = [...prev.mysteries];
        updated[index] = { ...updated[index], ...partial, updatedAt: new Date().toISOString() };
        return { ...prev, mysteries: updated };
      });
    },
    [updateStateAndSave]
  );

  const deleteMystery = useCallback(
    (mysteryId: EntityId) => {
      commitImmediately((prev) => ({
        ...prev,
        mysteries: prev.mysteries.filter((m) => m.id !== mysteryId),
      }));
      showToast('Mystery deleted', 'info');
    },
    [commitImmediately, showToast]
  );

  // Foreshadowing
  const createForeshadowing = useCallback(
    (f: Omit<Foreshadowing, 'id' | 'projectId' | 'createdAt' | 'updatedAt'>) => {
      const now = new Date().toISOString();
      const created: Foreshadowing = {
        ...f,
        id: generateId('fore'),
        projectId: projectIdRef.current,
        createdAt: now,
        updatedAt: now,
      };
      commitImmediately((prev) => ({
        ...prev,
        foreshadowing: [...prev.foreshadowing, created],
      }));
      showToast('Created foreshadowing clue');
      return created;
    },
    [commitImmediately, showToast]
  );

  const updateForeshadowing = useCallback(
    (fId: EntityId, partial: Partial<Foreshadowing>) => {
      updateStateAndSave((prev) => {
        const index = prev.foreshadowing.findIndex((f) => f.id === fId);
        if (index === -1) return prev;
        const updated = [...prev.foreshadowing];
        updated[index] = { ...updated[index], ...partial, updatedAt: new Date().toISOString() };
        return { ...prev, foreshadowing: updated };
      });
    },
    [updateStateAndSave]
  );

  const deleteForeshadowing = useCallback(
    (fId: EntityId) => {
      commitImmediately((prev) => ({
        ...prev,
        foreshadowing: prev.foreshadowing.filter((f) => f.id !== fId),
      }));
      showToast('Foreshadowing removed', 'info');
    },
    [commitImmediately, showToast]
  );

  // Arcs
  const createArc = useCallback(
    (arc: Omit<Arc, 'id' | 'projectId' | 'createdAt' | 'updatedAt'>) => {
      const now = new Date().toISOString();
      const created: Arc = {
        ...arc,
        id: generateId('arc'),
        projectId: projectIdRef.current,
        createdAt: now,
        updatedAt: now,
      };
      commitImmediately((prev) => ({
        ...prev,
        arcs: [...prev.arcs, created],
      }));
      showToast(`Created Arc ${created.arcNumber}: ${created.title}`);
      return created;
    },
    [commitImmediately, showToast]
  );

  const updateArc = useCallback(
    (arcId: EntityId, partial: Partial<Arc>) => {
      updateStateAndSave((prev) => {
        const index = prev.arcs.findIndex((a) => a.id === arcId);
        if (index === -1) return prev;
        const updated = [...prev.arcs];
        updated[index] = { ...updated[index], ...partial, updatedAt: new Date().toISOString() };
        return { ...prev, arcs: updated };
      });
    },
    [updateStateAndSave]
  );

  const deleteArc = useCallback(
    (arcId: EntityId) => {
      commitImmediately((prev) => ({
        ...prev,
        arcs: prev.arcs.filter((a) => a.id !== arcId),
        chapters: prev.chapters.map((c) => (c.arcId === arcId ? { ...c, arcId: undefined } : c)),
      }));
      showToast('Arc deleted', 'info');
    },
    [commitImmediately, showToast]
  );

  // Chapters
  const createChapter = useCallback(
    (chap: Omit<Chapter, 'id' | 'projectId' | 'createdAt' | 'updatedAt'>) => {
      const now = new Date().toISOString();
      const content = chap.content ?? '';
      const wordCount = content.trim() ? countWords(content) : (chap.wordCount ?? 0);
      const created: Chapter = {
        ...chap,
        content,
        authorNotes: chap.authorNotes ?? '',
        wordCount,
        id: generateId('chap'),
        projectId: projectIdRef.current,
        createdAt: now,
        updatedAt: now,
      };
      commitImmediately((prev) => ({
        ...prev,
        chapters: [...prev.chapters, created],
      }));
      showToast(`Created Chapter ${created.chapterNumber}: ${created.title}`);
      return created;
    },
    [commitImmediately, showToast]
  );

  const updateChapter = useCallback(
    (chapId: EntityId, partial: Partial<Chapter>) => {
      updateStateAndSave((prev) => {
        const index = prev.chapters.findIndex((c) => c.id === chapId);
        if (index === -1) return prev;
        const prevChap = prev.chapters[index];
        const nextPartial = { ...partial };

        if (nextPartial.content !== undefined) {
          nextPartial.wordCount = countWords(nextPartial.content);
          if (
            !prevChap.content?.trim() &&
            nextPartial.content.trim().length > 0 &&
            (prevChap.status === 'idea' || prevChap.status === 'planned') &&
            nextPartial.status === undefined
          ) {
            nextPartial.status = 'drafting';
          }
        }

        const updated = [...prev.chapters];
        updated[index] = {
          ...prevChap,
          ...nextPartial,
          updatedAt: new Date().toISOString(),
        };
        return { ...prev, chapters: updated };
      });
    },
    [updateStateAndSave]
  );

  const deleteChapter = useCallback(
    (chapId: EntityId) => {
      commitImmediately((prev) => ({
        ...prev,
        chapters: prev.chapters.filter((c) => c.id !== chapId),
      }));
      showToast('Chapter deleted', 'info');
    },
    [commitImmediately, showToast]
  );

  const markProjectSynced = useCallback(
    (partial: Partial<Project>) => {
      commitImmediately((prev) => ({
        ...prev,
        project: {
          ...prev.project,
          ...partial,
        },
      }));
    },
    [commitImmediately]
  );

  const markChapterSynced = useCallback(
    (
      chapId: EntityId,
      syncMeta: {
        remoteChapterId?: string;
        remoteStatus?: RemoteChapterStatus;
        lastSyncedAt?: string;
      }
    ) => {
      commitImmediately((prev) => {
        const index = prev.chapters.findIndex((c) => c.id === chapId);
        if (index === -1) return prev;
        const updated = [...prev.chapters];
        const prevChap = updated[index];
        updated[index] = {
          ...prevChap,
          remoteChapterId: syncMeta.remoteChapterId ?? prevChap.remoteChapterId,
          remoteStatus: syncMeta.remoteStatus ?? prevChap.remoteStatus,
          lastSyncedAt: syncMeta.lastSyncedAt ?? prevChap.lastSyncedAt,
          updatedAt: syncMeta.lastSyncedAt ?? prevChap.updatedAt,
        };
        return { ...prev, chapters: updated };
      });
    },
    [commitImmediately]
  );

  const mergePulledChapters = useCallback(
    (
      remoteChapters: Array<{
        remoteChapterId: string;
        number: number;
        title: string;
        content: string;
        contentHtml?: string;
        wordCount: number;
        status: RemoteChapterStatus;
        createdAt?: string;
        publishedAt?: string | null;
      }>,
      projectUpdates?: Partial<Project>
    ) => {
      const now = new Date().toISOString();
      commitImmediately((prev) => {
        const nextChapters = [...prev.chapters];

        for (const remote of remoteChapters) {
          let idx = nextChapters.findIndex((c) => c.remoteChapterId === remote.remoteChapterId);
          if (idx === -1) {
            idx = nextChapters.findIndex((c) => c.chapterNumber === remote.number);
          }

          if (idx >= 0) {
            const existing = nextChapters[idx];
            nextChapters[idx] = {
              ...existing,
              chapterNumber: remote.number,
              order: remote.number,
              title: remote.title,
              content: remote.content,
              contentHtml: remote.contentHtml ?? existing.contentHtml,
              wordCount: remote.wordCount,
              remoteChapterId: remote.remoteChapterId,
              remoteStatus: remote.status,
              lastSyncedAt: now,
              updatedAt: now,
            };
          } else {
            nextChapters.push({
              id: generateId('chap'),
              projectId: prev.project.id,
              chapterNumber: remote.number,
              title: remote.title,
              status:
                remote.status === 'published'
                  ? 'final'
                  : remote.status === 'archived'
                  ? 'revised'
                  : 'drafting',
              mainCharacterIds: [],
              summary: '',
              purpose: '',
              chronologicalEvents: [],
              characterDevelopment: [],
              infoRevealed: [],
              infoHidden: [],
              foreshadowingIds: [],
              consequences: [],
              cliffhanger: '',
              content: remote.content,
              contentHtml: remote.contentHtml,
              authorNotes: '',
              wordCount: remote.wordCount,
              order: remote.number,
              remoteChapterId: remote.remoteChapterId,
              remoteStatus: remote.status,
              lastSyncedAt: now,
              createdAt: remote.createdAt || now,
              updatedAt: now,
            });
          }
        }

        nextChapters.sort((a, b) => (a.chapterNumber || a.order) - (b.chapterNumber || b.order));

        return {
          ...prev,
          project: projectUpdates
            ? { ...prev.project, ...projectUpdates, lastSyncedAt: now }
            : prev.project,
          chapters: nextChapters,
        };
      });
    },
    [commitImmediately]
  );

  const importRemoteStoryBible = useCallback(
    (storyBible: StoryBibleData): StoryBibleData => {
      flushPendingSave();
      const saved = saveImportedStoryBible(storyBible);
      dataRef.current = saved;
      projectIdRef.current = saved.project.id;
      setProjectIdState(saved.project.id);
      setData(saved);
      refreshMeta();
      showToast(`Imported "${saved.project.title}" from Google Sheet`);
      router.push(`/write/projects/${saved.project.id}`);
      return saved;
    },
    [flushPendingSave, refreshMeta, showToast, router]
  );

  // Timeline
  const createTimelineEvent = useCallback(
    (event: Omit<TimelineEvent, 'id' | 'projectId' | 'createdAt' | 'updatedAt'>) => {
      const now = new Date().toISOString();
      const created: TimelineEvent = {
        ...event,
        id: generateId('time'),
        projectId: projectIdRef.current,
        createdAt: now,
        updatedAt: now,
      };
      commitImmediately((prev) => ({
        ...prev,
        timeline: [...prev.timeline, created],
      }));
      showToast(`Added timeline event "${created.title}"`);
      return created;
    },
    [commitImmediately, showToast]
  );

  const updateTimelineEvent = useCallback(
    (eventId: EntityId, partial: Partial<TimelineEvent>) => {
      updateStateAndSave((prev) => {
        const index = prev.timeline.findIndex((t) => t.id === eventId);
        if (index === -1) return prev;
        const updated = [...prev.timeline];
        updated[index] = { ...updated[index], ...partial, updatedAt: new Date().toISOString() };
        return { ...prev, timeline: updated };
      });
    },
    [updateStateAndSave]
  );

  const deleteTimelineEvent = useCallback(
    (eventId: EntityId) => {
      commitImmediately((prev) => ({
        ...prev,
        timeline: prev.timeline.filter((t) => t.id !== eventId),
      }));
      showToast('Timeline event removed', 'info');
    },
    [commitImmediately, showToast]
  );

  // Plot Threads
  const createPlotThread = useCallback(
    (thread: Omit<PlotThread, 'id' | 'projectId' | 'createdAt' | 'updatedAt'>) => {
      const now = new Date().toISOString();
      const created: PlotThread = {
        ...thread,
        id: generateId('pt'),
        projectId: projectIdRef.current,
        createdAt: now,
        updatedAt: now,
      };
      commitImmediately((prev) => ({
        ...prev,
        plotThreads: [...prev.plotThreads, created],
      }));
      showToast(`Created plot thread "${created.name}"`);
      return created;
    },
    [commitImmediately, showToast]
  );

  const updatePlotThread = useCallback(
    (threadId: EntityId, partial: Partial<PlotThread>) => {
      updateStateAndSave((prev) => {
        const index = prev.plotThreads.findIndex((t) => t.id === threadId);
        if (index === -1) return prev;
        const updated = [...prev.plotThreads];
        updated[index] = { ...updated[index], ...partial, updatedAt: new Date().toISOString() };
        return { ...prev, plotThreads: updated };
      });
    },
    [updateStateAndSave]
  );

  const deletePlotThread = useCallback(
    (threadId: EntityId) => {
      commitImmediately((prev) => ({
        ...prev,
        plotThreads: prev.plotThreads.filter((t) => t.id !== threadId),
      }));
      showToast('Plot thread removed', 'info');
    },
    [commitImmediately, showToast]
  );

  // Progression Snapshots
  const createProgressionSnapshot = useCallback(
    (snap: Omit<ProgressionSnapshot, 'id' | 'projectId' | 'createdAt' | 'updatedAt'>) => {
      const now = new Date().toISOString();
      const created: ProgressionSnapshot = {
        ...snap,
        id: generateId('prog'),
        projectId: projectIdRef.current,
        createdAt: now,
        updatedAt: now,
      };
      commitImmediately((prev) => ({
        ...prev,
        progressionSnapshots: [...prev.progressionSnapshots, created],
      }));
      showToast('Added progression milestone');
      return created;
    },
    [commitImmediately, showToast]
  );

  const updateProgressionSnapshot = useCallback(
    (snapId: EntityId, partial: Partial<ProgressionSnapshot>) => {
      updateStateAndSave((prev) => {
        const index = prev.progressionSnapshots.findIndex((s) => s.id === snapId);
        if (index === -1) return prev;
        const updated = [...prev.progressionSnapshots];
        updated[index] = { ...updated[index], ...partial, updatedAt: new Date().toISOString() };
        return { ...prev, progressionSnapshots: updated };
      });
    },
    [updateStateAndSave]
  );

  const deleteProgressionSnapshot = useCallback(
    (snapId: EntityId) => {
      commitImmediately((prev) => ({
        ...prev,
        progressionSnapshots: prev.progressionSnapshots.filter((s) => s.id !== snapId),
      }));
      showToast('Progression milestone removed', 'info');
    },
    [commitImmediately, showToast]
  );

  // Notes
  const createNote = useCallback(
    (note: Omit<Note, 'id' | 'projectId' | 'createdAt' | 'updatedAt'>) => {
      const now = new Date().toISOString();
      const created: Note = {
        ...note,
        id: generateId('note'),
        projectId: projectIdRef.current,
        createdAt: now,
        updatedAt: now,
      };
      commitImmediately((prev) => ({
        ...prev,
        notes: [...prev.notes, created],
      }));
      showToast(`Created note "${created.title}"`);
      return created;
    },
    [commitImmediately, showToast]
  );

  const updateNote = useCallback(
    (noteId: EntityId, partial: Partial<Note>) => {
      updateStateAndSave((prev) => {
        const index = prev.notes.findIndex((n) => n.id === noteId);
        if (index === -1) return prev;
        const updated = [...prev.notes];
        updated[index] = { ...updated[index], ...partial, updatedAt: new Date().toISOString() };
        return { ...prev, notes: updated };
      });
    },
    [updateStateAndSave]
  );

  const deleteNote = useCallback(
    (noteId: EntityId) => {
      commitImmediately((prev) => ({
        ...prev,
        notes: prev.notes.filter((n) => n.id !== noteId),
      }));
      showToast('Note deleted', 'info');
    },
    [commitImmediately, showToast]
  );

  return (
    <ProjectContext.Provider
      value={{
        data,
        projectId,
        projectsList,
        saveStatus,
        isHydrated,
        isSyncingFromSheets,
        syncNovelsFromSheets,
        lastSavedAt,
        storageUsage,
        editorPrefs,
        updateEditorPrefs,
        isAssistantOpen,
        setIsAssistantOpen,
        isSearchOpen,
        setIsSearchOpen,
        quickAddType,
        setQuickAddType,
        toast,
        showToast,
        switchProject,
        createNewProject,
        deleteCurrentProject,
        deleteProjectById,
        duplicateProjectById,
        resetToSample,
        clearAllDataAndStartFresh,
        resetProjectToBlank,
        exportProject,
        exportAllProjects,
        importProject,
        reloadFromStorage,
        updateProject: updateProjectDetails,
        createCharacter,
        updateCharacter,
        deleteCharacter,
        createRelationship,
        updateRelationship,
        deleteRelationship,
        createOrganization,
        updateOrganization,
        deleteOrganization,
        createFaction,
        updateFaction,
        deleteFaction,
        updatePowerSystem,
        createPower,
        updatePower,
        deletePower,
        createTierSystem,
        updateTierSystem,
        deleteTierSystem,
        updateWorldOverview,
        createLocation,
        updateLocation,
        deleteLocation,
        createLore,
        updateLore,
        deleteLore,
        createMystery,
        updateMystery,
        deleteMystery,
        createForeshadowing,
        updateForeshadowing,
        deleteForeshadowing,
        createArc,
        updateArc,
        deleteArc,
        createChapter,
        updateChapter,
        deleteChapter,
        markProjectSynced,
        markChapterSynced,
        mergePulledChapters,
        importRemoteStoryBible,
        createTimelineEvent,
        updateTimelineEvent,
        deleteTimelineEvent,
        createPlotThread,
        updatePlotThread,
        deletePlotThread,
        createProgressionSnapshot,
        updateProgressionSnapshot,
        deleteProgressionSnapshot,
        createNote,
        updateNote,
        deleteNote,
      }}
    >
      {children}
    </ProjectContext.Provider>
  );
}

export function useProject() {
  const context = useContext(ProjectContext);
  if (!context) {
    throw new Error('useProject must be used within a ProjectProvider');
  }
  return context;
}
