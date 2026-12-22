'use client';

import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import { useProject } from '@/lib/context/ProjectContext';
import { RelationshipType } from '@/types/novel';
import { GitFork, Plus, Filter, Users, X, ArrowRight, Heart } from 'lucide-react';

const RELATION_COLORS: Record<RelationshipType, { stroke: string; bg: string; text: string }> = {
  friend: { stroke: '#10b981', bg: 'bg-emerald-500/10', text: 'text-emerald-400' },
  enemy: { stroke: '#ef4444', bg: 'bg-rose-500/10', text: 'text-rose-400' },
  family: { stroke: '#14b8a6', bg: 'bg-teal-500/10', text: 'text-teal-400' },
  mentor: { stroke: '#8b5cf6', bg: 'bg-purple-500/10', text: 'text-purple-400' },
  student: { stroke: '#a855f7', bg: 'bg-purple-500/10', text: 'text-purple-400' },
  rival: { stroke: '#f97316', bg: 'bg-orange-500/10', text: 'text-orange-400' },
  romantic: { stroke: '#ec4899', bg: 'bg-pink-500/10', text: 'text-pink-400' },
  manipulator: { stroke: '#f59e0b', bg: 'bg-amber-500/10', text: 'text-amber-400' },
  alliance: { stroke: '#3b82f6', bg: 'bg-blue-500/10', text: 'text-blue-400' },
  unknown: { stroke: '#64748b', bg: 'bg-slate-500/10', text: 'text-slate-400' },
};

