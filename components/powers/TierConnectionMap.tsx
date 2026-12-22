'use client';

import React, { useState, useRef, useEffect, useCallback, useMemo } from 'react';
import { TierSystem, TierStage, TierConnectionRelation } from '@/types/novel';
import { GitBranch, Link2 } from 'lucide-react';

interface TierConnectionMapProps {
  systems: TierSystem[];
  onSelectStage?: (systemId: string, stage: TierStage) => void;
}

interface ComputedEdge {
  id: string;
  fromSystemId: string;
  fromStageId: string;
  toSystemId: string;
  toStageId: string;
  relation: TierConnectionRelation;
  note?: string;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}

const RELATION_COLORS: Record<TierConnectionRelation, { stroke: string; label: string }> = {
  branches_from: { stroke: '#4e9a84', label: 'Branches from' },
  equivalent_to: { stroke: '#60a5fa', label: 'Equivalent to' },
  ascends_to: { stroke: '#d49b4b', label: 'Ascends to' },
  counters: { stroke: '#d96b6b', label: 'Counters' },
};

const SYSTEM_DOT_COLORS: Record<TierSystem['color'], string> = {
  sage: 'bg-[#4e9a84]',
  amber: 'bg-[#d49b4b]',
  sky: 'bg-[#60a5fa]',
  rose: 'bg-[#d96b6b]',
  violet: 'bg-[#a78bfa]',
  slate: 'bg-[#94a3b8]',
};

