'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { useProject } from '@/lib/context/ProjectContext';
import { runContinuityAudit } from '@/lib/continuity/checker';
import { ContinuitySeverity, ContinuityIssue } from '@/types/novel';
import { AlertTriangle, CheckCircle2, ArrowRight, AlertCircle, Info, RefreshCw } from 'lucide-react';

export default function ContinuityPage() {
  const { data, projectId } = useProject();
  const [severityFilter, setSeverityFilter] = useState<string>('all');

  const issues = useMemo(() => runContinuityAudit(data), [data]);

  const criticalIssues = useMemo(() => issues.filter((i) => i.severity === 'critical'), [issues]);
  const warningIssues = useMemo(() => issues.filter((i) => i.severity === 'warning'), [issues]);
  const infoIssues = useMemo(() => issues.filter((i) => i.severity === 'info'), [issues]);

  const filteredIssues = useMemo(() => {
    if (severityFilter === 'all') return issues;
    return issues.filter((i) => i.severity === severityFilter);
  }, [issues, severityFilter]);

  return (
    <div className="p-3.5 sm:p-6 max-w-5xl mx-auto space-y-4 sm:space-y-7">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4 pb-4 border-b border-[#202531]">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-100 flex items-center gap-2 sm:gap-2.5">
            <AlertTriangle className="w-5 sm:w-6 h-5 sm:h-6 text-rose-400" />
            Automated Story Continuity Checker
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Automated diagnostic engine detecting chronological conflicts, premature payoffs, unmotivated characters, and plot anomalies.
          </p>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {/* Critical */}
        <div
          onClick={() => setSeverityFilter(severityFilter === 'critical' ? 'all' : 'critical')}
          className={`p-5 rounded-2xl border cursor-pointer transition-all ${
            criticalIssues.length > 0
              ? 'bg-rose-500/10 border-rose-500/40 hover:border-rose-500/60'
              : 'bg-[#13161c] border-[#222733]'
          }`}
        >
          <div className="flex items-center justify-between text-xs font-semibold text-rose-400 uppercase">
            <span>Critical Conflicts</span>
            <AlertCircle className="w-4 h-4" />
          </div>
          <div className="text-2xl font-bold text-slate-100 mt-2">{criticalIssues.length}</div>
          <p className="text-[11px] text-slate-500 mt-1">
            Order reversals, dead characters appearing, missing arcs
          </p>
        </div>

        {/* Warnings */}
        <div
          onClick={() => setSeverityFilter(severityFilter === 'warning' ? 'all' : 'warning')}
          className={`p-5 rounded-2xl border cursor-pointer transition-all ${
            warningIssues.length > 0
              ? 'bg-amber-500/10 border-amber-500/40 hover:border-amber-500/60'
              : 'bg-[#13161c] border-[#222733]'
          }`}
        >
          <div className="flex items-center justify-between text-xs font-semibold text-amber-400 uppercase">
            <span>Warnings</span>
            <AlertTriangle className="w-4 h-4" />
          </div>
          <div className="text-2xl font-bold text-slate-100 mt-2">{warningIssues.length}</div>
          <p className="text-[11px] text-slate-500 mt-1">
            Characters without goals, unbounded magic powers
          </p>
        </div>

        {/* Info */}
        <div
          onClick={() => setSeverityFilter(severityFilter === 'info' ? 'all' : 'info')}
          className="p-5 rounded-2xl bg-[#13161c] border border-[#222733] hover:border-[#2e374d] cursor-pointer transition-all"
        >
          <div className="flex items-center justify-between text-xs font-semibold text-blue-400 uppercase">
            <span>Information / Suggestions</span>
            <Info className="w-4 h-4" />
          </div>
          <div className="text-2xl font-bold text-slate-100 mt-2">{infoIssues.length}</div>
          <p className="text-[11px] text-slate-500 mt-1">
            Undefined chapter purpose, open plot threads
          </p>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-2 text-xs">
        <button
          onClick={() => setSeverityFilter('all')}
          className={`px-3 py-1.5 rounded-lg border transition-colors ${
            severityFilter === 'all'
              ? 'bg-blue-600 text-white border-blue-500'
              : 'bg-[#181c25] border-[#2a3142] text-slate-400 hover:text-slate-200'
          }`}
        >
          All Issues ({issues.length})
        </button>
        <button
          onClick={() => setSeverityFilter('critical')}
          className={`px-3 py-1.5 rounded-lg border transition-colors ${
            severityFilter === 'critical'
              ? 'bg-rose-600 text-white border-rose-500'
              : 'bg-[#181c25] border-[#2a3142] text-slate-400 hover:text-slate-200'
          }`}
        >
          Critical ({criticalIssues.length})
        </button>
        <button
          onClick={() => setSeverityFilter('warning')}
          className={`px-3 py-1.5 rounded-lg border transition-colors ${
            severityFilter === 'warning'
              ? 'bg-amber-600 text-white border-amber-500'
              : 'bg-[#181c25] border-[#2a3142] text-slate-400 hover:text-slate-200'
          }`}
        >
          Warnings ({warningIssues.length})
        </button>
        <button
          onClick={() => setSeverityFilter('info')}
          className={`px-3 py-1.5 rounded-lg border transition-colors ${
            severityFilter === 'info'
              ? 'bg-blue-600 text-white border-blue-500'
              : 'bg-[#181c25] border-[#2a3142] text-slate-400 hover:text-slate-200'
          }`}
        >
          Info ({infoIssues.length})
        </button>
      </div>

      {/* Issues List */}
      <div className="space-y-3">
        {filteredIssues.length === 0 ? (
          <div className="bg-[#13161c] border border-[#222733] rounded-2xl p-12 text-center space-y-3">
            <CheckCircle2 className="w-10 h-10 text-emerald-400 mx-auto" />
            <h3 className="text-base font-bold text-slate-100">Story Continuity Is Clean</h3>
            <p className="text-xs text-slate-400 max-w-sm mx-auto">
              No logical contradictions, broken order dependencies, or missing links detected in this filter.
            </p>
          </div>
        ) : (
          filteredIssues.map((issue) => {
            const isCrit = issue.severity === 'critical';
            const isWarn = issue.severity === 'warning';

            return (
              <div
                key={issue.id}
                className={`p-5 rounded-2xl border transition-colors ${
                  isCrit
                    ? 'bg-rose-950/15 border-rose-500/30'
                    : isWarn
                    ? 'bg-amber-950/15 border-amber-500/30'
                    : 'bg-[#13161c] border-[#222733]'
                }`}
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span
                        className={`text-[10px] px-2 py-0.2 rounded font-mono uppercase font-bold ${
                          isCrit
                            ? 'bg-rose-500/20 text-rose-400'
                            : isWarn
                            ? 'bg-amber-500/20 text-amber-400'
                            : 'bg-blue-500/20 text-blue-400'
                        }`}
                      >
                        {issue.severity}
                      </span>
                      <span className="text-[10px] uppercase font-mono text-slate-500">
                        {issue.entityType}
                      </span>
                    </div>
                    <h3 className="text-sm font-bold text-slate-100">{issue.title}</h3>
                    <p className="text-xs text-slate-300 leading-relaxed">{issue.description}</p>
                    {issue.suggestedAction && (
                      <p className="text-xs text-blue-400/90 pt-1">
                        <strong>Suggested Fix:</strong> {issue.suggestedAction}
                      </p>
                    )}
                  </div>

                  <Link
                    href={issue.targetLink}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#181d27] hover:bg-[#202735] text-slate-200 border border-[#2b3548] text-xs font-semibold shrink-0 self-start sm:self-auto transition-colors"
                  >
                    <span>Fix in Entity</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
