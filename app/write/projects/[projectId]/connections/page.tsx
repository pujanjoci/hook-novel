'use client';

import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import { useProject } from '@/lib/context/ProjectContext';
import {
  Share2,
  Users,
  Shield,
  Zap,
  MapPin,
  HelpCircle,
  Milestone,
  FileText,
  Eye,
  ArrowRight,
  Filter,
} from 'lucide-react';

interface KnowledgeNode {
  id: string;
  name: string;
  type: 'character' | 'organization' | 'power' | 'location' | 'mystery' | 'arc' | 'chapter';
  subtitle?: string;
  link: string;
}

interface KnowledgeEdge {
  sourceId: string;
  targetId: string;
  relation: string;
}

export default function ConnectionsPage() {
  const { data, projectId } = useProject();
  const {
    characters,
    organizations,
    powers,
    locations,
    mysteries,
    arcs,
    chapters,
    relationships,
    foreshadowing,
  } = data;

  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(characters[0]?.id || null);
  const [filterType, setFilterType] = useState<string>('all');

  // Build unified graph nodes
  const nodes = useMemo<KnowledgeNode[]>(() => {
    const list: KnowledgeNode[] = [];

    characters.forEach((c) =>
      list.push({
        id: c.id,
        name: c.name,
        type: 'character',
        subtitle: `${c.role} • ${c.occupation}`,
        link: `/write/projects/${projectId}/characters/${c.id}`,
      })
    );

    organizations.forEach((o) =>
      list.push({
        id: o.id,
        name: o.name,
        type: 'organization',
        subtitle: o.publicIdentity,
        link: `/write/projects/${projectId}/organizations`,
      })
    );

    powers.forEach((p) =>
      list.push({
        id: p.id,
        name: p.name,
        type: 'power',
        subtitle: `${p.category} • Tier ${p.tierLevel}`,
        link: `/write/projects/${projectId}/powers`,
      })
    );

    locations.forEach((l) =>
      list.push({
        id: l.id,
        name: l.name,
        type: 'location',
        subtitle: `${l.type} • ${l.region}`,
        link: `/write/projects/${projectId}/locations`,
      })
    );

    mysteries.forEach((m) =>
      list.push({
        id: m.id,
        name: m.name,
        type: 'mystery',
        subtitle: m.status,
        link: `/write/projects/${projectId}/mysteries`,
      })
    );

    arcs.forEach((a) =>
      list.push({
        id: a.id,
        name: `Arc ${a.arcNumber}: ${a.title}`,
        type: 'arc',
        subtitle: a.status,
        link: `/write/projects/${projectId}/arcs/${a.id}`,
      })
    );

    chapters.forEach((ch) =>
      list.push({
        id: ch.id,
        name: `Ch. ${ch.chapterNumber}: ${ch.title}`,
        type: 'chapter',
        subtitle: ch.status,
        link: `/write/projects/${projectId}/chapters/${ch.id}`,
      })
    );

    return list;
  }, [characters, organizations, powers, locations, mysteries, arcs, chapters, projectId]);

  // Build unified graph edges
  const edges = useMemo<KnowledgeEdge[]>(() => {
    const list: KnowledgeEdge[] = [];

    // Character ↔ Character relationships
    relationships.forEach((rel) => {
      list.push({
        sourceId: rel.sourceCharacterId,
        targetId: rel.targetCharacterId,
        relation: rel.type,
      });
    });

    // Character ↔ Organization
    characters.forEach((c) => {
      if (c.organizationId) {
        list.push({
          sourceId: c.id,
          targetId: c.organizationId,
          relation: 'member of',
        });
      }
    });

    // Character ↔ Power
    powers.forEach((p) => {
      p.userCharacterIds?.forEach((cid) => {
        list.push({
          sourceId: cid,
          targetId: p.id,
          relation: 'wields',
        });
      });
    });

    // Character ↔ Current Arc
    characters.forEach((c) => {
      if (c.currentArcId) {
        list.push({
          sourceId: c.id,
          targetId: c.currentArcId,
          relation: 'active in',
        });
      }
    });

    // Mystery ↔ Character
    mysteries.forEach((m) => {
      m.relatedCharacterIds?.forEach((cid) => {
        list.push({
          sourceId: cid,
          targetId: m.id,
          relation: 'investigates / involved',
        });
      });
    });

    // Chapter ↔ Location
    chapters.forEach((ch) => {
      if (ch.locationId) {
        list.push({
          sourceId: ch.id,
          targetId: ch.locationId,
          relation: 'takes place in',
        });
      }
    });

    // Chapter ↔ POV Character
    chapters.forEach((ch) => {
      if (ch.povCharacterId) {
        list.push({
          sourceId: ch.povCharacterId,
          targetId: ch.id,
          relation: 'POV narrator',
        });
      }
    });

    return list;
  }, [characters, relationships, powers, mysteries, chapters]);

  // Filter nodes
  const filteredNodes = useMemo(() => {
    if (filterType === 'all') return nodes;
    return nodes.filter((n) => n.type === filterType);
  }, [nodes, filterType]);

  const selectedNode = nodes.find((n) => n.id === selectedNodeId);

  // Connected edges for selected node
  const connectedEdges = useMemo(() => {
    if (!selectedNodeId) return [];
    return edges.filter(
      (e) => e.sourceId === selectedNodeId || e.targetId === selectedNodeId
    );
  }, [edges, selectedNodeId]);

  return (
    <div className="p-3.5 sm:p-6 max-w-7xl mx-auto space-y-4 sm:space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4 pb-4 border-b border-[#202531]">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-100 flex items-center gap-2 sm:gap-2.5">
            <Share2 className="w-5 sm:w-6 h-5 sm:h-6 text-blue-400" />
            Story Knowledge Graph & Cross-Entity Connections
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Visual matrix connecting characters, organizations, powers, mysteries, locations, and chapters.
          </p>
        </div>

        {/* Filter by entity type */}
        <div className="flex items-center gap-2">
          <select
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
            className="px-3 py-1.5 bg-[#181c25] border border-[#2a3142] rounded-xl text-xs text-slate-200 focus:outline-none"
          >
            <option value="all">All Entity Types ({nodes.length})</option>
            <option value="character">Characters</option>
            <option value="organization">Organizations</option>
            <option value="power">Powers</option>
            <option value="location">Locations</option>
            <option value="mystery">Mysteries</option>
            <option value="arc">Arcs</option>
            <option value="chapter">Chapters</option>
          </select>
        </div>
      </div>

      {/* Main Layout: Node Matrix on Left, Connection Inspector on Right */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Node Matrix Browser */}
        <div className="lg:col-span-2 bg-[#13161c] border border-[#222733] rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Select Entity to Trace Cross-Links
            </span>
            <span className="text-xs text-slate-500 font-mono">
              {filteredNodes.length} nodes • {edges.length} connections
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5 max-h-[580px] overflow-y-auto pr-1">
            {filteredNodes.map((n) => {
              const isSelected = n.id === selectedNodeId;

              return (
                <div
                  key={n.id}
                  onClick={() => setSelectedNodeId(n.id)}
                  className={`p-3 rounded-xl border cursor-pointer transition-all ${
                    isSelected
                      ? 'bg-blue-600/15 border-blue-500/50 text-white shadow-md'
                      : 'bg-[#171b24] border-[#222733] text-slate-300 hover:bg-[#1d2331]'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span
                      className={`text-[9px] px-1.5 py-0.2 rounded uppercase font-mono font-bold ${
                        n.type === 'character'
                          ? 'bg-blue-500/20 text-blue-400'
                          : n.type === 'power'
                          ? 'bg-amber-500/20 text-amber-400'
                          : n.type === 'mystery'
                          ? 'bg-purple-500/20 text-purple-400'
                          : n.type === 'location'
                          ? 'bg-emerald-500/20 text-emerald-400'
                          : 'bg-[#252c3d] text-slate-400'
                      }`}
                    >
                      {n.type}
                    </span>
                  </div>
                  <h4 className="font-semibold text-xs truncate text-slate-100">{n.name}</h4>
                  {n.subtitle && (
                    <p className="text-[10px] text-slate-500 truncate mt-0.5">{n.subtitle}</p>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Selected Entity Connection Inspector */}
        <div className="bg-[#13161c] border border-[#222733] rounded-2xl p-5 space-y-4">
          <span className="text-xs font-semibold uppercase tracking-wider text-blue-400 block">
            Connection Inspector
          </span>

          {selectedNode ? (
            <div className="space-y-4">
              <div className="p-3.5 rounded-xl bg-[#171b24] border border-[#222733]">
                <span className="text-[10px] font-mono uppercase text-slate-500 block mb-0.5">
                  {selectedNode.type}
                </span>
                <h3 className="text-base font-bold text-slate-100">{selectedNode.name}</h3>
                {selectedNode.subtitle && (
                  <p className="text-xs text-slate-400 mt-0.5">{selectedNode.subtitle}</p>
                )}
                <div className="mt-3 pt-2 border-t border-[#1e2330]">
                  <Link
                    href={selectedNode.link}
                    className="text-xs text-blue-400 hover:text-blue-300 flex items-center gap-1 font-medium"
                  >
                    <span>Open Entity Record</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>

              {/* Direct links */}
              <div className="space-y-2">
                <span className="text-xs font-semibold text-slate-300 block">
                  Connected Entities ({connectedEdges.length})
                </span>

                <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
                  {connectedEdges.length === 0 ? (
                    <p className="text-xs text-slate-500">
                      No direct cross-links established for this entity yet.
                    </p>
                  ) : (
                    connectedEdges.map((edge, idx) => {
                      const otherId =
                        edge.sourceId === selectedNode.id ? edge.targetId : edge.sourceId;
                      const otherNode = nodes.find((n) => n.id === otherId);

                      return (
                        <div
                          key={idx}
                          onClick={() => setSelectedNodeId(otherId)}
                          className="p-2.5 rounded-xl bg-[#171b24] hover:bg-[#1d2331] border border-[#222733] cursor-pointer text-xs transition-colors"
                        >
                          <div className="flex items-center justify-between mb-0.5">
                            <span className="text-[10px] font-mono text-blue-400">
                              {edge.relation}
                            </span>
                            <span className="text-[9px] uppercase font-mono text-slate-500">
                              {otherNode?.type}
                            </span>
                          </div>
                          <span className="font-semibold text-slate-200">
                            {otherNode?.name || otherId}
                          </span>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            </div>
          ) : (
            <p className="text-xs text-slate-500">Select an entity on the left to trace ties.</p>
          )}
        </div>
      </div>
    </div>
  );
}
