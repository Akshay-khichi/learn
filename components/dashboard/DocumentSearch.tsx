'use client';

import { useState, useTransition, useDeferredValue } from 'react';
import { Search, X } from 'lucide-react';
import type { DocumentWithProgress } from '@/types';

interface DocumentSearchProps {
  documents: DocumentWithProgress[];
  onFilter?: (filtered: DocumentWithProgress[]) => void;
}

export function DocumentSearch({ documents, onFilter }: DocumentSearchProps) {
  const [query, setQuery] = useState('');
  const [, startTransition] = useTransition();
  const deferredQuery = useDeferredValue(query);

  const filtered =
    deferredQuery.trim().length === 0
      ? documents
      : documents.filter(
          d =>
            d.title.toLowerCase().includes(deferredQuery.toLowerCase()) ||
            d.file_name.toLowerCase().includes(deferredQuery.toLowerCase()) ||
            (d.subject ?? '').toLowerCase().includes(deferredQuery.toLowerCase()) ||
            (d.summary ?? '').toLowerCase().includes(deferredQuery.toLowerCase()),
        );

  // Notify parent of filtered result when a callback is provided
  // (parent is responsible for rendering the filtered cards)
  if (onFilter && deferredQuery !== query) {
    onFilter(filtered);
  }

  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2 glass-card border border-white/8 rounded-xl px-3.5 py-2.5 focus-within:border-violet-500/40 transition-colors">
        <Search size={15} className="text-muted flex-shrink-0" />
        <input
          type="text"
          value={query}
          onChange={e =>
            startTransition(() => {
              const next = e.target.value;
              setQuery(next);
              onFilter?.(
                next.trim().length === 0
                  ? documents
                  : documents.filter(
                      d =>
                        d.title.toLowerCase().includes(next.toLowerCase()) ||
                        d.file_name.toLowerCase().includes(next.toLowerCase()),
                    ),
              );
            })
          }
          placeholder="Search documents by title, subject, or content…"
          className="flex-1 bg-transparent text-sm text-secondary placeholder-muted outline-none"
        />
        {query && (
          <button
            onClick={() => {
              setQuery('');
              onFilter?.(documents);
            }}
            className="text-muted hover:text-secondary transition-colors"
          >
            <X size={14} />
          </button>
        )}
      </div>

      {deferredQuery.trim() && (
        <p className="text-xs text-muted px-1">
          {filtered.length} result{filtered.length !== 1 ? 's' : ''} for &ldquo;{deferredQuery}&rdquo;
        </p>
      )}
    </div>
  );
}
