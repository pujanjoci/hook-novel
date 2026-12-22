'use client';

import React, { useState, useMemo } from 'react';
import { useProject } from '@/lib/context/ProjectContext';
import { generateId } from '@/lib/storage/localStorage';
import {
  TierSystem,
  TierSystemDomain,
  TierStage,
  TierConnection,
  TierConnectionRelation,
} from '@/types/novel';
import { SelectMenu, SelectOption } from '@/components/ui/SelectMenu';
import { TierConnectionMap } from './TierConnectionMap';
import {
  Plus,
  Trash2,
  Link2,
  Edit3,
  ArrowUp,
  ArrowDown,
  GitBranch,
  LayoutGrid,
  X,
} from 'lucide-react';

const DOMAIN_OPTIONS: SelectOption[] = [
  { value: 'universal', label: 'Universal / Mortal' },
  { value: 'leveling', label: 'Leveling System' },
  { value: 'cultivation', label: 'Cultivation Realms' },
  { value: 'magic', label: 'Magic Circles / Ranks' },
  { value: 'power', label: 'Ability / Power Tiers' },
  { value: 'artifact', label: 'Artifact / Gear Grades' },
  { value: 'organization', label: 'Organization Ranks' },
  { value: 'monster', label: 'Monster / Beast Tiers' },
  { value: 'custom', label: 'Custom System' },
];

const RELATION_OPTIONS: SelectOption[] = [
  { value: 'branches_from', label: 'Branches from', hint: 'Path diverges from target stage' },
  { value: 'equivalent_to', label: 'Equivalent to', hint: 'Comparable strength / standing' },
  { value: 'ascends_to', label: 'Ascends to', hint: 'Progresses into target stage' },
  { value: 'counters', label: 'Counters', hint: 'Has advantage over target stage' },
];

const RELATION_LABELS: Record<TierConnectionRelation, string> = {
  branches_from: 'Branches from',
  equivalent_to: 'Equivalent to',
  ascends_to: 'Ascends to',
  counters: 'Counters',
};

const COLOR_OPTIONS: Array<{ id: TierSystem['color']; label: string; dot: string }> = [
  { id: 'sage', label: 'Sage', dot: 'bg-[#4e9a84]' },
  { id: 'amber', label: 'Amber', dot: 'bg-[#d49b4b]' },
  { id: 'sky', label: 'Sky', dot: 'bg-[#60a5fa]' },
  { id: 'violet', label: 'Violet', dot: 'bg-[#a78bfa]' },
  { id: 'rose', label: 'Rose', dot: 'bg-[#d96b6b]' },
  { id: 'slate', label: 'Slate', dot: 'bg-[#94a3b8]' },
];

interface PresetDef {
  key: string;
  label: string;
  name: string;
  domain: TierSystemDomain;
  color: TierSystem['color'];
  stages: Array<{ rank: number; name: string; subRanks?: string[]; description: string }>;
}

