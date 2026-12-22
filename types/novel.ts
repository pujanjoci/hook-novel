export type EntityId = string;

export type ProjectStatus = 'planning' | 'writing' | 'revision' | 'completed';

export interface Project {
  id: EntityId;
  title: string;
  subtitle: string;
  status: ProjectStatus;
  targetWordCount: number;
  currentWordCount: number;
  targetChapters: number;
  genre: string;
  tone: string;
  themes: string[];
  logline: string;
  premise: string;
  elevatorPitch: string;
  coreConflict: string;
  centralQuestion: string;
  endingConcept: string;
  // Story Concept additions
  storyHook: string;
  protagonistGoal: string;
  stakes: string;
  centralMystery: string;
  storyPromise: string;
  whatMakesDifferent: string;
  storyFormula: string;
  protagonistId?: EntityId;
  mainOrganizationId?: EntityId;
  // Google Sheets / Hook-Novel reader sync metadata
  author?: string;
  coverUrl?: string;
  synopsis?: string;
  genres?: string[];
  isPublishedOnSite?: boolean;
  remoteNovelId?: string;
  remoteSlug?: string;
  lastSyncedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export type CharacterRole = 'protagonist' | 'deuteragonist' | 'antagonist' | 'major' | 'supporting' | 'minor';
export type CharacterStatus = 'alive' | 'deceased' | 'missing' | 'unknown';
export type ImportanceLevel = 'critical' | 'major' | 'supporting' | 'minor';

export interface Character {
  id: EntityId;
  projectId: EntityId;
  name: string;
  role: CharacterRole;
  status: CharacterStatus;
  importance: ImportanceLevel;
  factionId?: EntityId;
  organizationId?: EntityId;
  currentArcId?: EntityId;
  // Identity
  age: string;
  gender: string;
  appearance: string;
  occupation: string;
  background: string;
  // Personality
  traits: string[];
  strengths: string[];
  weaknesses: string[];
  fears: string[];
  values: string[];
  habits: string[];
  // Goals
  shortTermGoal: string;
  longTermGoal: string;
  hiddenGoal: string;
  // Character Arc
  arcBeginning: string;
  arcTurningPoint: string;
  arcCrisis: string;
  arcTransformation: string;
  arcEndState: string;
  // Information & Powers
  secrets: string[];
  knowledge: string[];
  powerIds: EntityId[];
  createdAt: string;
  updatedAt: string;
}

export type RelationshipType =
  | 'friend'
  | 'enemy'
  | 'family'
  | 'mentor'
  | 'student'
  | 'rival'
  | 'romantic'
  | 'unknown'
  | 'manipulator'
  | 'alliance';

export interface Relationship {
  id: EntityId;
  projectId: EntityId;
  sourceCharacterId: EntityId;
  targetCharacterId: EntityId;
  type: RelationshipType;
  description: string;
  isBidirectional: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface HierarchyNode {
  title: string;
  characterIds: EntityId[];
}

export interface Organization {
  id: EntityId;
  projectId: EntityId;
  name: string;
  symbol: string;
  motto: string;
  purpose: string;
  publicIdentity: string;
  secretIdentity: string;
  leaderId?: EntityId;
  memberIds: EntityId[];
  hierarchy: HierarchyNode[];
  resources: string;
  territory: string;
  allyIds: EntityId[];
  enemyIds: EntityId[];
  secrets: string;
  history: string;
  createdAt: string;
  updatedAt: string;
}

export interface Faction {
  id: EntityId;
  projectId: EntityId;
  name: string;
  ideology: string;
  goals: string;
  leaderId?: EntityId;
  territory: string;
  strength: 'Minor' | 'Influential' | 'Dominant' | 'Colossal';
  resources: string;
  allyIds: EntityId[];
  enemyIds: EntityId[];
  neutralIds: EntityId[];
  secrets: string;
  createdAt: string;
  updatedAt: string;
}

export interface PowerTier {
  level: number;
  name: string;
  description: string;
}

export interface PowerSystemConfig {
  id: EntityId;
  projectId: EntityId;
  name: string;
  origin: string;
  rules: string[];
  limitations: string[];
  costs: string[];
  risks: string[];
  progressionDescription: string;
  categories: string[];
  tiers: PowerTier[];
  createdAt: string;
  updatedAt: string;
}

export type TierSystemDomain =
  | 'universal'
  | 'power'
  | 'cultivation'
  | 'leveling'
  | 'magic'
  | 'artifact'
  | 'organization'
  | 'monster'
  | 'custom';

export type TierConnectionRelation =
  | 'branches_from'
  | 'equivalent_to'
  | 'ascends_to'
  | 'counters';

export interface TierConnection {
  id: EntityId;
  targetSystemId: EntityId;
  targetStageId: EntityId;
  relation: TierConnectionRelation;
  note?: string;
}

export interface TierStage {
  id: EntityId;
  rank: number;
  name: string;
  subRanks?: string[];
  description: string;
  requirements?: string;
  connections: TierConnection[];
}

export interface TierSystem {
  id: EntityId;
  projectId: EntityId;
  name: string;
  domain: TierSystemDomain;
  isBaseline?: boolean;
  color: 'sage' | 'amber' | 'sky' | 'rose' | 'violet' | 'slate';
  description: string;
  stages: TierStage[];
  createdAt: string;
  updatedAt: string;
}

export interface Power {
  id: EntityId;
  projectId: EntityId;
  name: string;
  category: string;
  description: string;
  userCharacterIds: EntityId[];
  strength: string;
  weakness: string;
  cost: string;
  limitations: string;
  progression: string;
  counters: string;
  firstAppearance: string;
  importantUses: string;
  tierLevel: number;
  tierSystemId?: EntityId;
  tierStageId?: EntityId;
  createdAt: string;
  updatedAt: string;
}

export type LocationType = 'city' | 'region' | 'building' | 'realm' | 'stronghold' | 'landmark';

export interface Location {
  id: EntityId;
  projectId: EntityId;
  name: string;
  type: LocationType;
  description: string;
  region: string;
  characterIds: EntityId[];
  organizationIds: EntityId[];
  events: string;
  secrets: string;
  firstAppearanceChapterId?: EntityId;
  coordinates?: { x: number; y: number };
  createdAt: string;
  updatedAt: string;
}

export interface LoreEntry {
  id: EntityId;
  projectId: EntityId;
  title: string;
  category: string;
  description: string;
  publicKnowledge: string;
  characterKnowledge: string;
  secretTruth: string;
  firstRevealChapterId?: EntityId;
  relatedCharacterIds: EntityId[];
  relatedFactionIds: EntityId[];
  relatedMysteryIds: EntityId[];
  createdAt: string;
  updatedAt: string;
}

export interface WorldOverview {
  id: EntityId;
  projectId: EntityId;
  history: string;
  geography: string;
  countries: string;
  cities: string;
  cultures: string;
  technology: string;
  supernaturalRules: string;
  religionBeliefs: string;
  importantEvents: string;
  updatedAt: string;
}

export type MysteryStatus =
  | 'planned'
  | 'introduced'
  | 'developing'
  | 'partially_revealed'
  | 'solved'
  | 'abandoned';

export interface Mystery {
  id: EntityId;
  projectId: EntityId;
  name: string;
  question: string;
  introductionChapterId?: EntityId;
  status: MysteryStatus;
  knownClues: string[];
  falseClues: string[];
  suspectedExplanation: string;
  actualExplanation: string;
  revealChapterId?: EntityId;
  importance: 'critical' | 'major' | 'minor';
  relatedCharacterIds: EntityId[];
  relatedArcIds: EntityId[];
  createdAt: string;
  updatedAt: string;
}

export type ForeshadowingStatus =
  | 'planned'
  | 'planted'
  | 'reinforced'
  | 'paid_off'
  | 'missed';

export interface Foreshadowing {
  id: EntityId;
  projectId: EntityId;
  detail: string;
  hintsAt: string;
  firstAppearanceChapterId?: EntityId;
  plannedPayoffChapterId?: EntityId;
  actualPayoffChapterId?: EntityId;
  status: ForeshadowingStatus;
  notes: string;
  createdAt: string;
  updatedAt: string;
}

export interface StoryBeats {
  setup: string;
  incitingEvent: string;
  firstTurningPoint: string;
  risingAction: string;
  midpoint: string;
  crisis: string;
  climax: string;
  resolution: string;
  nextArcHook: string;
}

export interface Arc {
  id: EntityId;
  projectId: EntityId;
  arcNumber: number;
  title: string;
  summary: string;
  status: 'planned' | 'active' | 'completed';
  goal: string;
  mainConflict: string;
  characterIds: EntityId[];
  factionIds: EntityId[];
  mysteryIds: EntityId[];
  beats: StoryBeats;
  order: number;
  createdAt: string;
  updatedAt: string;
}

export type ChapterStatus =
  | 'idea'
  | 'planned'
  | 'drafting'
  | 'drafted'
  | 'revised'
  | 'final';

export type RemoteChapterStatus = 'draft' | 'published' | 'archived';

export interface Chapter {
  id: EntityId;
  projectId: EntityId;
  chapterNumber: number;
  title: string;
  status: ChapterStatus;
  arcId?: EntityId;
  povCharacterId?: EntityId;
  mainCharacterIds: EntityId[];
  locationId?: EntityId;
  summary: string;
  purpose: string;
  chronologicalEvents: string[];
  characterDevelopment: string[];
  infoRevealed: string[];
  infoHidden: string[];
  foreshadowingIds: EntityId[];
  consequences: string[];
  cliffhanger: string;
  content?: string;
  contentHtml?: string;
  authorNotes?: string;
  wordCount?: number;
  order: number;
  // Google Sheets / Hook-Novel reader sync metadata
  remoteChapterId?: string;
  remoteStatus?: RemoteChapterStatus;
  lastSyncedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export type TimelineCategory =
  | 'historical'
  | 'character'
  | 'organization'
  | 'supernatural'
  | 'chapter';

export interface TimelineEvent {
  id: EntityId;
  projectId: EntityId;
  dateOrEra: string;
  title: string;
  description: string;
  characterIds: EntityId[];
  locationId?: EntityId;
  arcId?: EntityId;
  chapterId?: EntityId;
  category: TimelineCategory;
  importance: 'critical' | 'major' | 'minor';
  order: number;
  createdAt: string;
  updatedAt: string;
}

export type PlotThreadStatus =
  | 'planned'
  | 'active'
  | 'dormant'
  | 'escalating'
  | 'resolved'
  | 'abandoned';

export interface PlotThread {
  id: EntityId;
  projectId: EntityId;
  name: string;
  description: string;
  startedInChapterId?: EntityId;
  status: PlotThreadStatus;
  characterIds: EntityId[];
  relatedMysteryId?: EntityId;
  plannedResolutionChapterId?: EntityId;
  resolvedInChapterId?: EntityId;
  createdAt: string;
  updatedAt: string;
}

export interface ProgressionSnapshot {
  id: EntityId;
  projectId: EntityId;
  arcId: EntityId;
  entityType: 'protagonist' | 'organization';
  stageName: string;
  powerLevelOrInfluence: string;
  knowledgeOrTech: string;
  relationshipsOrAllies: string;
  emotionalStateOrReputation: string;
  goalsOrTerritory: string;
  beliefsOrResources: string;
  notes: string;
  createdAt: string;
  updatedAt: string;
}

export interface Note {
  id: EntityId;
  projectId: EntityId;
  title: string;
  content: string;
  folder: string;
  tags: string[];
  isPinned: boolean;
  linkedCharacterIds: EntityId[];
  linkedArcIds: EntityId[];
  linkedChapterIds: EntityId[];
  linkedFactionIds: EntityId[];
  linkedMysteryIds: EntityId[];
  linkedLocationIds: EntityId[];
  createdAt: string;
  updatedAt: string;
}

export type ContinuitySeverity = 'critical' | 'warning' | 'info';

export interface ContinuityIssue {
  id: string;
  severity: ContinuitySeverity;
  title: string;
  description: string;
  entityType: 'character' | 'chapter' | 'arc' | 'mystery' | 'foreshadowing' | 'power' | 'organization' | 'plotThread';
  entityId: EntityId;
  targetLink: string;
  suggestedAction?: string;
}

export interface StoryHealthMetrics {
  plotProgressionScore: number; // 0-100
  characterDepthScore: number;
  worldbuildingScore: number;
  mysteryProgressionScore: number;
  foreshadowingHealthScore: number;
  pacingScore: number;
  totalPlannedChapters: number;
  draftedOrFinalChapters: number;
  unresolvedMysteriesCount: number;
  unpaidForeshadowingCount: number;
  overdueForeshadowingCount: number;
  activeThreadsCount: number;
  continuityIssuesCount: number;
}

export interface StoryBibleData {
  project: Project;
  characters: Character[];
  relationships: Relationship[];
  organizations: Organization[];
  factions: Faction[];
  powerSystem: PowerSystemConfig;
  powers: Power[];
  locations: Location[];
  lore: LoreEntry[];
  worldOverview: WorldOverview;
  mysteries: Mystery[];
  foreshadowing: Foreshadowing[];
  arcs: Arc[];
  chapters: Chapter[];
  timeline: TimelineEvent[];
  plotThreads: PlotThread[];
  progressionSnapshots: ProgressionSnapshot[];
  notes: Note[];
  tierSystems?: TierSystem[];
}

export interface EditorPreferences {
  theme: 'dark' | 'light';
  fontFamily: 'serif' | 'sans';
  fontSize: number; // 16 | 18 | 20 | 22
  lineWidth: 'narrow' | 'standard' | 'wide';
  focusMode: boolean;
}

export interface LocalStorageUsage {
  usedBytes: number;
  novelCount: number;
  chapterCount: number;
  totalWords: number;
}
