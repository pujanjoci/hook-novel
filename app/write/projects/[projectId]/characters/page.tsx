'use client';

import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import { useProject } from '@/lib/context/ProjectContext';
import { Character, CharacterRole, CharacterStatus } from '@/types/novel';
import {
  Users,
  Search,
  Plus,
  Filter,
  Shield,
  Zap,
  Trash2,
  Edit,
  ArrowRight,
  UserCheck,
  AlertCircle,
} from 'lucide-react';

export default function CharactersPage() {
  const { data, projectId, deleteCharacter, setQuickAddType } = useProject();
  const { characters, organizations, factions, powers, arcs } = data;

  const [searchQuery, setSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'name' | 'importance' | 'role'>('importance');
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  // Maps for quick label lookups
  const orgMap = useMemo(() => new Map(organizations.map((o) => [o.id, o.name])), [organizations]);
  const factionMap = useMemo(() => new Map(factions.map((f) => [f.id, f.name])), [factions]);
  const arcMap = useMemo(() => new Map(arcs.map((a) => [a.id, `Arc ${a.arcNumber}: ${a.title}`])), [arcs]);

  const filteredCharacters = useMemo(() => {
    return characters
      .filter((c) => {
        const matchesSearch =
          c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          c.occupation.toLowerCase().includes(searchQuery.toLowerCase()) ||
          c.role.toLowerCase().includes(searchQuery.toLowerCase());
        const matchesRole = roleFilter === 'all' || c.role === roleFilter;
        const matchesStatus = statusFilter === 'all' || c.status === statusFilter;
        return matchesSearch && matchesRole && matchesStatus;
      })
      .sort((a, b) => {
        if (sortBy === 'name') return a.name.localeCompare(b.name);
        if (sortBy === 'role') return a.role.localeCompare(b.role);
        // importance sort: critical > major > supporting > minor
        const weights = { critical: 4, major: 3, supporting: 2, minor: 1 };
        return (weights[b.importance] || 0) - (weights[a.importance] || 0);
      });
  }, [characters, searchQuery, roleFilter, statusFilter, sortBy]);

  const handleDelete = (charId: string) => {
    deleteCharacter(charId);
    setDeleteConfirmId(null);
  };

  return (
    <div className="p-3.5 sm:p-6 max-w-7xl mx-auto space-y-4 sm:space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4 pb-4 border-b border-[#202531]">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-100 flex items-center gap-2 sm:gap-2.5">
            <Users className="w-5 sm:w-6 h-5 sm:h-6 text-blue-400" />
            Character Database & Cast Architecture
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Manage identities, motivations, internal arcs, secrets, and world powers for all {characters.length} characters.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Link
            href={`/write/projects/${projectId}/relationships`}
            className="flex items-center gap-1.5 px-3 py-2 bg-[#181d27] hover:bg-[#202735] text-slate-300 border border-[#262f40] rounded-xl text-xs font-medium transition-colors"
          >
            Relationship Graph
          </Link>
          <button
            onClick={() => setQuickAddType('character')}
            className="flex items-center gap-1.5 px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-semibold shadow-md transition-colors"
          >
            <Plus className="w-4 h-4" />
            New Character
          </button>
        </div>
      </div>

      {/* Search, Filter & Sort Controls */}
      <div className="bg-[#13161c] border border-[#222733] rounded-2xl p-4 flex flex-col md:flex-row items-center gap-3">
        {/* Search Input */}
        <div className="relative flex-1 w-full">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search characters by name, occupation, traits..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-[#181c25] border border-[#2a3142] rounded-xl text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-blue-500"
          />
        </div>

        {/* Filters */}
        <div className="flex flex-wrap items-center gap-2.5 w-full md:w-auto">
          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            className="px-3 py-2 bg-[#181c25] border border-[#2a3142] rounded-xl text-xs text-slate-300 focus:outline-none"
          >
            <option value="all">All Roles</option>
            <option value="protagonist">Protagonist</option>
            <option value="deuteragonist">Deuteragonist</option>
            <option value="antagonist">Antagonist</option>
            <option value="major">Major</option>
            <option value="supporting">Supporting</option>
            <option value="minor">Minor</option>
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 bg-[#181c25] border border-[#2a3142] rounded-xl text-xs text-slate-300 focus:outline-none"
          >
            <option value="all">All Statuses</option>
            <option value="alive">Alive</option>
            <option value="deceased">Deceased</option>
            <option value="missing">Missing</option>
            <option value="unknown">Unknown</option>
          </select>

          <select
            value={sortBy}
            onChange={(e: any) => setSortBy(e.target.value)}
            className="px-3 py-2 bg-[#181c25] border border-[#2a3142] rounded-xl text-xs text-slate-300 focus:outline-none"
          >
            <option value="importance">Sort: Importance</option>
            <option value="name">Sort: Name (A-Z)</option>
            <option value="role">Sort: Role</option>
          </select>
        </div>
      </div>

      {/* Character Cards Grid */}
      {filteredCharacters.length === 0 ? (
        <div className="bg-[#13161c] border border-[#222733] rounded-2xl p-12 text-center space-y-3">
          <Users className="w-10 h-10 text-slate-600 mx-auto" />
          <h3 className="text-sm font-semibold text-slate-300">No characters found</h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            {searchQuery
              ? 'Try modifying your search or filter criteria.'
              : 'Create your protagonist to begin building the cast.'}
          </p>
          <button
            onClick={() => setQuickAddType('character')}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-medium transition-colors"
          >
            + Create First Character
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredCharacters.map((char) => {
            const orgName = char.organizationId ? orgMap.get(char.organizationId) : null;
            const factionName = char.factionId ? factionMap.get(char.factionId) : null;
            const charPowers = powers.filter((p) => p.userCharacterIds?.includes(char.id));

            return (
              <div
                key={char.id}
                className="bg-[#13161c] border border-[#222733] hover:border-[#2e3647] rounded-2xl p-5 flex flex-col justify-between transition-colors relative group"
              >
                <div className="space-y-3">
                  {/* Top Badges */}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span
                        className={`text-[10px] uppercase font-semibold px-2 py-0.5 rounded-full ${
                          char.role === 'protagonist'
                            ? 'bg-blue-500/20 text-blue-400 border border-blue-500/30'
                            : char.role === 'antagonist'
                            ? 'bg-rose-500/20 text-rose-400 border border-rose-500/30'
                            : char.role === 'deuteragonist'
                            ? 'bg-purple-500/20 text-purple-400 border border-purple-500/30'
                            : 'bg-[#1e2432] text-slate-400'
                        }`}
                      >
                        {char.role}
                      </span>
                      <span
                        className={`text-[10px] px-2 py-0.5 rounded-full ${
                          char.status === 'alive'
                            ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                            : char.status === 'deceased'
                            ? 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                            : 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                        }`}
                      >
                        {char.status}
                      </span>
                    </div>

                    <span className="text-[10px] text-slate-500 uppercase tracking-wider font-mono">
                      {char.importance}
                    </span>
                  </div>

                  {/* Character Name & Identity */}
                  <div>
                    <Link
                      href={`/write/projects/${projectId}/characters/${char.id}`}
                      className="text-base font-bold text-slate-100 hover:text-blue-400 transition-colors inline-block"
                    >
                      {char.name}
                    </Link>
                    <p className="text-xs text-slate-400 mt-0.5 line-clamp-1">
                      {char.occupation || `${char.age ? `${char.age} yrs • ` : ''}${char.gender}`}
                    </p>
                  </div>

                  {/* Short Goal */}
                  {char.shortTermGoal && (
                    <div className="text-xs text-slate-300 bg-[#171b24] p-2.5 rounded-xl border border-[#202736]">
                      <span className="text-slate-500 block text-[10px] uppercase font-semibold mb-0.5">
                        Current Goal
                      </span>
                      <p className="line-clamp-2">{char.shortTermGoal}</p>
                    </div>
                  )}

                  {/* Affiliation / Powers tags */}
                  <div className="flex flex-wrap gap-1 text-[11px]">
                    {orgName && (
                      <span className="px-2 py-0.5 rounded-md bg-[#1a202d] text-blue-300 border border-[#273248] flex items-center gap-1">
                        <Shield className="w-3 h-3 text-blue-400" />
                        <span className="truncate max-w-[120px]">{orgName}</span>
                      </span>
                    )}
                    {factionName && (
                      <span className="px-2 py-0.5 rounded-md bg-[#1a202d] text-purple-300 border border-[#273248]">
                        {factionName}
                      </span>
                    )}
                    {charPowers.map((pow) => (
                      <span
                        key={pow.id}
                        className="px-2 py-0.5 rounded-md bg-[#211a2d] text-amber-300 border border-[#3b2d52] flex items-center gap-1"
                      >
                        <Zap className="w-3 h-3 text-amber-400" />
                        <span className="truncate max-w-[110px]">{pow.name}</span>
                      </span>
                    ))}
                  </div>
                </div>

                {/* Footer Actions */}
                <div className="mt-4 pt-3 border-t border-[#1e2330] flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setDeleteConfirmId(char.id)}
                      className="p-1.5 text-slate-500 hover:text-rose-400 rounded-lg hover:bg-rose-500/10 transition-colors"
                      title="Delete character"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <Link
                    href={`/write/projects/${projectId}/characters/${char.id}`}
                    className="flex items-center gap-1 text-blue-400 hover:text-blue-300 font-medium"
                  >
                    <span>View Dossier</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>

                {/* Delete Confirmation Overlay */}
                {deleteConfirmId === char.id && (
                  <div className="absolute inset-0 z-10 bg-[#12151b]/95 rounded-2xl p-5 flex flex-col justify-center items-center text-center space-y-3">
                    <AlertCircle className="w-6 h-6 text-rose-400" />
                    <p className="text-xs text-slate-200">
                      Delete <strong>{char.name}</strong> and all associated relationships?
                    </p>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => setDeleteConfirmId(null)}
                        className="px-3 py-1 text-xs text-slate-400 hover:text-slate-200"
                      >
                        Cancel
                      </button>
                      <button
                        onClick={() => handleDelete(char.id)}
                        className="px-3 py-1 bg-rose-600 hover:bg-rose-500 text-white rounded-lg text-xs font-medium"
                      >
                        Confirm Delete
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