const SYSTEM_PRESETS: PresetDef[] = [
  {
    key: 'blank',
    label: 'Blank',
    name: '',
    domain: 'custom',
    color: 'sage',
    stages: [],
  },
  {
    key: 'leveling',
    label: 'Leveling',
    name: 'Leveling Path',
    domain: 'leveling',
    color: 'sky',
    stages: [
      { rank: 1, name: 'Level 1–10 (Novice)', description: 'System awakening and base stat growth.' },
      { rank: 2, name: 'Level 11–30 (Adept)', description: 'First class evolution and active skills.' },
      { rank: 3, name: 'Level 31–60 (Master)', description: 'High-tier class mastery and domain skills.' },
      { rank: 4, name: 'Level 61+ (Transcendent)', description: 'Beyond mortal stat caps.' },
    ],
  },
  {
    key: 'cultivation',
    label: 'Cultivation',
    name: 'Cultivation Path',
    domain: 'cultivation',
    color: 'amber',
    stages: [
      {
        rank: 1,
        name: 'Qi Condensation',
        subRanks: ['Early', 'Mid', 'Late', 'Peak'],
        description: 'Drawing ambient qi into the dantian.',
      },
      {
        rank: 2,
        name: 'Foundation Establishment',
        subRanks: ['Early', 'Mid', 'Late'],
        description: 'Forging a spiritual foundation.',
      },
      {
        rank: 3,
        name: 'Golden Core',
        subRanks: ['Early', 'Mid', 'Late'],
        description: 'Condensing qi into an immortal core.',
      },
      {
        rank: 4,
        name: 'Nascent Soul',
        description: 'Spiritual rebirth independent of the flesh.',
      },
    ],
  },
  {
    key: 'magic',
    label: 'Magic Circles',
    name: 'Magic Circles',
    domain: 'magic',
    color: 'violet',
    stages: [
      { rank: 1, name: '1st Circle', description: 'Cantrips and single-element spells.' },
      { rank: 2, name: '3rd Circle', description: 'Battlefield spellcraft.' },
      { rank: 3, name: '6th Circle', description: 'Archmage domain magic.' },
      { rank: 4, name: '9th Circle', description: 'World-altering incantations.' },
    ],
  },
  {
    key: 'artifact',
    label: 'Artifacts',
    name: 'Artifact Grades',
    domain: 'artifact',
    color: 'rose',
    stages: [
      { rank: 1, name: 'Common', description: 'Standard forged gear.' },
      { rank: 2, name: 'Rare', description: 'Engraved with minor runes.' },
      { rank: 3, name: 'Relic', description: 'Holds an awakening spirit or law.' },
      { rank: 4, name: 'Mythic', description: 'Unique world-class treasure.' },
    ],
  },
];