export default function RelationshipsPage() {
  const { data, projectId, createRelationship, deleteRelationship } = useProject();
  const { characters, relationships } = data;

  const [selectedCharId, setSelectedCharId] = useState<string | null>(null);
  const [filterType, setFilterType] = useState<string>('all');

  // Inline connection creation
  const [sourceId, setSourceId] = useState('');
  const [targetId, setTargetId] = useState('');
  const [newType, setNewType] = useState<RelationshipType>('friend');
  const [newDesc, setNewDesc] = useState('');

  // Calculate coordinates for nodes in a circle
  const nodePositions = useMemo(() => {
    const total = characters.length;
    const centerX = 350;
    const centerY = 280;
    const radius = Math.min(220, Math.max(160, total * 32));

    const positions = new Map<string, { x: number; y: number }>();
    characters.forEach((char, idx) => {
      const angle = (idx / Math.max(1, total)) * 2 * Math.PI - Math.PI / 2;
      const x = centerX + radius * Math.cos(angle);
      const y = centerY + radius * Math.sin(angle);
      positions.set(char.id, { x, y });
    });
    return positions;
  }, [characters]);

  // Filtered relationships
  const visibleRelationships = useMemo(() => {
    return relationships.filter((r) => {
      const matchesType = filterType === 'all' || r.type === filterType;
      const matchesSelected =
        !selectedCharId ||
        r.sourceCharacterId === selectedCharId ||
        r.targetCharacterId === selectedCharId;
      return matchesType && matchesSelected;
    });
  }, [relationships, filterType, selectedCharId]);

  const handleAddRelationship = (e: React.FormEvent) => {
    e.preventDefault();
    if (!sourceId || !targetId || sourceId === targetId) return;
    createRelationship({
      sourceCharacterId: sourceId,
      targetCharacterId: targetId,
      type: newType,
      description: newDesc,
      isBidirectional: true,
    });
    setNewDesc('');
  };

  const selectedCharacter = characters.find((c) => c.id === selectedCharId);

  return (
    <div className="p-3.5 sm:p-6 max-w-7xl mx-auto space-y-4 sm:space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4 pb-4 border-b border-[#202531]">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-100 flex items-center gap-2 sm:gap-2.5">
            <GitFork className="w-5 sm:w-6 h-5 sm:h-6 text-blue-400" />
            Character Relationship Graph
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Visual network map of rivalries, alliances, familial bonds, and psychological manipulation across the cast.
          </p>
        </div>

        {/* Filter dropdown */}
        <div className="flex items-center gap-3">
          <select
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
            className="px-3 py-2 bg-[#181c25] border border-[#2a3142] rounded-xl text-xs text-slate-200 focus:outline-none"
          >
            <option value="all">All Relationship Types</option>
            <option value="friend">Friends</option>
            <option value="enemy">Enemies</option>
            <option value="family">Family</option>
            <option value="mentor">Mentors</option>
            <option value="rival">Rivals</option>
            <option value="romantic">Romantic</option>
            <option value="manipulator">Manipulators</option>
            <option value="alliance">Alliances</option>
          </select>
        </div>
      </div>

      {/* Main Grid: SVG Graph on Left, Inspector & Quick Add on Right */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* SVG Interactive Canvas */}
        <div className="lg:col-span-2 bg-[#13161c] border border-[#222733] rounded-2xl p-4 flex flex-col items-center justify-center min-h-[360px] sm:min-h-[580px] relative overflow-hidden select-none">
          {/* Instructions banner */}
          <div className="absolute top-3 left-3 sm:top-4 sm:left-4 z-10 text-[10px] sm:text-[11px] text-slate-400 bg-[#181d27]/90 px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-lg border border-[#262f40] backdrop-blur-sm">
            Click node to inspect ties
          </div>

          {selectedCharId && (
            <button
              onClick={() => setSelectedCharId(null)}
              className="absolute top-3 right-3 sm:top-4 sm:right-4 z-10 text-xs text-blue-400 hover:text-blue-300 bg-[#181d27]/90 px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-lg border border-[#262f40] flex items-center gap-1"
            >
              Clear Selection <X className="w-3.5 h-3.5" />
            </button>
          )}

          {characters.length < 2 ? (
            <div className="py-20 text-center space-y-3">
              <GitFork className="w-10 h-10 text-blue-400 mx-auto opacity-70" />
              <h3 className="text-sm font-semibold text-slate-200">
                {characters.length === 0 ? 'No characters in cast yet' : 'At least 2 characters needed'}
              </h3>
              <p className="text-xs text-slate-500 max-w-xs mx-auto">
                Create multiple characters to map network ties, rivalries, alliances, and romantic tensions.
              </p>
              <Link
                href={`/write/projects/${projectId}/characters`}
                className="inline-block px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-semibold shadow-md transition-colors"
              >
                + Add Characters
              </Link>
            </div>
          ) : (
            <svg
              className="w-full h-auto max-h-[540px] max-w-[700px] aspect-[700/560]"
              viewBox="0 0 700 560"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              {/* Edges */}
              {visibleRelationships.map((rel) => {
                const sourcePos = nodePositions.get(rel.sourceCharacterId);
                const targetPos = nodePositions.get(rel.targetCharacterId);
                if (!sourcePos || !targetPos) return null;

                const midX = (sourcePos.x + targetPos.x) / 2;
                const midY = (sourcePos.y + targetPos.y) / 2;
                const strokeColor = RELATION_COLORS[rel.type]?.stroke || '#64748b';

                return (
                  <g key={rel.id} className="transition-opacity">
                    <line
                      x1={sourcePos.x}
                      y1={sourcePos.y}
                      x2={targetPos.x}
                      y2={targetPos.y}
                      stroke={strokeColor}
                      strokeWidth={2}
                      strokeDasharray={rel.type === 'manipulator' ? '4 3' : undefined}
                      opacity={0.7}
                    />
                    {/* Badge on middle of line */}
                    <rect
                      x={midX - 28}
                      y={midY - 10}
                      width={56}
                      height={20}
                      rx={6}
                      fill="#12151b"
                      stroke={strokeColor}
                      strokeWidth={1}
                      opacity={0.9}
                    />
                    <text
                      x={midX}
                      y={midY + 3.5}
                      textAnchor="middle"
                      fill={strokeColor}
                      fontSize="9"
                      fontWeight="600"
                      className="font-mono uppercase tracking-wider"
                    >
                      {rel.type}
                    </text>
                  </g>
                );
              })}

              {/* Nodes */}
              {characters.map((char) => {
                const pos = nodePositions.get(char.id);
                if (!pos) return null;

                const isSelected = selectedCharId === char.id;
                const isProtagonist = char.role === 'protagonist';
                const isAntagonist = char.role === 'antagonist';

                const nodeFill = isSelected
                  ? '#2563eb'
                  : isProtagonist
                  ? '#1e3a8a'
                  : isAntagonist
                  ? '#881337'
                  : '#1f2637';

                const strokeColor = isSelected
                  ? '#60a5fa'
                  : isProtagonist
                  ? '#3b82f6'
                  : isAntagonist
                  ? '#f43f5e'
                  : '#3b4661';

                return (
                  <g
                    key={char.id}
                    onClick={() => setSelectedCharId(isSelected ? null : char.id)}
                    className="cursor-pointer group"
                  >
                    {/* Node circle */}
                    <circle
                      cx={pos.x}
                      cy={pos.y}
                      r={isSelected ? 26 : 22}
                      fill={nodeFill}
                      stroke={strokeColor}
                      strokeWidth={isSelected ? 3 : 2}
                      className="transition-all duration-150"
                    />

                    {/* Initials */}
                    <text
                      x={pos.x}
                      y={pos.y + 4}
                      textAnchor="middle"
                      fill="#ffffff"
                      fontSize={isSelected ? '12' : '11'}
                      fontWeight="bold"
                    >
                      {char.name
                        .split(' ')
                        .map((n) => n[0])
                        .join('')
                        .slice(0, 2)}
                    </text>

                    {/* Character Name below node */}
                    <text
                      x={pos.x}
                      y={pos.y + (isSelected ? 42 : 36)}
                      textAnchor="middle"
                      fill={isSelected ? '#60a5fa' : '#e2e8f0'}
                      fontSize="11"
                      fontWeight={isSelected ? '700' : '500'}
                      className="drop-shadow-sm select-none"
                    >
                      {char.name}
                    </text>
                  </g>
                );
              })}
            </svg>
          )}

          {/* Color Legend */}
          <div className="w-full pt-3 border-t border-[#1f2533] flex flex-wrap items-center justify-center gap-3 text-[10px]">
            {Object.entries(RELATION_COLORS).map(([type, color]) => (
              <div key={type} className="flex items-center gap-1.5">
                <span
                  className="w-2.5 h-2.5 rounded-full"
                  style={{ backgroundColor: color.stroke }}
                />
                <span className="text-slate-400 capitalize">{type}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Right Panel: Selected Character Dossier + Inline Add Connection */}
        <div className="space-y-6">
          {/* Selected Node Details */}
          <div className="bg-[#13161c] border border-[#222733] rounded-2xl p-5 space-y-4">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-300">
              Connection Inspector
            </h2>

            {selectedCharacter ? (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-base font-bold text-slate-100">{selectedCharacter.name}</h3>
                    <p className="text-xs text-slate-400">
                      {selectedCharacter.role} • {selectedCharacter.occupation}
                    </p>
                  </div>
                  <Link
                    href={`/write/projects/${projectId}/characters/${selectedCharacter.id}`}
                    className="p-1.5 rounded-lg bg-blue-600/20 text-blue-400 hover:bg-blue-600/30 text-xs font-medium"
                  >
                    Open Dossier
                  </Link>
                </div>

                {selectedCharacter.shortTermGoal && (
                  <div className="text-xs bg-[#171b24] p-2.5 rounded-xl border border-[#202736] text-slate-300">
                    <span className="text-[10px] text-slate-500 uppercase font-semibold block mb-0.5">
                      Short-Term Goal
                    </span>
                    <p>{selectedCharacter.shortTermGoal}</p>
                  </div>
                )}

                {/* Direct connections list */}
                <div className="space-y-2 pt-2">
                  <span className="text-xs font-semibold text-slate-400 block">
                    Direct Connections ({visibleRelationships.length})
                  </span>
                  {visibleRelationships.length === 0 ? (
                    <p className="text-xs text-slate-500">No connections mapped.</p>
                  ) : (
                    visibleRelationships.map((rel) => {
                      const otherId =
                        rel.sourceCharacterId === selectedCharacter.id
                          ? rel.targetCharacterId
                          : rel.sourceCharacterId;
                      const other = characters.find((c) => c.id === otherId);
                      const col = RELATION_COLORS[rel.type] || RELATION_COLORS.unknown;

                      return (
                        <div
                          key={rel.id}
                          className="p-2.5 rounded-xl bg-[#171b24] border border-[#202736] flex items-center justify-between text-xs"
                        >
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5 font-medium text-slate-200">
                              <span>{other?.name || 'Unknown'}</span>
                              <span
                                className={`text-[10px] px-1.5 py-0.2 rounded font-mono ${col.bg} ${col.text}`}
                              >
                                {rel.type}
                              </span>
                            </div>
                            {rel.description && (
                              <p className="text-[11px] text-slate-400 mt-0.5">{rel.description}</p>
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
              </div>
            ) : (
              <p className="text-xs text-slate-500">
                Click any character node in the graph on the left to see full connection details.
              </p>
            )}
          </div>

          {/* Create Connection Form */}
          <div className="bg-[#13161c] border border-[#222733] rounded-2xl p-5 space-y-4">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-blue-400 flex items-center gap-1.5">
              <Plus className="w-4 h-4" />
              Add New Relationship
            </h2>

            <form onSubmit={handleAddRelationship} className="space-y-3">
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">
                  Source Character
                </label>
                <select
                  value={sourceId}
                  onChange={(e) => setSourceId(e.target.value)}
                  className="w-full px-3 py-2 bg-[#181c25] border border-[#2a3142] rounded-lg text-xs text-slate-200 focus:outline-none"
                >
                  <option value="">Select Character A...</option>
                  {characters.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name} ({c.role})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">
                  Target Character
                </label>
                <select
                  value={targetId}
                  onChange={(e) => setTargetId(e.target.value)}
                  className="w-full px-3 py-2 bg-[#181c25] border border-[#2a3142] rounded-lg text-xs text-slate-200 focus:outline-none"
                >
                  <option value="">Select Character B...</option>
                  {characters
                    .filter((c) => c.id !== sourceId)
                    .map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name} ({c.role})
                      </option>
                    ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">
                  Relationship Type
                </label>
                <select
                  value={newType}
                  onChange={(e: any) => setNewType(e.target.value)}
                  className="w-full px-3 py-2 bg-[#181c25] border border-[#2a3142] rounded-lg text-xs text-slate-200 focus:outline-none"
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

              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1">
                  Dynamic / Context Note
                </label>
                <input
                  type="text"
                  placeholder="e.g. Bound by an unspoken secret pact..."
                  value={newDesc}
                  onChange={(e) => setNewDesc(e.target.value)}
                  className="w-full px-3 py-2 bg-[#181c25] border border-[#2a3142] rounded-lg text-xs text-slate-200 focus:outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={!sourceId || !targetId}
                className="w-full py-2 bg-blue-600 hover:bg-blue-500 disabled:opacity-40 text-white rounded-lg text-xs font-semibold transition-colors shadow-sm"
              >
                Create Relationship Edge
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
