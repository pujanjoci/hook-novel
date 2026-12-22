'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useProject } from '@/lib/context/ProjectContext';
import { X, Check, PenLine } from 'lucide-react';

export function QuickAddModal() {
  const { quickAddType, projectId } = useProject();
  if (!quickAddType) return null;
  return <QuickAddModalInner key={`${quickAddType}-${projectId}`} />;
}

function QuickAddModalInner() {
  const router = useRouter();
  const {
    data,
    projectId,
    quickAddType,
    setQuickAddType,
    createCharacter,
    createChapter,
    createArc,
    createMystery,
    createOrganization,
    createFaction,
    createPower,
    createLocation,
    createTimelineEvent,
    createNote,
  } = useProject();

  const nextChapDefault =
    data.chapters.length > 0
      ? Math.max(...data.chapters.map((c) => c.chapterNumber || 0)) + 1
      : 1;
  const nextArcDefault =
    data.arcs.length > 0
      ? Math.max(...data.arcs.map((a) => a.arcNumber || 0)) + 1
      : 1;

  // Character form state
  const [charName, setCharName] = useState('');
  const [charRole, setCharRole] = useState<
    'protagonist' | 'deuteragonist' | 'antagonist' | 'major' | 'supporting' | 'minor'
  >('supporting');
  const [charOccupation, setCharOccupation] = useState('');
  const [charGoal, setCharGoal] = useState('');

  // Chapter form state
  const [chapNum, setChapNum] = useState(nextChapDefault);
  const [chapTitle, setChapTitle] = useState('');
  const [chapArcId, setChapArcId] = useState(data.arcs[0]?.id || '');
  const [chapPurpose, setChapPurpose] = useState('');

  // Arc form state
  const [arcNum, setArcNum] = useState(nextArcDefault);
  const [arcTitle, setArcTitle] = useState('');
  const [arcGoal, setArcGoal] = useState('');
  const [arcConflict, setArcConflict] = useState('');

  // Mystery form state
  const [mystName, setMystName] = useState('');
  const [mystQuestion, setMystQuestion] = useState('');
  const [mystActual, setMystActual] = useState('');

  // Org & Faction form state
  const [orgName, setOrgName] = useState('');
  const [orgPurpose, setOrgPurpose] = useState('');
  const [orgPublic, setOrgPublic] = useState('');

  // Power form state
  const [powerName, setPowerName] = useState('');
  const [powerCat, setPowerCat] = useState(data.powerSystem.categories[0] || 'Offensive');
  const [powerDesc, setPowerDesc] = useState('');
  const [powerCost, setPowerCost] = useState('');

  // Location form state
  const [locName, setLocName] = useState('');
  const [locType, setLocType] = useState<
    'city' | 'region' | 'building' | 'realm' | 'stronghold' | 'landmark'
  >('building');
  const [locRegion, setLocRegion] = useState('');

  // Timeline form state
  const [timeTitle, setTimeTitle] = useState('');
  const [timeDate, setTimeDate] = useState('');
  const [timeDesc, setTimeDesc] = useState('');

  // Note form state
  const [noteTitle, setNoteTitle] = useState('');
  const [noteFolder, setNoteFolder] = useState('General');
  const [noteContent, setNoteContent] = useState('');

  if (!quickAddType) return null;

  const handleClose = () => {
    setQuickAddType(null);
  };

  const handleSubmit = (e: React.FormEvent, openWriterAfter = false) => {
    e.preventDefault();

    if (quickAddType === 'character') {
      if (!charName.trim()) return;
      createCharacter({
        name: charName.trim(),
        role: charRole,
        status: 'alive',
        importance: 'supporting',
        age: '25',
        gender: 'Unspecified',
        appearance: '',
        occupation: charOccupation.trim(),
        background: '',
        traits: ['Determined'],
        strengths: [],
        weaknesses: [],
        fears: [],
        values: [],
        habits: [],
        shortTermGoal: charGoal.trim(),
        longTermGoal: '',
        hiddenGoal: '',
        arcBeginning: '',
        arcTurningPoint: '',
        arcCrisis: '',
        arcTransformation: '',
        arcEndState: '',
        secrets: [],
        knowledge: [],
        powerIds: [],
      });
    } else if (quickAddType === 'chapter') {
      const titleVal = chapTitle.trim() || `Chapter ${Number(chapNum) || 1}`;
      const created = createChapter({
        chapterNumber: Number(chapNum) || 1,
        title: titleVal,
        status: openWriterAfter ? 'drafting' : 'planned',
        arcId: chapArcId || undefined,
        mainCharacterIds: [],
        summary: '',
        purpose: chapPurpose.trim(),
        chronologicalEvents: [],
        characterDevelopment: [],
        infoRevealed: [],
        infoHidden: [],
        foreshadowingIds: [],
        consequences: [],
        cliffhanger: '',
        content: '',
        wordCount: 0,
        order: Number(chapNum) || 1,
      });
      handleClose();
      if (openWriterAfter) {
        router.push(`/write/projects/${projectId}/chapters/${created.id}`);
      }
      return;
    } else if (quickAddType === 'arc') {
      if (!arcTitle.trim()) return;
      createArc({
        arcNumber: Number(arcNum) || 1,
        title: arcTitle.trim(),
        summary: '',
        status: 'planned',
        goal: arcGoal.trim(),
        mainConflict: arcConflict.trim(),
        characterIds: [],
        factionIds: [],
        mysteryIds: [],
        beats: {
          setup: '',
          incitingEvent: '',
          firstTurningPoint: '',
          risingAction: '',
          midpoint: '',
          crisis: '',
          climax: '',
          resolution: '',
          nextArcHook: '',
        },
        order: Number(arcNum) || 1,
      });
    } else if (quickAddType === 'mystery') {
      if (!mystName.trim()) return;
      createMystery({
        name: mystName.trim(),
        question: mystQuestion.trim(),
        status: 'planned',
        knownClues: [],
        falseClues: [],
        suspectedExplanation: '',
        actualExplanation: mystActual.trim(),
        importance: 'major',
        relatedCharacterIds: [],
        relatedArcIds: [],
      });
    } else if (quickAddType === 'organization') {
      if (!orgName.trim()) return;
      createOrganization({
        name: orgName.trim(),
        symbol: '',
        motto: '',
        purpose: orgPurpose.trim(),
        publicIdentity: orgPublic.trim(),
        secretIdentity: '',
        memberIds: [],
        hierarchy: [{ title: 'Leader', characterIds: [] }],
        resources: '',
        territory: '',
        allyIds: [],
        enemyIds: [],
        secrets: '',
        history: '',
      });
    } else if (quickAddType === 'faction') {
      if (!orgName.trim()) return;
      createFaction({
        name: orgName.trim(),
        ideology: orgPurpose.trim(),
        goals: orgPublic.trim(),
        territory: '',
        strength: 'Influential',
        resources: '',
        allyIds: [],
        enemyIds: [],
        neutralIds: [],
        secrets: '',
      });
    } else if (quickAddType === 'power') {
      if (!powerName.trim()) return;
      createPower({
        name: powerName.trim(),
        category: powerCat,
        description: powerDesc.trim(),
        userCharacterIds: [],
        strength: '',
        weakness: '',
        cost: powerCost.trim(),
        limitations: '',
        progression: '',
        counters: '',
        firstAppearance: '',
        importantUses: '',
        tierLevel: 1,
      });
    } else if (quickAddType === 'location') {
      if (!locName.trim()) return;
      createLocation({
        name: locName.trim(),
        type: locType,
        description: '',
        region: locRegion.trim(),
        characterIds: [],
        organizationIds: [],
        events: '',
        secrets: '',
      });
    } else if (quickAddType === 'timeline') {
      if (!timeTitle.trim()) return;
      createTimelineEvent({
        dateOrEra: timeDate.trim() || 'Epoch 1',
        title: timeTitle.trim(),
        description: timeDesc.trim(),
        characterIds: [],
        category: 'chapter',
        importance: 'major',
        order: data.timeline.length + 1,
      });
    } else if (quickAddType === 'note') {
      if (!noteTitle.trim()) return;
      createNote({
        title: noteTitle.trim(),
        content: noteContent.trim(),
        folder: noteFolder.trim(),
        tags: [],
        isPinned: false,
        linkedCharacterIds: [],
        linkedArcIds: [],
        linkedChapterIds: [],
        linkedFactionIds: [],
        linkedMysteryIds: [],
        linkedLocationIds: [],
      });
    }

    handleClose();
  };

  const inputClass =
    'w-full px-3 py-2 bg-[var(--bg-canvas)] border border-[var(--border-subtle)] rounded-lg text-sm text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:outline-none focus:border-[var(--accent)]';

  return (
    <div className="fixed inset-0 z-[110] flex items-center justify-center p-3 sm:p-4 bg-black/70 backdrop-blur-sm">
      <div className="w-full max-w-lg bg-[var(--bg-surface)] border border-[var(--border-strong)] rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90dvh]">
        <div className="flex items-center justify-between px-4 sm:px-5 py-3.5 border-b border-[var(--border-subtle)] shrink-0">
          <h3 className="text-sm sm:text-base font-semibold text-[var(--ink-primary)] capitalize">
            New {quickAddType}
          </h3>
          <button
            type="button"
            onClick={handleClose}
            className="text-[var(--ink-muted)] hover:text-[var(--ink-primary)] p-1.5 rounded-lg hover:bg-[var(--bg-elevated)] cursor-pointer"
            aria-label="Close Modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form
          onSubmit={(e) => handleSubmit(e, quickAddType === 'chapter')}
          className="p-4 sm:p-5 space-y-4 overflow-y-auto max-h-[calc(90dvh-64px)] custom-scrollbar"
        >
          {quickAddType === 'character' && (
            <>
              <div>
                <label className="block text-xs font-medium text-[var(--ink-secondary)] mb-1">
                  Character Name *
                </label>
                <input
                  type="text"
                  required
                  autoFocus
                  placeholder="e.g. Cynthia Cross"
                  value={charName}
                  onChange={(e) => setCharName(e.target.value)}
                  className={inputClass}
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-[var(--ink-secondary)] mb-1">
                    Role
                  </label>
                  <select
                    value={charRole}
                    onChange={(e) => setCharRole(e.target.value as typeof charRole)}
                    className={inputClass}
                  >
                    <option value="protagonist">Protagonist</option>
                    <option value="deuteragonist">Deuteragonist</option>
                    <option value="antagonist">Antagonist</option>
                    <option value="major">Major</option>
                    <option value="supporting">Supporting</option>
                    <option value="minor">Minor</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-[var(--ink-secondary)] mb-1">
                    Occupation
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Archive Assistant"
                    value={charOccupation}
                    onChange={(e) => setCharOccupation(e.target.value)}
                    className={inputClass}
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-[var(--ink-secondary)] mb-1">
                  Primary Goal
                </label>
                <input
                  type="text"
                  placeholder="What does this character want?"
                  value={charGoal}
                  onChange={(e) => setCharGoal(e.target.value)}
                  className={inputClass}
                />
              </div>
            </>
          )}

          {quickAddType === 'chapter' && (
            <>
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-medium text-[var(--ink-secondary)] mb-1">
                    Chapter #
                  </label>
                  <input
                    type="number"
                    value={chapNum}
                    onChange={(e) => setChapNum(Number(e.target.value))}
                    className={inputClass}
                  />
                </div>
                <div className="col-span-2">
                  <label className="block text-xs font-medium text-[var(--ink-secondary)] mb-1">
                    Arc
                  </label>
                  <select
                    value={chapArcId}
                    onChange={(e) => setChapArcId(e.target.value)}
                    className={inputClass}
                  >
                    <option value="">Unassigned</option>
                    {data.arcs.map((a) => (
                      <option key={a.id} value={a.id}>
                        Arc {a.arcNumber}: {a.title}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-[var(--ink-secondary)] mb-1">
                  Chapter Title *
                </label>
                <input
                  type="text"
                  required
                  autoFocus
                  placeholder="e.g. Shadows on the Thames"
                  value={chapTitle}
                  onChange={(e) => setChapTitle(e.target.value)}
                  className={inputClass}
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[var(--ink-secondary)] mb-1">
                  Chapter Purpose (Optional)
                </label>
                <input
                  type="text"
                  placeholder="What must this chapter accomplish?"
                  value={chapPurpose}
                  onChange={(e) => setChapPurpose(e.target.value)}
                  className={inputClass}
                />
              </div>
            </>
          )}

          {quickAddType === 'arc' && (
            <>
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-medium text-[var(--ink-secondary)] mb-1">
                    Arc #
                  </label>
                  <input
                    type="number"
                    value={arcNum}
                    onChange={(e) => setArcNum(Number(e.target.value))}
                    className={inputClass}
                  />
                </div>
                <div className="col-span-2">
                  <label className="block text-xs font-medium text-[var(--ink-secondary)] mb-1">
                    Arc Title *
                  </label>
                  <input
                    type="text"
                    required
                    autoFocus
                    placeholder="e.g. The Second Awakening"
                    value={arcTitle}
                    onChange={(e) => setArcTitle(e.target.value)}
                    className={inputClass}
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-[var(--ink-secondary)] mb-1">
                  Arc Goal
                </label>
                <input
                  type="text"
                  placeholder="Narrative objective of this arc"
                  value={arcGoal}
                  onChange={(e) => setArcGoal(e.target.value)}
                  className={inputClass}
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[var(--ink-secondary)] mb-1">
                  Main Conflict
                </label>
                <input
                  type="text"
                  placeholder="Who or what clashes in this arc?"
                  value={arcConflict}
                  onChange={(e) => setArcConflict(e.target.value)}
                  className={inputClass}
                />
              </div>
            </>
          )}

          {quickAddType === 'mystery' && (
            <>
              <div>
                <label className="block text-xs font-medium text-[var(--ink-secondary)] mb-1">
                  Mystery Name *
                </label>
                <input
                  type="text"
                  required
                  autoFocus
                  placeholder="e.g. The Missing Sapper"
                  value={mystName}
                  onChange={(e) => setMystName(e.target.value)}
                  className={inputClass}
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[var(--ink-secondary)] mb-1">
                  Core Question
                </label>
                <input
                  type="text"
                  placeholder="What question is posed?"
                  value={mystQuestion}
                  onChange={(e) => setMystQuestion(e.target.value)}
                  className={inputClass}
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[var(--ink-secondary)] mb-1">
                  Secret Truth (Author Only)
                </label>
                <textarea
                  rows={2}
                  placeholder="The real answer..."
                  value={mystActual}
                  onChange={(e) => setMystActual(e.target.value)}
                  className={inputClass}
                />
              </div>
            </>
          )}

          {(quickAddType === 'organization' || quickAddType === 'faction') && (
            <>
              <div>
                <label className="block text-xs font-medium text-[var(--ink-secondary)] mb-1">
                  Name *
                </label>
                <input
                  type="text"
                  required
                  autoFocus
                  placeholder={
                    quickAddType === 'organization' ? 'e.g. The Silver Hand' : 'e.g. The Loyalists'
                  }
                  value={orgName}
                  onChange={(e) => setOrgName(e.target.value)}
                  className={inputClass}
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[var(--ink-secondary)] mb-1">
                  Purpose / Ideology
                </label>
                <input
                  type="text"
                  placeholder="Driving belief or mission"
                  value={orgPurpose}
                  onChange={(e) => setOrgPurpose(e.target.value)}
                  className={inputClass}
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[var(--ink-secondary)] mb-1">
                  Public Identity
                </label>
                <input
                  type="text"
                  placeholder="How they appear to outsiders"
                  value={orgPublic}
                  onChange={(e) => setOrgPublic(e.target.value)}
                  className={inputClass}
                />
              </div>
            </>
          )}

          {quickAddType === 'power' && (
            <>
              <div>
                <label className="block text-xs font-medium text-[var(--ink-secondary)] mb-1">
                  Power Name *
                </label>
                <input
                  type="text"
                  required
                  autoFocus
                  placeholder="e.g. Shadow Weaving"
                  value={powerName}
                  onChange={(e) => setPowerName(e.target.value)}
                  className={inputClass}
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-[var(--ink-secondary)] mb-1">
                    Category
                  </label>
                  <select
                    value={powerCat}
                    onChange={(e) => setPowerCat(e.target.value)}
                    className={inputClass}
                  >
                    {data.powerSystem.categories.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-[var(--ink-secondary)] mb-1">
                    Cost / Risk
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Mental strain"
                    value={powerCost}
                    onChange={(e) => setPowerCost(e.target.value)}
                    className={inputClass}
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-[var(--ink-secondary)] mb-1">
                  Description
                </label>
                <textarea
                  rows={2}
                  placeholder="How this power functions..."
                  value={powerDesc}
                  onChange={(e) => setPowerDesc(e.target.value)}
                  className={inputClass}
                />
              </div>
            </>
          )}

          {quickAddType === 'location' && (
            <>
              <div>
                <label className="block text-xs font-medium text-[var(--ink-secondary)] mb-1">
                  Location Name *
                </label>
                <input
                  type="text"
                  required
                  autoFocus
                  placeholder="e.g. The Sunken Spire"
                  value={locName}
                  onChange={(e) => setLocName(e.target.value)}
                  className={inputClass}
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-[var(--ink-secondary)] mb-1">
                    Type
                  </label>
                  <select
                    value={locType}
                    onChange={(e) => setLocType(e.target.value as typeof locType)}
                    className={inputClass}
                  >
                    <option value="city">City</option>
                    <option value="region">Region</option>
                    <option value="building">Building</option>
                    <option value="realm">Realm</option>
                    <option value="stronghold">Stronghold</option>
                    <option value="landmark">Landmark</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-[var(--ink-secondary)] mb-1">
                    Region / District
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Central Basin"
                    value={locRegion}
                    onChange={(e) => setLocRegion(e.target.value)}
                    className={inputClass}
                  />
                </div>
              </div>
            </>
          )}

          {quickAddType === 'timeline' && (
            <>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-[var(--ink-secondary)] mb-1">
                    Date / Era *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Day 1"
                    value={timeDate}
                    onChange={(e) => setTimeDate(e.target.value)}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[var(--ink-secondary)] mb-1">
                    Event Title *
                  </label>
                  <input
                    type="text"
                    required
                    autoFocus
                    placeholder="e.g. The Siege of Veridia"
                    value={timeTitle}
                    onChange={(e) => setTimeTitle(e.target.value)}
                    className={inputClass}
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-[var(--ink-secondary)] mb-1">
                  Description
                </label>
                <textarea
                  rows={2}
                  placeholder="What took place..."
                  value={timeDesc}
                  onChange={(e) => setTimeDesc(e.target.value)}
                  className={inputClass}
                />
              </div>
            </>
          )}

          {quickAddType === 'note' && (
            <>
              <div className="grid grid-cols-3 gap-3">
                <div className="col-span-2">
                  <label className="block text-xs font-medium text-[var(--ink-secondary)] mb-1">
                    Note Title *
                  </label>
                  <input
                    type="text"
                    required
                    autoFocus
                    placeholder="e.g. Magic rule exception"
                    value={noteTitle}
                    onChange={(e) => setNoteTitle(e.target.value)}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[var(--ink-secondary)] mb-1">
                    Folder
                  </label>
                  <input
                    type="text"
                    placeholder="General"
                    value={noteFolder}
                    onChange={(e) => setNoteFolder(e.target.value)}
                    className={inputClass}
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-medium text-[var(--ink-secondary)] mb-1">
                  Content
                </label>
                <textarea
                  rows={4}
                  placeholder="Write your note..."
                  value={noteContent}
                  onChange={(e) => setNoteContent(e.target.value)}
                  className={inputClass}
                />
              </div>
            </>
          )}

          <div className="pt-3 border-t border-[var(--border-subtle)] flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={handleClose}
              className="px-3.5 py-2 text-xs font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] cursor-pointer"
            >
              Cancel
            </button>
            {quickAddType === 'chapter' ? (
              <>
                <button
                  type="button"
                  onClick={(e) => handleSubmit(e, false)}
                  className="px-3.5 py-2 bg-[var(--bg-elevated)] border border-[var(--border-subtle)] text-[var(--ink-primary)] rounded-lg text-xs font-medium cursor-pointer"
                >
                  Save to list
                </button>
                <button
                  type="submit"
                  className="flex items-center gap-1.5 px-4 py-2 bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--accent-ink)] rounded-lg text-xs font-semibold cursor-pointer"
                >
                  <PenLine className="w-3.5 h-3.5" />
                  Create & Write
                </button>
              </>
            ) : (
              <button
                type="submit"
                className="flex items-center gap-1.5 px-4 py-2 bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--accent-ink)] rounded-lg text-xs font-semibold cursor-pointer"
              >
                <Check className="w-3.5 h-3.5" />
                Save
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}
