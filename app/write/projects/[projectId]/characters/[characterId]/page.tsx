'use client';

import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { useProject } from '@/lib/context/ProjectContext';
import { CharacterRole, CharacterStatus, ImportanceLevel } from '@/types/novel';
import {
  Users,
  ArrowLeft,
  Trash2,
  Plus,
  X,
  Shield,
  Zap,
  BookOpen,
  Milestone,
  FileText,
  Key,
  Eye,
  Activity,
  Heart,
} from 'lucide-react';

export default function CharacterDetailPage() {
  const params = useParams();
  const characterId = params?.characterId as string;
  const router = useRouter();

  const {
    data,
    projectId,
    updateCharacter,
    deleteCharacter,
    createRelationship,
    deleteRelationship,
  } = useProject();

  const { characters, relationships, powers, organizations, factions, arcs, chapters } = data;

  const character = characters.find((c) => c.id === characterId);

  // Relationship inline creation state
  const [relTargetId, setRelTargetId] = useState('');
  const [relType, setRelType] = useState<any>('friend');
  const [relDesc, setRelDesc] = useState('');

  // Tag inputs state
  const [newTrait, setNewTrait] = useState('');
  const [newStrength, setNewStrength] = useState('');
  const [newWeakness, setNewWeakness] = useState('');
  const [newSecret, setNewSecret] = useState('');
  const [newKnowledge, setNewKnowledge] = useState('');

  if (!character) {
    return (
      <div className="p-8 max-w-4xl mx-auto text-center space-y-4">
        <h2 className="text-lg font-semibold text-slate-200">Character not found</h2>
        <Link
          href={`/write/projects/${projectId}/characters`}
          className="text-xs text-blue-400 hover:underline"
        >
          ← Return to Characters Database
        </Link>
      </div>
    );
  }

  const handleUpdate = (field: string, val: any) => {
    updateCharacter(characterId, { [field]: val });
  };

  // Character relationships
  const charRelationships = relationships.filter(
    (r) => r.sourceCharacterId === characterId || r.targetCharacterId === characterId
  );

  // Chapters where character appears
  const appearingChapters = chapters.filter(
    (ch) => ch.povCharacterId === characterId || ch.mainCharacterIds?.includes(characterId)
  );

  const handleAddRelationship = (e: React.FormEvent) => {
    e.preventDefault();
    if (!relTargetId || relTargetId === characterId) return;
    createRelationship({
      sourceCharacterId: characterId,
      targetCharacterId: relTargetId,
      type: relType,
      description: relDesc,
      isBidirectional: true,
    });
    setRelTargetId('');
    setRelDesc('');
  };

  // Tag helpers
  const addArrayItem = (field: keyof typeof character, item: string) => {
    if (!item.trim()) return;
    const current = (character[field] as string[]) || [];
    if (!current.includes(item.trim())) {
      handleUpdate(field, [...current, item.trim()]);
    }
  };

  const removeArrayItem = (field: keyof typeof character, itemToRemove: string) => {
    const current = (character[field] as string[]) || [];
    handleUpdate(
      field,
      current.filter((i) => i !== itemToRemove)
    );
  };

  const togglePower = (powerId: string) => {
    const current = character.powerIds || [];
    if (current.includes(powerId)) {
      handleUpdate('powerIds', current.filter((id) => id !== powerId));
    } else {
      handleUpdate('powerIds', [...current, powerId]);
    }
  };

  return (
    <div className="p-3.5 sm:p-6 max-w-6xl mx-auto space-y-4 sm:space-y-7">
      {/* Navigation & Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4 pb-4 border-b border-[#202531]">
        <div className="flex items-center gap-2.5 sm:gap-3">
          <Link
            href={`/write/projects/${projectId}/characters`}
            className="p-2 rounded-xl bg-[#181c25] border border-[#2a3142] text-slate-400 hover:text-slate-200 transition-colors shrink-0"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div>
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-100 flex items-center gap-2">
              {character.name}
            </h1>
            <p className="text-xs text-slate-400">
              {character.role.toUpperCase()} • {character.occupation || 'Unspecified Role'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => {
              if (confirm(`Delete character ${character.name}?`)) {
                deleteCharacter(characterId);
                router.push(`/write/projects/${projectId}/characters`);
              }
            }}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-rose-500/30 text-rose-400 hover:bg-rose-500/10 text-xs transition-colors"
          >
            <Trash2 className="w-3.5 h-3.5" />
            Delete Character
          </button>
        </div>
      </div>

      {/* Grid: 2 Columns */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Col (2 spans): Identity, Personality, Goals, Arc */}
        <div className="lg:col-span-2 space-y-6">
          {/* Identity Section */}
          <div className="bg-[#13161c] border border-[#222733] rounded-2xl p-5 space-y-4">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-blue-400">
              Identity & Profile
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">Full Name</label>
                <input
                  type="text"
                  value={character.name}
                  onChange={(e) => handleUpdate('name', e.target.value)}
                  className="w-full px-3 py-2 bg-[#181c25] border border-[#2a3142] rounded-lg text-xs text-slate-100 focus:outline-none focus:border-blue-500 font-semibold"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">Story Role</label>
                <select
                  value={character.role}
                  onChange={(e: any) => handleUpdate('role', e.target.value)}
                  className="w-full px-3 py-2 bg-[#181c25] border border-[#2a3142] rounded-lg text-xs text-slate-200 focus:outline-none"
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
                <label className="block text-xs font-medium text-slate-400 mb-1">Status</label>
                <select
                  value={character.status}
                  onChange={(e: any) => handleUpdate('status', e.target.value)}
                  className="w-full px-3 py-2 bg-[#181c25] border border-[#2a3142] rounded-lg text-xs text-slate-200 focus:outline-none"
                >
                  <option value="alive">Alive</option>
                  <option value="deceased">Deceased</option>
                  <option value="missing">Missing</option>
                  <option value="unknown">Unknown</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">Age</label>
                <input
                  type="text"
                  value={character.age}
                  onChange={(e) => handleUpdate('age', e.target.value)}
                  className="w-full px-3 py-2 bg-[#181c25] border border-[#2a3142] rounded-lg text-xs text-slate-200 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">Gender</label>
                <input
                  type="text"
                  value={character.gender}
                  onChange={(e) => handleUpdate('gender', e.target.value)}
                  className="w-full px-3 py-2 bg-[#181c25] border border-[#2a3142] rounded-lg text-xs text-slate-200 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">Occupation</label>
                <input
                  type="text"
                  value={character.occupation}
                  onChange={(e) => handleUpdate('occupation', e.target.value)}
                  className="w-full px-3 py-2 bg-[#181c25] border border-[#2a3142] rounded-lg text-xs text-slate-200 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1">Appearance</label>
              <textarea
                rows={2}
                value={character.appearance}
                onChange={(e) => handleUpdate('appearance', e.target.value)}
                placeholder="Physical description, silhouette, clothing style, distinctive features..."
                className="w-full px-3 py-2 bg-[#181c25] border border-[#2a3142] rounded-lg text-xs text-slate-200 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1">Background / History</label>
              <textarea
                rows={3}
                value={character.background}
                onChange={(e) => handleUpdate('background', e.target.value)}
                placeholder="Origin, family pedigree, pivotal past experiences..."
                className="w-full px-3 py-2 bg-[#181c25] border border-[#2a3142] rounded-lg text-xs text-slate-200 focus:outline-none leading-relaxed"
              />
            </div>
          </div>

          {/* Personality Traits & Psychology */}
          <div className="bg-[#13161c] border border-[#222733] rounded-2xl p-5 space-y-4">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-indigo-400">
              Personality & Psychology
            </h2>

            {/* Traits */}
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1.5">Personality Traits</label>
              <div className="flex flex-wrap gap-1.5 mb-2">
                {character.traits?.map((trait) => (
                  <span
                    key={trait}
                    className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md text-xs bg-[#1f2637] border border-[#2d374d] text-slate-200"
                  >
                    {trait}
                    <button
                      onClick={() => removeArrayItem('traits', trait)}
                      className="text-slate-400 hover:text-slate-200 p-0.5"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                ))}
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="Add trait (e.g. Methodical, Cynical)..."
                  value={newTrait}
                  onChange={(e) => setNewTrait(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), (addArrayItem('traits', newTrait), setNewTrait('')))}
                  className="flex-1 px-3 py-1.5 bg-[#181c25] border border-[#2a3142] rounded-lg text-xs text-slate-200 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => {
                    addArrayItem('traits', newTrait);
                    setNewTrait('');
                  }}
                  className="px-3 py-1.5 bg-[#1f2637] text-slate-200 rounded-lg text-xs"
                >
                  Add
                </button>
              </div>
            </div>

            {/* Strengths & Weaknesses */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1.5">Core Strengths</label>
                <div className="flex flex-wrap gap-1.5 mb-2">
                  {character.strengths?.map((str) => (
                    <span
                      key={str}
                      className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md text-xs bg-emerald-950/40 border border-emerald-800/40 text-emerald-300"
                    >
                      {str}
                      <button
                        onClick={() => removeArrayItem('strengths', str)}
                        className="text-emerald-400 hover:text-emerald-200 p-0.5"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  ))}
                </div>
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="Add strength..."
                    value={newStrength}
                    onChange={(e) => setNewStrength(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), (addArrayItem('strengths', newStrength), setNewStrength('')))}
                    className="flex-1 px-3 py-1.5 bg-[#181c25] border border-[#2a3142] rounded-lg text-xs text-slate-200 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      addArrayItem('strengths', newStrength);
                      setNewStrength('');
                    }}
                    className="px-3 py-1.5 bg-[#1f2637] text-slate-200 rounded-lg text-xs"
                  >
                    Add
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1.5">Core Weaknesses</label>
                <div className="flex flex-wrap gap-1.5 mb-2">
                  {character.weaknesses?.map((w) => (
                    <span
                      key={w}
                      className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md text-xs bg-rose-950/40 border border-rose-800/40 text-rose-300"
                    >
                      {w}
                      <button
                        onClick={() => removeArrayItem('weaknesses', w)}
                        className="text-rose-400 hover:text-rose-200 p-0.5"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  ))}
                </div>
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="Add weakness..."
                    value={newWeakness}
                    onChange={(e) => setNewWeakness(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), (addArrayItem('weaknesses', newWeakness), setNewWeakness('')))}
                    className="flex-1 px-3 py-1.5 bg-[#181c25] border border-[#2a3142] rounded-lg text-xs text-slate-200 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      addArrayItem('weaknesses', newWeakness);
                      setNewWeakness('');
                    }}
                    className="px-3 py-1.5 bg-[#1f2637] text-slate-200 rounded-lg text-xs"
                  >
                    Add
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Goals & Internal Motivations */}
          <div className="bg-[#13161c] border border-[#222733] rounded-2xl p-5 space-y-4">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-emerald-400">
              Desires & Layered Goals
            </h2>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">
                  Short-Term Goal (Immediate objective in active arc)
                </label>
                <input
                  type="text"
                  value={character.shortTermGoal}
                  onChange={(e) => handleUpdate('shortTermGoal', e.target.value)}
                  placeholder="What are they currently attempting to execute?"
                  className="w-full px-3 py-2 bg-[#181c25] border border-[#2a3142] rounded-lg text-xs text-slate-200 focus:outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">
                  Long-Term Goal (Overarching story ambition)
                </label>
                <input
                  type="text"
                  value={character.longTermGoal}
                  onChange={(e) => handleUpdate('longTermGoal', e.target.value)}
                  placeholder="What is their ultimate objective for the entire novel?"
                  className="w-full px-3 py-2 bg-[#181c25] border border-[#2a3142] rounded-lg text-xs text-slate-200 focus:outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">
                  Hidden / Subconscious Goal (What they truly crave but won't admit)
                </label>
                <input
                  type="text"
                  value={character.hiddenGoal}
                  onChange={(e) => handleUpdate('hiddenGoal', e.target.value)}
                  placeholder="The unspoken internal need driving their actions..."
                  className="w-full px-3 py-2 bg-[#181c25] border border-[#2a3142] rounded-lg text-xs text-slate-200 focus:outline-none focus:border-blue-500"
                />
              </div>
            </div>
          </div>

          {/* Character Arc Stages */}
          <div className="bg-[#13161c] border border-[#222733] rounded-2xl p-5 space-y-4">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-purple-400">
              Character Arc Progression
            </h2>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">
                  Beginning State (Initial flaw, worldview, or lie believed)
                </label>
                <input
                  type="text"
                  value={character.arcBeginning}
                  onChange={(e) => handleUpdate('arcBeginning', e.target.value)}
                  className="w-full px-3 py-2 bg-[#181c25] border border-[#2a3142] rounded-lg text-xs text-slate-200 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">
                  Turning Point (The choice that breaks their status quo)
                </label>
                <input
                  type="text"
                  value={character.arcTurningPoint}
                  onChange={(e) => handleUpdate('arcTurningPoint', e.target.value)}
                  className="w-full px-3 py-2 bg-[#181c25] border border-[#2a3142] rounded-lg text-xs text-slate-200 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">
                  Crisis / Dark Night of the Soul (Maximum test of conviction)
                </label>
                <input
                  type="text"
                  value={character.arcCrisis}
                  onChange={(e) => handleUpdate('arcCrisis', e.target.value)}
                  className="w-full px-3 py-2 bg-[#181c25] border border-[#2a3142] rounded-lg text-xs text-slate-200 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">
                  Transformation (The realization or internal shift)
                </label>
                <input
                  type="text"
                  value={character.arcTransformation}
                  onChange={(e) => handleUpdate('arcTransformation', e.target.value)}
                  className="w-full px-3 py-2 bg-[#181c25] border border-[#2a3142] rounded-lg text-xs text-slate-200 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">
                  End State (Who they become at the conclusion)
                </label>
                <input
                  type="text"
                  value={character.arcEndState}
                  onChange={(e) => handleUpdate('arcEndState', e.target.value)}
                  className="w-full px-3 py-2 bg-[#181c25] border border-[#2a3142] rounded-lg text-xs text-slate-200 focus:outline-none"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Right Col: Affiliations, Powers, Relationships, Appearances */}
        <div className="space-y-6">
          {/* Affiliations & Factions */}
          <div className="bg-[#13161c] border border-[#222733] rounded-2xl p-5 space-y-4">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-300">
              Affiliations & Arc Assignment
            </h2>

            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1">Organization</label>
              <select
                value={character.organizationId || ''}
                onChange={(e) => handleUpdate('organizationId', e.target.value || undefined)}
                className="w-full px-3 py-2 bg-[#181c25] border border-[#2a3142] rounded-lg text-xs text-slate-200 focus:outline-none"
              >
                <option value="">None / Independent</option>
                {organizations.map((org) => (
                  <option key={org.id} value={org.id}>
                    {org.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1">Faction</label>
              <select
                value={character.factionId || ''}
                onChange={(e) => handleUpdate('factionId', e.target.value || undefined)}
                className="w-full px-3 py-2 bg-[#181c25] border border-[#2a3142] rounded-lg text-xs text-slate-200 focus:outline-none"
              >
                <option value="">None / Neutral</option>
                {factions.map((fac) => (
                  <option key={fac.id} value={fac.id}>
                    {fac.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1">Current Active Arc</label>
              <select
                value={character.currentArcId || ''}
                onChange={(e) => handleUpdate('currentArcId', e.target.value || undefined)}
                className="w-full px-3 py-2 bg-[#181c25] border border-[#2a3142] rounded-lg text-xs text-slate-200 focus:outline-none"
              >
                <option value="">Unassigned</option>
                {arcs.map((a) => (
                  <option key={a.id} value={a.id}>
                    Arc {a.arcNumber}: {a.title}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Powers Assigned */}
          <div className="bg-[#13161c] border border-[#222733] rounded-2xl p-5 space-y-3">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-amber-400 flex items-center gap-1.5">
              <Zap className="w-3.5 h-3.5" />
              Supernatural Abilities
            </h2>
            <div className="space-y-2">
              {powers.length === 0 ? (
                <p className="text-xs text-slate-500">No powers registered in power system yet.</p>
              ) : (
                powers.map((pow) => {
                  const isEquipped = character.powerIds?.includes(pow.id);
                  return (
                    <label
                      key={pow.id}
                      className={`flex items-start gap-2.5 p-2.5 rounded-xl border text-xs cursor-pointer transition-colors ${
                        isEquipped
                          ? 'bg-[#1e1c28] border-amber-500/40 text-amber-200'
                          : 'bg-[#181c25] border-[#2a3142] text-slate-300'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={isEquipped}
                        onChange={() => togglePower(pow.id)}
                        className="mt-0.5 rounded text-amber-500 focus:ring-0"
                      />
                      <div className="flex-1 min-w-0">
                        <div className="font-medium truncate">{pow.name}</div>
                        <div className="text-[10px] text-slate-400">
                          {pow.category} • Tier {pow.tierLevel}
                        </div>
                      </div>
                    </label>
                  );
                })
              )}
            </div>
          </div>

          {/* Relationships with other cast */}
          <div className="bg-[#13161c] border border-[#222733] rounded-2xl p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-rose-400 flex items-center gap-1.5">
                <Heart className="w-3.5 h-3.5" />
                Character Connections
              </h2>
              <Link
                href={`/write/projects/${projectId}/relationships`}
                className="text-[11px] text-blue-400 hover:underline"
              >
                Graph View
              </Link>
            </div>

            <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
              {charRelationships.length === 0 ? (
                <p className="text-xs text-slate-500">No connections mapped yet.</p>
              ) : (
                charRelationships.map((rel) => {
                  const otherId =
                    rel.sourceCharacterId === characterId
                      ? rel.targetCharacterId
                      : rel.sourceCharacterId;
                  const otherChar = characters.find((c) => c.id === otherId);

                  return (
                    <div
                      key={rel.id}
                      className="p-2.5 rounded-xl bg-[#171b24] border border-[#202736] flex items-center justify-between text-xs"
                    >
                      <div className="min-w-0">
                        <div className="font-medium text-slate-200 flex items-center gap-1.5">
                          <Link
                            href={`/write/projects/${projectId}/characters/${otherId}`}
                            className="hover:text-blue-400 hover:underline truncate"
                          >
                            {otherChar?.name || 'Unknown'}
                          </Link>
                          <span className="text-[10px] px-1.5 py-0.2 rounded bg-[#202736] text-blue-300 font-mono">
                            {rel.type}
                          </span>
                        </div>
                        {rel.description && (
                          <p className="text-[11px] text-slate-400 mt-0.5 line-clamp-1">
                            {rel.description}
                          </p>
                        )}
                      </div>
                      <button
                        onClick={() => deleteRelationship(rel.id)}
                        className="text-slate-500 hover:text-rose-400 p-1"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  );
                })
              )}
            </div>

            {/* Quick Add Connection Form */}
            <form onSubmit={handleAddRelationship} className="pt-2 border-t border-[#1e2330] space-y-2">
              <span className="block text-[11px] font-semibold text-slate-400">
                + Add Connection
              </span>
              <div className="grid grid-cols-2 gap-2">
                <select
                  value={relTargetId}
                  onChange={(e) => setRelTargetId(e.target.value)}
                  className="w-full px-2.5 py-1.5 bg-[#181c25] border border-[#2a3142] rounded-lg text-xs text-slate-200 focus:outline-none"
                >
                  <option value="">Select Character...</option>
                  {characters
                    .filter((c) => c.id !== characterId)
                    .map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                </select>
                <select
                  value={relType}
                  onChange={(e) => setRelType(e.target.value)}
                  className="w-full px-2.5 py-1.5 bg-[#181c25] border border-[#2a3142] rounded-lg text-xs text-slate-200 focus:outline-none"
                >
                  <option value="friend">Friend</option>
                  <option value="enemy">Enemy</option>
                  <option value="family">Family</option>
                  <option value="mentor">Mentor</option>
                  <option value="student">Student</option>
                  <option value="rival">Rival</option>
                  <option value="romantic">Romantic</option>
                  <option value="manipulator">Manipulator</option>
                  <option value="alliance">Alliance</option>
                  <option value="unknown">Unknown</option>
                </select>
              </div>
              <input
                type="text"
                placeholder="Relationship notes (e.g. Secretly plotting betrayal)..."
                value={relDesc}
                onChange={(e) => setRelDesc(e.target.value)}
                className="w-full px-2.5 py-1.5 bg-[#181c25] border border-[#2a3142] rounded-lg text-xs text-slate-200 focus:outline-none"
              />
              <button
                type="submit"
                disabled={!relTargetId}
                className="w-full py-1.5 bg-[#1f2637] hover:bg-[#283248] disabled:opacity-40 text-slate-200 rounded-lg text-xs font-medium transition-colors"
              >
                Add Relationship
              </button>
            </form>
          </div>

          {/* Appearances in chapters */}
          <div className="bg-[#13161c] border border-[#222733] rounded-2xl p-5 space-y-3">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
              <FileText className="w-3.5 h-3.5 text-blue-400" />
              Story Appearances ({appearingChapters.length})
            </h2>
            <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
              {appearingChapters.length === 0 ? (
                <p className="text-xs text-slate-500">Not assigned to any chapters yet.</p>
              ) : (
                appearingChapters.map((ch) => (
                  <Link
                    key={ch.id}
                    href={`/write/projects/${projectId}/chapters/${ch.id}`}
                    className="flex items-center justify-between p-2 rounded-lg bg-[#181c25] hover:bg-[#1f2533] text-xs text-slate-300 transition-colors"
                  >
                    <span className="truncate">
                      Ch. {ch.chapterNumber}: {ch.title}
                    </span>
                    <span className="text-[10px] text-slate-500 uppercase">{ch.status}</span>
                  </Link>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
