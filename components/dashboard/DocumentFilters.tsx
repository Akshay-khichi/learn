'use client';

import { useState } from 'react';
import { SlidersHorizontal, X } from 'lucide-react';
import type { DocumentWithProgress } from '@/types';

type SortKey = 'newest' | 'oldest' | 'name' | 'mastery' | 'size';
type StatusFilter = 'all' | 'ready' | 'processing' | 'error';

interface DocumentFiltersProps {
  documents: DocumentWithProgress[];
  onFilter: (filtered: DocumentWithProgress[]) => void;
}

function applyFilter(
  documents: DocumentWithProgress[],
  sort: SortKey,
  status: StatusFilter,
): DocumentWithProgress[] {
  let result = [...documents];

  if (status !== 'all') result = result.filter(d => d.status === status);

  result.sort((a, b) => {
    switch (sort) {
      case 'newest':  return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
      case 'oldest':  return new Date(a.created_at).getTime() - new Date(b.created_at).getTime();
      case 'name':    return a.title.localeCompare(b.title);
      case 'mastery': return (b.progress?.mastery_percentage ?? 0) - (a.progress?.mastery_percentage ?? 0);
      case 'size':    return b.file_size - a.file_size;
      default:        return 0;
    }
  });

  return result;
}

export function DocumentFilters({ documents, onFilter }: DocumentFiltersProps) {
  const [sort, setSort]       = useState<SortKey>('newest');
  const [status, setStatus]   = useState<StatusFilter>('all');
  const [showPanel, setShowPanel] = useState(false);

  const hasFilters = sort !== 'newest' || status !== 'all';

  const handleSort = (s: SortKey) => {
    setSort(s);
    onFilter(applyFilter(documents, s, status));
  };

  const handleStatus = (s: StatusFilter) => {
    setStatus(s);
    onFilter(applyFilter(documents, sort, s));
  };

  const reset = () => {
    setSort('newest');
    setStatus('all');
    onFilter(documents);
  };

  return (
    // 'relative' is required — the dropdown panel uses absolute positioning
    <div className="relative flex items-center gap-2">
      <button
        onClick={() => setShowPanel(v => !v)}
        className={`flex items-center gap-2 px-3 py-2 rounded-xl text-sm border transition-all ${
          showPanel || hasFilters
            ? 'bg-violet-600/15 border-violet-500/30 text-violet-300'
            : 'glass-card border-white/7 text-secondary hover:border-white/12'
        }`}
      >
        <SlidersHorizontal size={14} />
        Filter
        {hasFilters && (
          <span className="w-4 h-4 rounded-full bg-violet-500 text-white text-[9px] font-bold flex items-center justify-center">
            !
          </span>
        )}
      </button>

      {hasFilters && (
        <button
          onClick={reset}
          className="flex items-center gap-1 text-xs text-muted hover:text-secondary transition-colors"
        >
          <X size={12} /> Reset
        </button>
      )}

      {showPanel && (
        <>
          {/* Click-outside overlay */}
          <div className="fixed inset-0 z-20" onClick={() => setShowPanel(false)} />

          {/* Dropdown panel — positioned relative to THIS div (which has relative) */}
          <div className="absolute top-full mt-2 right-0 z-30 glass-card border border-white/8 rounded-2xl p-4 shadow-float w-64">
            <p className="text-xs font-semibold text-muted uppercase tracking-widest mb-3">
              Sort by
            </p>
            <div className="grid grid-cols-2 gap-1.5 mb-4">
              {(
                [
                  ['newest', 'Newest'],
                  ['oldest', 'Oldest'],
                  ['name',   'Name'],
                  ['mastery','Mastery'],
                  ['size',   'File Size'],
                ] as [SortKey, string][]
              ).map(([key, label]) => (
                <button
                  key={key}
                  onClick={() => handleSort(key)}
                  className={`px-3 py-2 rounded-lg text-xs transition-all ${
                    sort === key
                      ? 'bg-violet-600/20 text-violet-300 border border-violet-500/30'
                      : 'text-muted hover:text-secondary hover:bg-white/4'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            <p className="text-xs font-semibold text-muted uppercase tracking-widest mb-3">
              Status
            </p>
            <div className="grid grid-cols-2 gap-1.5">
              {(
                [
                  ['all',        'All'],
                  ['ready',      'Ready'],
                  ['processing', 'Processing'],
                  ['error',      'Error'],
                ] as [StatusFilter, string][]
              ).map(([key, label]) => (
                <button
                  key={key}
                  onClick={() => handleStatus(key)}
                  className={`px-3 py-2 rounded-lg text-xs transition-all ${
                    status === key
                      ? 'bg-violet-600/20 text-violet-300 border border-violet-500/30'
                      : 'text-muted hover:text-secondary hover:bg-white/4'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