export function TierSystemsBuilder() {
  const { data, createTierSystem, updateTierSystem, deleteTierSystem } = useProject();
  const systems = useMemo(() => data.tierSystems || [], [data.tierSystems]);

  const [viewMode, setViewMode] = useState<'board' | 'map'>('board');
  const [domainFilter, setDomainFilter] = useState<string>('all');

  // New System modal
  const [showNewSysModal, setShowNewSysModal] = useState(false);
  const [sysName, setSysName] = useState('');
  const [sysDomain, setSysDomain] = useState<TierSystemDomain>('leveling');
  const [sysColor, setSysColor] = useState<TierSystem['color']>('sage');
  const [sysDesc, setSysDesc] = useState('');
  const [sysIsBaseline, setSysIsBaseline] = useState(false);
  const [sysPresetKey, setSysPresetKey] = useState('leveling');
  const [anchorTarget, setAnchorTarget] = useState('');

  // Stage Add/Edit modal
  const [stageModal, setStageModal] = useState<{
    systemId: string;
    editingStage?: TierStage;
  } | null>(null);
  const [stName, setStName] = useState('');
  const [stRank, setStRank] = useState(1);
  const [stSubRanks, setStSubRanks] = useState('');
  const [stDesc, setStDesc] = useState('');
  const [stReq, setStReq] = useState('');

  // Connect Stage modal
  const [connectModal, setConnectModal] = useState<{
    systemId: string;
    stage: TierStage;
  } | null>(null);
  const [connTargetKey, setConnTargetKey] = useState('');
  const [connRelation, setConnRelation] = useState<TierConnectionRelation>('branches_from');
  const [connNote, setConnNote] = useState('');

  // Delete System modal
  const [deleteSysTarget, setDeleteSysTarget] = useState<TierSystem | null>(null);

  // Lookup map for stage names
  const stageLookup = useMemo(() => {
    const map = new Map<string, { systemName: string; stageName: string }>();
    for (const s of systems) {
      for (const st of s.stages) {
        map.set(`${s.id}::${st.id}`, { systemName: s.name, stageName: st.name });
      }
    }
    return map;
  }, [systems]);

  const allStageOptions = useMemo(() => {
    const opts: SelectOption[] = [{ value: '', label: 'None (standalone)' }];
    for (const s of systems) {
      for (const st of [...s.stages].sort((a, b) => a.rank - b.rank)) {
        opts.push({
          value: `${s.id}::${st.id}`,
          label: `${s.name} -> ${st.name}`,
          hint: `Rank ${st.rank}`,
        });
      }
    }
    return opts;
  }, [systems]);

  const filteredSystems = useMemo(() => {
    const list =
      domainFilter === 'all' ? systems : systems.filter((s) => s.domain === domainFilter);
    return [...list].sort((a, b) => {
      if (a.isBaseline && !b.isBaseline) return -1;
      if (!a.isBaseline && b.isBaseline) return 1;
      return a.name.localeCompare(b.name);
    });
  }, [systems, domainFilter]);

  const domainFilterOptions: SelectOption[] = useMemo(() => {
    const present = new Set(systems.map((s) => s.domain));
    return [
      { value: 'all', label: `All Domains (${systems.length})` },
      ...DOMAIN_OPTIONS.filter((opt) => present.has(opt.value as TierSystemDomain)),
    ];
  }, [systems]);

  const openNewSystemModal = () => {
    const mortalAnchor = systems.find((s) => s.isBaseline && s.stages.length > 0);
    setSysPresetKey('leveling');
    setSysName('Leveling Path');
    setSysDomain('leveling');
    setSysColor('sky');
    setSysDesc('');
    setSysIsBaseline(false);
    setAnchorTarget(mortalAnchor ? `${mortalAnchor.id}::${mortalAnchor.stages[0].id}` : '');
    setShowNewSysModal(true);
  };

  const applyPreset = (preset: PresetDef) => {
    setSysPresetKey(preset.key);
    if (preset.name) setSysName(preset.name);
    setSysDomain(preset.domain);
    setSysColor(preset.color);
  };

  const handleCreateSystem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!sysName.trim()) return;
    const preset = SYSTEM_PRESETS.find((p) => p.key === sysPresetKey);
    const [targetSysId, targetStageId] = anchorTarget ? anchorTarget.split('::') : ['', ''];

    const stages: TierStage[] = (preset?.stages || []).map((st, idx) => ({
      id: generateId('stg'),
      rank: st.rank,
      name: st.name,
      subRanks: st.subRanks || [],
      description: st.description,
      requirements: '',
      connections:
        idx === 0 && targetSysId && targetStageId
          ? [
              {
                id: generateId('conn'),
                targetSystemId: targetSysId,
                targetStageId,
                relation: 'branches_from',
              },
            ]
          : [],
    }));

    createTierSystem({
      name: sysName.trim(),
      domain: sysDomain,
      isBaseline: sysIsBaseline,
      color: sysColor,
      description: sysDesc.trim(),
      stages,
    });
    setShowNewSysModal(false);
  };

  const openAddStageModal = (sys: TierSystem) => {
    const nextRank =
      sys.stages.length > 0 ? Math.max(...sys.stages.map((s) => s.rank)) + 1 : 0;
    setStName('');
    setStRank(nextRank);
    setStSubRanks('');
    setStDesc('');
    setStReq('');
    setStageModal({ systemId: sys.id });
  };

  const openEditStageModal = (systemId: string, stage: TierStage) => {
    setStName(stage.name);
    setStRank(stage.rank);
    setStSubRanks((stage.subRanks || []).join(', '));
    setStDesc(stage.description || '');
    setStReq(stage.requirements || '');
    setStageModal({ systemId, editingStage: stage });
  };

  const handleSaveStage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!stageModal || !stName.trim()) return;
    const sys = systems.find((s) => s.id === stageModal.systemId);
    if (!sys) return;

    const parsedSubRanks = stSubRanks
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    if (stageModal.editingStage) {
      const updated = sys.stages.map((st) =>
        st.id === stageModal.editingStage!.id
          ? {
              ...st,
              name: stName.trim(),
              rank: Number(stRank) || 0,
              subRanks: parsedSubRanks,
              description: stDesc.trim(),
              requirements: stReq.trim(),
            }
          : st
      );
      updateTierSystem(sys.id, { stages: updated });
    } else {
      const newStage: TierStage = {
        id: generateId('stg'),
        rank: Number(stRank) || 0,
        name: stName.trim(),
        subRanks: parsedSubRanks,
        description: stDesc.trim(),
        requirements: stReq.trim(),
        connections: [],
      };
      updateTierSystem(sys.id, { stages: [...sys.stages, newStage] });
    }
    setStageModal(null);
  };

  const handleDeleteStage = (sys: TierSystem, stageId: string) => {
    updateTierSystem(sys.id, {
      stages: sys.stages.filter((s) => s.id !== stageId),
    });
  };

  const handleMoveStage = (sys: TierSystem, stageId: string, dir: 'up' | 'down') => {
    const sorted = [...sys.stages].sort((a, b) => a.rank - b.rank);
    const idx = sorted.findIndex((s) => s.id === stageId);
    const targetIdx = dir === 'up' ? idx - 1 : idx + 1;
    if (idx < 0 || targetIdx < 0 || targetIdx >= sorted.length) return;

    const a = sorted[idx];
    const b = sorted[targetIdx];
    const swapped = sorted.map((st) => {
      if (st.id === a.id) return { ...st, rank: b.rank };
      if (st.id === b.id) return { ...st, rank: a.rank };
      return st;
    });
    updateTierSystem(sys.id, { stages: swapped });
  };

  const openConnectModal = (systemId: string, stage: TierStage) => {
    const firstExternal = allStageOptions.find(
      (opt) => opt.value && !opt.value.startsWith(`${systemId}::`)
    );
    setConnTargetKey(firstExternal?.value || '');
    setConnRelation('branches_from');
    setConnNote('');
    setConnectModal({ systemId, stage });
  };

  const handleAddConnection = (e: React.FormEvent) => {
    e.preventDefault();
    if (!connectModal || !connTargetKey) return;
    const [targetSystemId, targetStageId] = connTargetKey.split('::');
    if (!targetSystemId || !targetStageId) return;

    const sys = systems.find((s) => s.id === connectModal.systemId);
    if (!sys) return;

    const newConn: TierConnection = {
      id: generateId('conn'),
      targetSystemId,
      targetStageId,
      relation: connRelation,
      note: connNote.trim() || undefined,
    };

    const updatedStages = sys.stages.map((st) =>
      st.id === connectModal.stage.id
        ? { ...st, connections: [...(st.connections || []), newConn] }
        : st
    );
    updateTierSystem(sys.id, { stages: updatedStages });
    setConnectModal(null);
  };

  const handleRemoveConnection = (sys: TierSystem, stageId: string, connId: string) => {
    const updatedStages = sys.stages.map((st) =>
      st.id === stageId
        ? { ...st, connections: st.connections.filter((c) => c.id !== connId) }
        : st
    );
    updateTierSystem(sys.id, { stages: updatedStages });
  };

  return (
    <div className="space-y-5">
      {/* Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center p-0.5 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)]">
            <button
              type="button"
              onClick={() => setViewMode('board')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                viewMode === 'board'
                  ? 'bg-[var(--bg-elevated)] text-[var(--ink-primary)]'
                  : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
              }`}
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              <span>Systems</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('map')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                viewMode === 'map'
                  ? 'bg-[var(--bg-elevated)] text-[var(--ink-primary)]'
                  : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)]'
              }`}
            >
              <GitBranch className="w-3.5 h-3.5" />
              <span>Connection Map</span>
            </button>
          </div>

          {viewMode === 'board' && systems.length > 1 && (
            <SelectMenu
              value={domainFilter}
              options={domainFilterOptions}
              onChange={setDomainFilter}
              ariaLabel="Filter by domain"
            />
          )}
        </div>

        <button
          type="button"
          onClick={openNewSystemModal}
          className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--accent-ink)] text-xs font-semibold transition-colors cursor-pointer self-start sm:self-auto"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>New Tier System</span>
        </button>
      </div>

      {/* Board or Map View */}
      {viewMode === 'map' ? (
        <TierConnectionMap
          systems={systems}
          onSelectStage={(sysId, stage) => openEditStageModal(sysId, stage)}
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {filteredSystems.map((sys) => {
            const sortedStages = [...sys.stages].sort((a, b) => a.rank - b.rank);
            const dotClass =
              COLOR_OPTIONS.find((c) => c.id === sys.color)?.dot || 'bg-[var(--accent)]';

            return (
              <div
                key={sys.id}
                className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-2xl p-5 flex flex-col justify-between gap-4"
              >
                <div className="space-y-4">
                  {/* System Header */}
                  <div className="flex items-start justify-between gap-3 pb-3 border-b border-[var(--border-subtle)]">
                    <div className="space-y-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className={`w-2.5 h-2.5 rounded-full shrink-0 ${dotClass}`} />
                        <h3 className="text-base font-semibold text-[var(--ink-primary)] truncate">
                          {sys.name}
                        </h3>
                        <span className="text-[11px] px-2 py-0.5 rounded-md bg-[var(--bg-elevated)] text-[var(--ink-muted)] capitalize">
                          {sys.domain}
                        </span>
                        {sys.isBaseline && (
                          <span className="text-[11px] px-2 py-0.5 rounded-md bg-[var(--accent-soft)] text-[var(--accent)] font-medium">
                            Shared baseline
                          </span>
                        )}
                      </div>
                      {sys.description && (
                        <p className="text-xs text-[var(--ink-secondary)] leading-relaxed">
                          {sys.description}
                        </p>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => setDeleteSysTarget(sys)}
                      className="p-1.5 text-[var(--ink-muted)] hover:text-[var(--status-danger)] hover:bg-[var(--status-danger-soft)] rounded-lg transition-colors cursor-pointer shrink-0"
                      title="Delete Tier System"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  {/* Stages */}
                  <div className="space-y-2.5">
                    {sortedStages.length === 0 ? (
                      <div className="p-5 rounded-xl border border-dashed border-[var(--border-subtle)] text-center text-xs text-[var(--ink-muted)]">
                        No stages yet. Add the first rank below.
                      </div>
                    ) : (
                      sortedStages.map((stage, idx) => (
                        <div
                          key={stage.id}
                          className="p-3.5 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] space-y-2"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div className="flex items-center gap-2 min-w-0">
                              <span className="px-2 py-0.5 rounded-md bg-[var(--bg-elevated)] text-[11px] font-mono tabular-nums text-[var(--ink-secondary)] shrink-0">
                                {stage.rank}
                              </span>
                              <span className="text-sm font-semibold text-[var(--ink-primary)] truncate">
                                {stage.name}
                              </span>
                            </div>

                            <div className="flex items-center gap-1 shrink-0">
                              <button
                                type="button"
                                onClick={() => openConnectModal(sys.id, stage)}
                                className="p-1 text-[var(--ink-muted)] hover:text-[var(--accent)] hover:bg-[var(--accent-soft)] rounded-md cursor-pointer"
                                title="Connect to another system"
                              >
                                <Link2 className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => openEditStageModal(sys.id, stage)}
                                className="p-1 text-[var(--ink-muted)] hover:text-[var(--ink-primary)] hover:bg-[var(--bg-elevated)] rounded-md cursor-pointer"
                                title="Edit Stage"
                              >
                                <Edit3 className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleMoveStage(sys, stage.id, 'up')}
                                disabled={idx === 0}
                                className="p-1 text-[var(--ink-muted)] hover:text-[var(--ink-primary)] disabled:opacity-25 rounded-md cursor-pointer"
                                title="Move Up"
                              >
                                <ArrowUp className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleMoveStage(sys, stage.id, 'down')}
                                disabled={idx === sortedStages.length - 1}
                                className="p-1 text-[var(--ink-muted)] hover:text-[var(--ink-primary)] disabled:opacity-25 rounded-md cursor-pointer"
                                title="Move Down"
                              >
                                <ArrowDown className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteStage(sys, stage.id)}
                                className="p-1 text-[var(--ink-muted)] hover:text-[var(--status-danger)] rounded-md cursor-pointer"
                                title="Delete Stage"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>

                          {stage.subRanks && stage.subRanks.length > 0 && (
                            <div className="flex flex-wrap gap-1">
                              {stage.subRanks.map((sr, sIdx) => (
                                <span
                                  key={sIdx}
                                  className="text-[10px] px-2 py-0.5 rounded bg-[var(--bg-elevated)] text-[var(--ink-secondary)]"
                                >
                                  {sr}
                                </span>
                              ))}
                            </div>
                          )}

                          {stage.description && (
                            <p className="text-xs text-[var(--ink-secondary)] leading-relaxed">
                              {stage.description}
                            </p>
                          )}

                          {stage.requirements && (
                            <p className="text-[11px] text-[var(--ink-muted)]">
                              Requires: {stage.requirements}
                            </p>
                          )}

                          {/* Cross-System Connections */}
                          {stage.connections && stage.connections.length > 0 && (
                            <div className="flex flex-wrap gap-1.5 pt-1">
                              {stage.connections.map((conn) => {
                                const target = stageLookup.get(
                                  `${conn.targetSystemId}::${conn.targetStageId}`
                                );
                                if (!target) return null;
                                return (
                                  <span
                                    key={conn.id}
                                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[var(--accent-soft)] text-[var(--accent)] text-[11px]"
                                  >
                                    <Link2 className="w-3 h-3 shrink-0" />
                                    <span>
                                      {RELATION_LABELS[conn.relation]} {target.systemName}:{' '}
                                      <strong>{target.stageName}</strong>
                                    </span>
                                    <button
                                      type="button"
                                      onClick={() =>
                                        handleRemoveConnection(sys, stage.id, conn.id)
                                      }
                                      className="hover:text-[var(--status-danger)] ml-0.5 cursor-pointer"
                                      aria-label="Remove connection"
                                    >
                                      <X className="w-3 h-3" />
                                    </button>
                                  </span>
                                );
                              })}
                            </div>
                          )}
                        </div>
                      ))
                    )}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => openAddStageModal(sys)}
                  className="w-full py-2 rounded-xl border border-dashed border-[var(--border-strong)] hover:border-[var(--accent)] text-xs font-medium text-[var(--ink-secondary)] hover:text-[var(--accent)] flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Stage</span>
                </button>
              </div>
            );
          })}
        </div>
      )}

      {/* New Tier System Modal */}
      {showNewSysModal && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
          <div className="w-full max-w-lg bg-[var(--bg-surface)] border border-[var(--border-strong)] rounded-2xl p-5 space-y-4" style={{ boxShadow: 'var(--shadow-popover)' }}>
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-[var(--ink-primary)]">New Tier System</h3>
              <button
                type="button"
                onClick={() => setShowNewSysModal(false)}
                className="p-1 text-[var(--ink-muted)] hover:text-[var(--ink-primary)] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateSystem} className="space-y-3.5">
              <div>
                <span className="block text-[11px] font-medium text-[var(--ink-muted)] mb-1.5">
                  Starter Preset
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {SYSTEM_PRESETS.map((preset) => (
                    <button
                      key={preset.key}
                      type="button"
                      onClick={() => applyPreset(preset)}
                      className={`px-2.5 py-1 rounded-lg text-xs border transition-colors cursor-pointer ${
                        sysPresetKey === preset.key
                          ? 'bg-[var(--accent-soft)] border-[var(--accent)] text-[var(--accent)] font-medium'
                          : 'bg-[var(--bg-canvas)] border-[var(--border-subtle)] text-[var(--ink-secondary)]'
                      }`}
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-[var(--ink-secondary)] mb-1">
                    System Name *
                  </label>
                  <input
                    type="text"
                    required
                    autoFocus
                    value={sysName}
                    onChange={(e) => setSysName(e.target.value)}
                    placeholder="e.g. Cultivation Path"
                    className="w-full px-3 py-2 bg-[var(--bg-canvas)] border border-[var(--border-subtle)] rounded-lg text-xs text-[var(--ink-primary)] focus:outline-none focus:border-[var(--accent)]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[var(--ink-secondary)] mb-1">
                    Domain
                  </label>
                  <SelectMenu
                    value={sysDomain}
                    options={DOMAIN_OPTIONS}
                    onChange={(val) => setSysDomain(val as TierSystemDomain)}
                    className="w-full"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-[var(--ink-secondary)] mb-1">
                  Connect Starting Stage To
                </label>
                <SelectMenu
                  value={anchorTarget}
                  options={allStageOptions}
                  onChange={setAnchorTarget}
                  className="w-full"
                />
              </div>

              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-2">
                  <span className="text-xs text-[var(--ink-secondary)]">Color:</span>
                  {COLOR_OPTIONS.map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => setSysColor(c.id)}
                      className={`w-5 h-5 rounded-full ${c.dot} cursor-pointer ${
                        sysColor === c.id ? 'ring-2 ring-offset-2 ring-[var(--ink-primary)] ring-offset-[var(--bg-surface)]' : 'opacity-70'
                      }`}
                      title={c.label}
                    />
                  ))}
                </div>

                <label className="flex items-center gap-2 text-xs text-[var(--ink-secondary)] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={sysIsBaseline}
                    onChange={(e) => setSysIsBaseline(e.target.checked)}
                    className="accent-[var(--accent)]"
                  />
                  Shared baseline
                </label>
              </div>

              <div>
                <label className="block text-xs font-medium text-[var(--ink-secondary)] mb-1">
                  Description
                </label>
                <textarea
                  rows={2}
                  value={sysDesc}
                  onChange={(e) => setSysDesc(e.target.value)}
                  placeholder="How this progression system works..."
                  className="w-full px-3 py-2 bg-[var(--bg-canvas)] border border-[var(--border-subtle)] rounded-lg text-xs text-[var(--ink-primary)] focus:outline-none focus:border-[var(--accent)]"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setShowNewSysModal(false)}
                  className="px-3 py-1.5 text-xs text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--accent-ink)] rounded-lg text-xs font-semibold cursor-pointer"
                >
                  Create System
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Stage Add / Edit Modal */}
      {stageModal && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
          <div className="w-full max-w-md bg-[var(--bg-surface)] border border-[var(--border-strong)] rounded-2xl p-5 space-y-4" style={{ boxShadow: 'var(--shadow-popover)' }}>
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-[var(--ink-primary)]">
                {stageModal.editingStage ? 'Edit Stage' : 'Add Stage'}
              </h3>
              <button
                type="button"
                onClick={() => setStageModal(null)}
                className="p-1 text-[var(--ink-muted)] hover:text-[var(--ink-primary)] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveStage} className="space-y-3">
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-medium text-[var(--ink-secondary)] mb-1">
                    Rank
                  </label>
                  <input
                    type="number"
                    value={stRank}
                    onChange={(e) => setStRank(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-[var(--bg-canvas)] border border-[var(--border-subtle)] rounded-lg text-xs font-mono text-[var(--ink-primary)] focus:outline-none focus:border-[var(--accent)]"
                  />
                </div>
                <div className="col-span-2">
                  <label className="block text-xs font-medium text-[var(--ink-secondary)] mb-1">
                    Stage Name *
                  </label>
                  <input
                    type="text"
                    required
                    autoFocus
                    value={stName}
                    onChange={(e) => setStName(e.target.value)}
                    placeholder="e.g. Qi Condensation"
                    className="w-full px-3 py-2 bg-[var(--bg-canvas)] border border-[var(--border-subtle)] rounded-lg text-xs text-[var(--ink-primary)] focus:outline-none focus:border-[var(--accent)]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-[var(--ink-secondary)] mb-1">
                  Sub-ranks (comma-separated)
                </label>
                <input
                  type="text"
                  value={stSubRanks}
                  onChange={(e) => setStSubRanks(e.target.value)}
                  placeholder="e.g. Early, Mid, Late, Peak"
                  className="w-full px-3 py-2 bg-[var(--bg-canvas)] border border-[var(--border-subtle)] rounded-lg text-xs text-[var(--ink-primary)] focus:outline-none focus:border-[var(--accent)]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[var(--ink-secondary)] mb-1">
                  Breakthrough / Unlock Requirement
                </label>
                <input
                  type="text"
                  value={stReq}
                  onChange={(e) => setStReq(e.target.value)}
                  placeholder="e.g. Level 10 cap or Spirit Vein resonance"
                  className="w-full px-3 py-2 bg-[var(--bg-canvas)] border border-[var(--border-subtle)] rounded-lg text-xs text-[var(--ink-primary)] focus:outline-none focus:border-[var(--accent)]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[var(--ink-secondary)] mb-1">
                  Description
                </label>
                <textarea
                  rows={2}
                  value={stDesc}
                  onChange={(e) => setStDesc(e.target.value)}
                  placeholder="Capabilities and traits at this stage..."
                  className="w-full px-3 py-2 bg-[var(--bg-canvas)] border border-[var(--border-subtle)] rounded-lg text-xs text-[var(--ink-primary)] focus:outline-none focus:border-[var(--accent)]"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setStageModal(null)}
                  className="px-3 py-1.5 text-xs text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--accent-ink)] rounded-lg text-xs font-semibold cursor-pointer"
                >
                  Save Stage
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Connect Stage Modal */}
      {connectModal && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
          <div className="w-full max-w-md bg-[var(--bg-surface)] border border-[var(--border-strong)] rounded-2xl p-5 space-y-4" style={{ boxShadow: 'var(--shadow-popover)' }}>
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-[var(--ink-primary)]">
                Connect &ldquo;{connectModal.stage.name}&rdquo;
              </h3>
              <button
                type="button"
                onClick={() => setConnectModal(null)}
                className="p-1 text-[var(--ink-muted)] hover:text-[var(--ink-primary)] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleAddConnection} className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-[var(--ink-secondary)] mb-1">
                  Relationship
                </label>
                <SelectMenu
                  value={connRelation}
                  options={RELATION_OPTIONS}
                  onChange={(val) => setConnRelation(val as TierConnectionRelation)}
                  className="w-full"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[var(--ink-secondary)] mb-1">
                  Target System & Stage
                </label>
                <SelectMenu
                  value={connTargetKey}
                  options={allStageOptions.filter(
                    (opt) => opt.value && !opt.value.startsWith(`${connectModal.systemId}::`)
                  )}
                  onChange={setConnTargetKey}
                  placeholder="Select target stage..."
                  className="w-full"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[var(--ink-secondary)] mb-1">
                  Note (Optional)
                </label>
                <input
                  type="text"
                  value={connNote}
                  onChange={(e) => setConnNote(e.target.value)}
                  placeholder="e.g. Same combat output as Foundation Mid"
                  className="w-full px-3 py-2 bg-[var(--bg-canvas)] border border-[var(--border-subtle)] rounded-lg text-xs text-[var(--ink-primary)] focus:outline-none focus:border-[var(--accent)]"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setConnectModal(null)}
                  className="px-3 py-1.5 text-xs text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={!connTargetKey}
                  className="px-4 py-1.5 bg-[var(--accent)] hover:bg-[var(--accent-hover)] disabled:opacity-40 text-[var(--accent-ink)] rounded-lg text-xs font-semibold cursor-pointer"
                >
                  Add Connection
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete System Confirmation Modal */}
      {deleteSysTarget && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
          <div className="w-full max-w-sm bg-[var(--bg-surface)] border border-[var(--border-strong)] rounded-2xl p-5 space-y-3" style={{ boxShadow: 'var(--shadow-popover)' }}>
            <h3 className="text-sm font-semibold text-[var(--ink-primary)]">
              Delete &ldquo;{deleteSysTarget.name}&rdquo;?
            </h3>
            <p className="text-xs text-[var(--ink-secondary)] leading-relaxed">
              This removes the tier system and any cross-system links pointing to it.
            </p>
            <div className="pt-2 flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setDeleteSysTarget(null)}
                className="px-3 py-1.5 text-xs text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  deleteTierSystem(deleteSysTarget.id);
                  setDeleteSysTarget(null);
                }}
                className="px-4 py-1.5 bg-[var(--status-danger)] text-white rounded-lg text-xs font-semibold cursor-pointer"
              >
                Delete System
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