export function TierConnectionMap({ systems, onSelectStage }: TierConnectionMapProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const stageNodeRefs = useRef<Map<string, HTMLButtonElement>>(new Map());
  const [edges, setEdges] = useState<ComputedEdge[]>([]);
  const [hoveredKey, setHoveredKey] = useState<string | null>(null);

  const orderedSystems = useMemo(() => {
    return [...systems].sort((a, b) => {
      if (a.isBaseline && !b.isBaseline) return -1;
      if (!a.isBaseline && b.isBaseline) return 1;
      return a.name.localeCompare(b.name);
    });
  }, [systems]);

  const setStageRef = useCallback(
    (key: string) => (el: HTMLButtonElement | null) => {
      if (el) {
        stageNodeRefs.current.set(key, el);
      } else {
        stageNodeRefs.current.delete(key);
      }
    },
    []
  );

  const recomputeEdges = useCallback(() => {
    const container = containerRef.current;
    if (!container) return;
    const containerRect = container.getBoundingClientRect();
    const nextEdges: ComputedEdge[] = [];

    for (const sys of orderedSystems) {
      for (const st of sys.stages) {
        const fromEl = stageNodeRefs.current.get(`${sys.id}::${st.id}`);
        if (!fromEl) continue;
        const fromRect = fromEl.getBoundingClientRect();

        for (const conn of st.connections || []) {
          const toEl = stageNodeRefs.current.get(
            `${conn.targetSystemId}::${conn.targetStageId}`
          );
          if (!toEl) continue;
          const toRect = toEl.getBoundingClientRect();

          const fromCenterX = fromRect.left + fromRect.width / 2 - containerRect.left;
          const toCenterX = toRect.left + toRect.width / 2 - containerRect.left;
          const goingRight = toCenterX >= fromCenterX;

          const x1 = goingRight
            ? fromRect.right - containerRect.left
            : fromRect.left - containerRect.left;
          const y1 = fromRect.top + fromRect.height / 2 - containerRect.top;
          const x2 = goingRight
            ? toRect.left - containerRect.left
            : toRect.right - containerRect.left;
          const y2 = toRect.top + toRect.height / 2 - containerRect.top;

          nextEdges.push({
            id: `${sys.id}-${st.id}-${conn.id}`,
            fromSystemId: sys.id,
            fromStageId: st.id,
            toSystemId: conn.targetSystemId,
            toStageId: conn.targetStageId,
            relation: conn.relation,
            note: conn.note,
            x1,
            y1,
            x2,
            y2,
          });
        }
      }
    }

    setEdges(nextEdges);
  }, [orderedSystems]);

  useEffect(() => {
    const raf = requestAnimationFrame(recomputeEdges);
    const container = containerRef.current;
    const observer =
      typeof ResizeObserver !== 'undefined' && container
        ? new ResizeObserver(() => requestAnimationFrame(recomputeEdges))
        : null;
    if (observer && container) observer.observe(container);
    window.addEventListener('resize', recomputeEdges);

    return () => {
      cancelAnimationFrame(raf);
      observer?.disconnect();
      window.removeEventListener('resize', recomputeEdges);
    };
  }, [recomputeEdges]);

  return (
    <div className="space-y-4">
      {/* Legend */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-2.5 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-xs">
        <div className="flex items-center gap-2 text-[var(--ink-secondary)]">
          <GitBranch className="w-3.5 h-3.5 text-[var(--accent)]" />
          <span>Hover a stage to trace its cross-system links. Click to edit.</span>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          {(Object.keys(RELATION_COLORS) as TierConnectionRelation[]).map((rel) => (
            <span key={rel} className="inline-flex items-center gap-1.5 text-[11px] text-[var(--ink-muted)]">
              <span
                className="w-2.5 h-0.5 rounded-full inline-block"
                style={{ backgroundColor: RELATION_COLORS[rel].stroke }}
              />
              {RELATION_COLORS[rel].label}
            </span>
          ))}
        </div>
      </div>

      {/* Scrollable Map Canvas */}
      <div className="overflow-x-auto custom-scrollbar pb-2">
        <div
          ref={containerRef}
          className="relative min-w-[680px] p-5 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)]"
        >
          {/* SVG Connection Lines */}
          <svg
            className="absolute inset-0 w-full h-full pointer-events-none z-10"
            aria-hidden="true"
          >
            {edges.map((edge) => {
              const fromKey = `${edge.fromSystemId}::${edge.fromStageId}`;
              const toKey = `${edge.toSystemId}::${edge.toStageId}`;
              const isHighlighted =
                !hoveredKey || hoveredKey === fromKey || hoveredKey === toKey;
              const dx = Math.max(48, Math.abs(edge.x2 - edge.x1) * 0.45);
              const c1x = edge.x2 >= edge.x1 ? edge.x1 + dx : edge.x1 - dx;
              const c2x = edge.x2 >= edge.x1 ? edge.x2 - dx : edge.x2 + dx;
              const d = `M ${edge.x1} ${edge.y1} C ${c1x} ${edge.y1}, ${c2x} ${edge.y2}, ${edge.x2} ${edge.y2}`;
              const color = RELATION_COLORS[edge.relation]?.stroke || '#4e9a84';

              return (
                <g key={edge.id} style={{ opacity: isHighlighted ? 0.9 : 0.14 }}>
                  <path
                    d={d}
                    fill="none"
                    stroke={color}
                    strokeWidth={hoveredKey && isHighlighted ? 2.5 : 1.75}
                    strokeDasharray={edge.relation === 'equivalent_to' ? '5 4' : undefined}
                  />
                  <circle cx={edge.x1} cy={edge.y1} r={3} fill={color} />
                  <circle cx={edge.x2} cy={edge.y2} r={3.5} fill={color} />
                </g>
              );
            })}
          </svg>

          {/* Columns */}
          <div
            className="relative z-20 grid gap-8"
            style={{
              gridTemplateColumns: `repeat(${Math.max(1, orderedSystems.length)}, minmax(210px, 1fr))`,
            }}
          >
            {orderedSystems.map((sys) => {
              const sortedStages = [...sys.stages].sort((a, b) => a.rank - b.rank);
              return (
                <div key={sys.id} className="space-y-3">
                  <div className="pb-2 border-b border-[var(--border-subtle)] flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <span
                        className={`w-2 h-2 rounded-full shrink-0 ${
                          SYSTEM_DOT_COLORS[sys.color] || 'bg-[var(--accent)]'
                        }`}
                      />
                      <span className="text-xs font-semibold text-[var(--ink-primary)] truncate">
                        {sys.name}
                      </span>
                    </div>
                    <span className="text-[10px] capitalize text-[var(--ink-muted)] shrink-0">
                      {sys.domain}
                    </span>
                  </div>

                  <div className="space-y-2.5">
                    {sortedStages.length === 0 ? (
                      <div className="p-3 rounded-xl border border-dashed border-[var(--border-subtle)] text-[11px] text-[var(--ink-muted)] text-center">
                        No stages
                      </div>
                    ) : (
                      sortedStages.map((stage) => {
                        const key = `${sys.id}::${stage.id}`;
                        const isHovered = hoveredKey === key;
                        const hasLinks = (stage.connections?.length || 0) > 0;
                        return (
                          <button
                            key={stage.id}
                            ref={setStageRef(key)}
                            type="button"
                            onMouseEnter={() => setHoveredKey(key)}
                            onMouseLeave={() => setHoveredKey(null)}
                            onClick={() => onSelectStage?.(sys.id, stage)}
                            className={`w-full text-left p-3 rounded-xl border transition-colors cursor-pointer ${
                              isHovered
                                ? 'bg-[var(--bg-elevated)] border-[var(--accent)]'
                                : 'bg-[var(--bg-canvas)] border-[var(--border-subtle)] hover:border-[var(--border-strong)]'
                            }`}
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-xs font-semibold text-[var(--ink-primary)] truncate">
                                {stage.name}
                              </span>
                              <span className="text-[10px] font-mono tabular-nums text-[var(--ink-muted)] shrink-0">
                                #{stage.rank}
                              </span>
                            </div>
                            {stage.subRanks && stage.subRanks.length > 0 && (
                              <div className="text-[10px] text-[var(--ink-muted)] truncate mt-1">
                                {stage.subRanks.join(' · ')}
                              </div>
                            )}
                            {hasLinks && (
                              <div className="mt-1.5 flex items-center gap-1 text-[10px] text-[var(--accent)]">
                                <Link2 className="w-3 h-3 shrink-0" />
                                <span>
                                  {stage.connections.length}{' '}
                                  {stage.connections.length === 1 ? 'link' : 'links'}
                                </span>
                              </div>
                            )}
                          </button>
                        );
                      })
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
