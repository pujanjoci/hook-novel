'use client';

import React, { useState, useMemo } from 'react';
import { useProject } from '@/lib/context/ProjectContext';
import { Power } from '@/types/novel';
import { SelectMenu, SelectOption } from '@/components/ui/SelectMenu';
import { TierSystemsBuilder } from '@/components/powers/TierSystemsBuilder';
import { Zap, Plus, Trash2, ShieldAlert, Layers, X } from 'lucide-react';

export default function PowerSystemPage() {
  const {
    data,
    updatePowerSystem,
    createPower,
    updatePower,
    deletePower,
  } = useProject();
  const { powerSystem, powers } = data;
  const tierSystems = useMemo(() => data.tierSystems || [], [data.tierSystems]);

  const [activeTab, setActiveTab] = useState<'tiers' | 'powers' | 'rules'>('tiers');
  const [selectedPowerId, setSelectedPowerId] = useState<string | null>(powers[0]?.id || null);
  const [showNewPowerModal, setShowNewPowerModal] = useState(false);
  const [deletePowerTarget, setDeletePowerTarget] = useState<Power | null>(null);

  const [newCategoryName, setNewCategoryName] = useState('');

  // New Power form state
  const [newPowerName, setNewPowerName] = useState('');
  const [newPowerCat, setNewPowerCat] = useState(powerSystem.categories[0] || 'Offensive');
  const [newPowerDesc, setNewPowerDesc] = useState('');
  const [newPowerCost, setNewPowerCost] = useState('');
  const [newPowerWeakness, setNewPowerWeakness] = useState('');
  const [newPowerTier, setNewPowerTier] = useState(1);

  const [newRule, setNewRule] = useState('');
  const [newLimitation, setNewLimitation] = useState('');

  const selectedPower = powers.find((p) => p.id === selectedPowerId) || powers[0] || null;

  const categoryOptions: SelectOption[] = useMemo(
    () => powerSystem.categories.map((c) => ({ value: c, label: c })),
    [powerSystem.categories]
  );

  const tierSystemOptions: SelectOption[] = useMemo(
    () => [
      { value: '', label: 'None' },
      ...tierSystems.map((s) => ({ value: s.id, label: s.name, hint: s.domain })),
    ],
    [tierSystems]
  );

  const stageOptionsForSelectedPower: SelectOption[] = useMemo(() => {
    if (!selectedPower?.tierSystemId) return [{ value: '', label: 'None' }];
    const sys = tierSystems.find((s) => s.id === selectedPower.tierSystemId);
    if (!sys) return [{ value: '', label: 'None' }];
    return [
      { value: '', label: 'Unspecified stage' },
      ...[...sys.stages]
        .sort((a, b) => a.rank - b.rank)
        .map((st) => ({ value: st.id, label: `${st.rank}. ${st.name}` })),
    ];
  }, [selectedPower, tierSystems]);

  const handleAddCategory = () => {
    if (!newCategoryName.trim()) return;
    const cat = newCategoryName.trim();
    if (!powerSystem.categories.includes(cat)) {
      updatePowerSystem({ categories: [...powerSystem.categories, cat] });
    }
    setNewCategoryName('');
  };

  const handleRemoveCategory = (catToRemove: string) => {
    updatePowerSystem({
      categories: powerSystem.categories.filter((c) => c !== catToRemove),
    });
  };

  const handleCreatePower = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPowerName.trim()) return;
    const created = createPower({
      name: newPowerName.trim(),
      category: newPowerCat,
      description: newPowerDesc.trim(),
      userCharacterIds: [],
      strength: '',
      weakness: newPowerWeakness.trim(),
      cost: newPowerCost.trim(),
      limitations: '',
      progression: '',
      counters: '',
      firstAppearance: '',
      importantUses: '',
      tierLevel: Number(newPowerTier) || 1,
    });
    setSelectedPowerId(created.id);
    setShowNewPowerModal(false);
    setNewPowerName('');
    setNewPowerDesc('');
    setNewPowerCost('');
    setNewPowerWeakness('');
  };

  const addToList = (field: 'rules' | 'limitations', item: string) => {
    if (!item.trim()) return;
    const current = powerSystem[field] || [];
    updatePowerSystem({ [field]: [...current, item.trim()] });
  };

  const removeFromList = (field: 'rules' | 'limitations', itemToRemove: string) => {
    const current = powerSystem[field] || [];
    updatePowerSystem({ [field]: current.filter((i) => i !== itemToRemove) });
  };

  return (
    <div className="p-4 sm:p-6 max-w-7xl mx-auto space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[var(--border-subtle)]">
        <div>
          <h1
            className="text-2xl sm:text-3xl font-semibold tracking-tight text-[var(--ink-primary)] flex items-center gap-2.5"
            style={{ fontFamily: 'var(--font-newsreader), Georgia, serif' }}
          >
            <Zap className="w-6 h-6 text-[var(--accent)]" />
            Tiers & Power Systems
          </h1>
          <p className="text-xs text-[var(--ink-secondary)] mt-1">
            {tierSystems.length} {tierSystems.length === 1 ? 'tier system' : 'tier systems'} ·{' '}
            {powers.length} {powers.length === 1 ? 'ability' : 'abilities'}
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowNewPowerModal(true)}
          className="flex items-center gap-1.5 px-4 py-2 bg-[var(--bg-surface)] border border-[var(--border-subtle)] hover:border-[var(--border-strong)] text-[var(--ink-primary)] rounded-lg text-xs font-semibold transition-colors cursor-pointer self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>New Power Entry</span>
        </button>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-[var(--border-subtle)] pb-2 text-xs font-semibold overflow-x-auto custom-scrollbar whitespace-nowrap">
        {[
          { id: 'tiers', label: `Tiers & Paths (${tierSystems.length})`, icon: Layers },
          { id: 'powers', label: `Power Entries (${powers.length})`, icon: Zap },
          { id: 'rules', label: 'Rules & Limitations', icon: ShieldAlert },
        ].map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id as 'tiers' | 'powers' | 'rules')}
              className={`px-3.5 py-1.5 rounded-lg transition-colors flex items-center gap-2 cursor-pointer ${
                active
                  ? 'bg-[var(--accent-soft)] text-[var(--accent)] border border-[var(--accent)]/40'
                  : 'text-[var(--ink-muted)] hover:text-[var(--ink-primary)] hover:bg-[var(--bg-elevated)]'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: MULTI-SYSTEM TIERS & PATHS */}
      {activeTab === 'tiers' && <TierSystemsBuilder />}

      {/* TAB 2: POWER ENTRIES */}
      {activeTab === 'powers' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="space-y-3 lg:col-span-1">
            <div className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-2xl p-4 space-y-2.5">
              <span className="text-xs font-semibold text-[var(--ink-primary)] block">
                Categories ({powerSystem.categories.length})
              </span>
              <div className="flex flex-wrap gap-1.5">
                {powerSystem.categories.map((cat) => (
                  <span
                    key={cat}
                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] bg-[var(--bg-elevated)] border border-[var(--border-subtle)] text-[var(--ink-secondary)]"
                  >
                    {cat}
                    <button
                      type="button"
                      onClick={() => handleRemoveCategory(cat)}
                      className="text-[var(--ink-muted)] hover:text-[var(--status-danger)] p-0.5 cursor-pointer"
                    >
                      <X className="w-2.5 h-2.5" />
                    </button>
                  </span>
                ))}
              </div>
              <div className="flex gap-1.5 pt-1">
                <input
                  type="text"
                  placeholder="New category..."
                  value={newCategoryName}
                  onChange={(e) => setNewCategoryName(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleAddCategory();
                    }
                  }}
                  className="flex-1 px-2.5 py-1.5 bg-[var(--bg-canvas)] border border-[var(--border-subtle)] rounded-lg text-xs text-[var(--ink-primary)] focus:outline-none focus:border-[var(--accent)]"
                />
                <button
                  type="button"
                  onClick={handleAddCategory}
                  className="px-2.5 py-1.5 bg-[var(--bg-elevated)] text-[var(--ink-primary)] text-xs rounded-lg border border-[var(--border-subtle)] cursor-pointer"
                >
                  +
                </button>
              </div>
            </div>

            <div className="space-y-2">
              {powers.length === 0 ? (
                <div className="p-6 text-center text-xs text-[var(--ink-muted)] bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-2xl space-y-2">
                  <Zap className="w-5 h-5 text-[var(--accent)] mx-auto opacity-70" />
                  <p>No powers added yet.</p>
                  <button
                    type="button"
                    onClick={() => setShowNewPowerModal(true)}
                    className="px-3 py-1.5 bg-[var(--accent-soft)] text-[var(--accent)] rounded-lg text-xs font-medium cursor-pointer"
                  >
                    + Add Power
                  </button>
                </div>
              ) : (
                powers.map((pow) => {
                  const isSelected = pow.id === selectedPower?.id;
                  return (
                    <button
                      key={pow.id}
                      type="button"
                      onClick={() => setSelectedPowerId(pow.id)}
                      className={`w-full text-left p-3.5 rounded-xl border transition-colors cursor-pointer ${
                        isSelected
                          ? 'bg-[var(--bg-elevated)] border-[var(--accent)] text-[var(--ink-primary)]'
                          : 'bg-[var(--bg-surface)] border-[var(--border-subtle)] text-[var(--ink-secondary)] hover:border-[var(--border-strong)]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-semibold text-xs truncate">{pow.name}</span>
                        <span className="text-[10px] px-1.5 py-0.5 rounded bg-[var(--bg-canvas)] text-[var(--accent)] font-mono tabular-nums">
                          Tier {pow.tierLevel}
                        </span>
                      </div>
                      <div className="text-[11px] text-[var(--ink-muted)] truncate mt-1">
                        {pow.category} · {pow.description || 'No description'}
                      </div>
                    </button>
                  );
                })
              )}
            </div>
          </div>

          <div className="lg:col-span-2">
            {selectedPower ? (
              <div className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-2xl p-5 sm:p-6 space-y-4">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <h2 className="text-xl font-semibold text-[var(--ink-primary)]">
                      {selectedPower.name}
                    </h2>
                    <p className="text-xs text-[var(--accent)] mt-0.5">
                      {selectedPower.category} · Tier {selectedPower.tierLevel}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setDeletePowerTarget(selectedPower)}
                    className="p-1.5 text-[var(--ink-muted)] hover:text-[var(--status-danger)] rounded-lg hover:bg-[var(--status-danger-soft)] transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-[var(--ink-secondary)] mb-1">
                      Power Name
                    </label>
                    <input
                      type="text"
                      value={selectedPower.name}
                      onChange={(e) => updatePower(selectedPower.id, { name: e.target.value })}
                      className="w-full px-3 py-2 bg-[var(--bg-canvas)] border border-[var(--border-subtle)] rounded-lg text-xs text-[var(--ink-primary)] font-semibold focus:outline-none focus:border-[var(--accent)]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[var(--ink-secondary)] mb-1">
                      Category
                    </label>
                    <SelectMenu
                      value={selectedPower.category}
                      options={categoryOptions}
                      onChange={(val) => updatePower(selectedPower.id, { category: val })}
                      className="w-full"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[var(--ink-secondary)] mb-1">
                      Tier Rank
                    </label>
                    <input
                      type="number"
                      min={0}
                      max={20}
                      value={selectedPower.tierLevel}
                      onChange={(e) =>
                        updatePower(selectedPower.id, { tierLevel: Number(e.target.value) })
                      }
                      className="w-full px-3 py-2 bg-[var(--bg-canvas)] border border-[var(--border-subtle)] rounded-lg text-xs text-[var(--ink-primary)] focus:outline-none font-mono"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-[var(--ink-secondary)] mb-1">
                      Linked Tier System
                    </label>
                    <SelectMenu
                      value={selectedPower.tierSystemId || ''}
                      options={tierSystemOptions}
                      onChange={(val) =>
                        updatePower(selectedPower.id, {
                          tierSystemId: val || undefined,
                          tierStageId: undefined,
                        })
                      }
                      className="w-full"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[var(--ink-secondary)] mb-1">
                      Linked Stage
                    </label>
                    <SelectMenu
                      value={selectedPower.tierStageId || ''}
                      options={stageOptionsForSelectedPower}
                      onChange={(val) =>
                        updatePower(selectedPower.id, { tierStageId: val || undefined })
                      }
                      className="w-full"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-[var(--ink-secondary)] mb-1">
                    Description & Mechanics
                  </label>
                  <textarea
                    rows={3}
                    value={selectedPower.description}
                    onChange={(e) =>
                      updatePower(selectedPower.id, { description: e.target.value })
                    }
                    className="w-full px-3 py-2 bg-[var(--bg-canvas)] border border-[var(--border-subtle)] rounded-lg text-xs text-[var(--ink-primary)] focus:outline-none focus:border-[var(--accent)] leading-relaxed"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-[var(--status-done)] mb-1">
                      Core Strength
                    </label>
                    <textarea
                      rows={2}
                      value={selectedPower.strength}
                      onChange={(e) =>
                        updatePower(selectedPower.id, { strength: e.target.value })
                      }
                      placeholder="What makes this ability formidable?"
                      className="w-full px-3 py-2 bg-[var(--bg-canvas)] border border-[var(--border-subtle)] rounded-lg text-xs text-[var(--ink-primary)] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[var(--status-danger)] mb-1">
                      Weakness & Counter
                    </label>
                    <textarea
                      rows={2}
                      value={selectedPower.weakness}
                      onChange={(e) =>
                        updatePower(selectedPower.id, { weakness: e.target.value })
                      }
                      placeholder="How can adversaries counter this?"
                      className="w-full px-3 py-2 bg-[var(--bg-canvas)] border border-[var(--border-subtle)] rounded-lg text-xs text-[var(--ink-primary)] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[var(--status-drafting)] mb-1">
                      Cost & Toll
                    </label>
                    <textarea
                      rows={2}
                      value={selectedPower.cost}
                      onChange={(e) => updatePower(selectedPower.id, { cost: e.target.value })}
                      placeholder="Energy burn, stamina, recoil..."
                      className="w-full px-3 py-2 bg-[var(--bg-canvas)] border border-[var(--border-subtle)] rounded-lg text-xs text-[var(--ink-primary)] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-[var(--ink-secondary)] mb-1">
                      Limitations
                    </label>
                    <textarea
                      rows={2}
                      value={selectedPower.limitations}
                      onChange={(e) =>
                        updatePower(selectedPower.id, { limitations: e.target.value })
                      }
                      placeholder="Range, cooldown, environmental conditions..."
                      className="w-full px-3 py-2 bg-[var(--bg-canvas)] border border-[var(--border-subtle)] rounded-lg text-xs text-[var(--ink-primary)] focus:outline-none"
                    />
                  </div>
                </div>
              </div>
            ) : (
              <div className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-2xl p-12 text-center text-xs text-[var(--ink-muted)]">
                Select or create a power entry to edit its parameters.
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 3: RULES & LIMITATIONS */}
      {activeTab === 'rules' && (
        <div className="bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-2xl p-6 space-y-6">
          <div className="space-y-2">
            <h2 className="text-sm font-semibold text-[var(--ink-primary)]">
              System Origin & Laws
            </h2>
            <textarea
              rows={3}
              value={powerSystem.origin}
              onChange={(e) => updatePowerSystem({ origin: e.target.value })}
              placeholder="Where do supernatural phenomena originate in this universe?"
              className="w-full px-3 py-2 bg-[var(--bg-canvas)] border border-[var(--border-subtle)] rounded-lg text-xs text-[var(--ink-primary)] focus:outline-none focus:border-[var(--accent)] leading-relaxed"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="p-4 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] space-y-3">
              <span className="text-xs font-semibold text-[var(--accent)] block">
                Core Rules
              </span>
              <div className="space-y-1.5">
                {powerSystem.rules?.map((rule, idx) => (
                  <div
                    key={idx}
                    className="flex items-center justify-between p-2 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-xs text-[var(--ink-primary)]"
                  >
                    <span>{rule}</span>
                    <button
                      type="button"
                      onClick={() => removeFromList('rules', rule)}
                      className="text-[var(--ink-muted)] hover:text-[var(--status-danger)] p-1 cursor-pointer"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                ))}
              </div>
              <div className="flex gap-2 pt-1">
                <input
                  type="text"
                  placeholder="Add rule..."
                  value={newRule}
                  onChange={(e) => setNewRule(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      addToList('rules', newRule);
                      setNewRule('');
                    }
                  }}
                  className="flex-1 px-3 py-1.5 bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-lg text-xs text-[var(--ink-primary)] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => {
                    addToList('rules', newRule);
                    setNewRule('');
                  }}
                  className="px-3 py-1.5 bg-[var(--bg-elevated)] border border-[var(--border-subtle)] text-[var(--ink-primary)] rounded-lg text-xs cursor-pointer"
                >
                  Add
                </button>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-subtle)] space-y-3">
              <span className="text-xs font-semibold text-[var(--status-danger)] block">
                Universal Limitations
              </span>
              <div className="space-y-1.5">
                {powerSystem.limitations?.map((lim, idx) => (
                  <div
                    key={idx}
                    className="flex items-center justify-between p-2 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-xs text-[var(--ink-primary)]"
                  >
                    <span>{lim}</span>
                    <button
                      type="button"
                      onClick={() => removeFromList('limitations', lim)}
                      className="text-[var(--ink-muted)] hover:text-[var(--status-danger)] p-1 cursor-pointer"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                ))}
              </div>
              <div className="flex gap-2 pt-1">
                <input
                  type="text"
                  placeholder="Add limitation..."
                  value={newLimitation}
                  onChange={(e) => setNewLimitation(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      addToList('limitations', newLimitation);
                      setNewLimitation('');
                    }
                  }}
                  className="flex-1 px-3 py-1.5 bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-lg text-xs text-[var(--ink-primary)] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => {
                    addToList('limitations', newLimitation);
                    setNewLimitation('');
                  }}
                  className="px-3 py-1.5 bg-[var(--bg-elevated)] border border-[var(--border-subtle)] text-[var(--ink-primary)] rounded-lg text-xs cursor-pointer"
                >
                  Add
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* New Power Modal */}
      {showNewPowerModal && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
          <div className="w-full max-w-md bg-[var(--bg-surface)] border border-[var(--border-strong)] rounded-2xl p-5 space-y-3" style={{ boxShadow: 'var(--shadow-popover)' }}>
            <h3 className="text-sm font-semibold text-[var(--ink-primary)]">Register New Power</h3>
            <form onSubmit={handleCreatePower} className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-[var(--ink-secondary)] mb-1">
                  Ability Name *
                </label>
                <input
                  type="text"
                  required
                  autoFocus
                  placeholder="e.g. Void Phasing"
                  value={newPowerName}
                  onChange={(e) => setNewPowerName(e.target.value)}
                  className="w-full px-3 py-2 bg-[var(--bg-canvas)] border border-[var(--border-subtle)] rounded-lg text-xs text-[var(--ink-primary)] focus:outline-none focus:border-[var(--accent)]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-[var(--ink-secondary)] mb-1">
                    Category
                  </label>
                  <SelectMenu
                    value={newPowerCat}
                    options={categoryOptions}
                    onChange={setNewPowerCat}
                    className="w-full"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[var(--ink-secondary)] mb-1">
                    Initial Tier
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={20}
                    value={newPowerTier}
                    onChange={(e) => setNewPowerTier(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-[var(--bg-canvas)] border border-[var(--border-subtle)] rounded-lg text-xs text-[var(--ink-primary)] focus:outline-none font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-[var(--ink-secondary)] mb-1">
                  Description
                </label>
                <textarea
                  rows={2}
                  placeholder="How this ability works..."
                  value={newPowerDesc}
                  onChange={(e) => setNewPowerDesc(e.target.value)}
                  className="w-full px-3 py-2 bg-[var(--bg-canvas)] border border-[var(--border-subtle)] rounded-lg text-xs text-[var(--ink-primary)] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-[var(--ink-secondary)] mb-1">
                    Cost
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Stamina"
                    value={newPowerCost}
                    onChange={(e) => setNewPowerCost(e.target.value)}
                    className="w-full px-3 py-2 bg-[var(--bg-canvas)] border border-[var(--border-subtle)] rounded-lg text-xs text-[var(--ink-primary)] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[var(--ink-secondary)] mb-1">
                    Weakness
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Cold iron"
                    value={newPowerWeakness}
                    onChange={(e) => setNewPowerWeakness(e.target.value)}
                    className="w-full px-3 py-2 bg-[var(--bg-canvas)] border border-[var(--border-subtle)] rounded-lg text-xs text-[var(--ink-primary)] focus:outline-none"
                  />
                </div>
              </div>

              <div className="pt-2 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setShowNewPowerModal(false)}
                  className="px-3 py-1.5 text-xs text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--accent-ink)] rounded-lg text-xs font-semibold cursor-pointer"
                >
                  Register Power
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Power Confirmation Modal */}
      {deletePowerTarget && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
          <div className="w-full max-w-sm bg-[var(--bg-surface)] border border-[var(--border-strong)] rounded-2xl p-5 space-y-3" style={{ boxShadow: 'var(--shadow-popover)' }}>
            <h3 className="text-sm font-semibold text-[var(--ink-primary)]">
              Delete &ldquo;{deletePowerTarget.name}&rdquo;?
            </h3>
            <p className="text-xs text-[var(--ink-secondary)]">
              This will permanently remove this power entry.
            </p>
            <div className="pt-2 flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setDeletePowerTarget(null)}
                className="px-3 py-1.5 text-xs text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  deletePower(deletePowerTarget.id);
                  setSelectedPowerId(null);
                  setDeletePowerTarget(null);
                }}
                className="px-4 py-1.5 bg-[var(--status-danger)] text-white rounded-lg text-xs font-semibold cursor-pointer"
              >
                Delete Power
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
