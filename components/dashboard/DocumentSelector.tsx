'use client';
// components/dashboard/DocumentSelector.tsx

import { useRouter } from 'next/navigation';
import { FileText, ChevronDown } from 'lucide-react';
import { useState, useRef, useEffect } from 'react';
import type { DocumentWithProgress } from '@/types';

interface Props {
  documents: DocumentWithProgress[];
  selected?: string;
  basePath: string;
}

export function DocumentSelector({ documents, selected, basePath }: Props) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const current = documents.find(d => d.id === selected);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen(v => !v)}
        className="flex items-center gap-2 px-3 py-2 glass-card border border-white/8 rounded-xl text-sm hover:border-white/15 transition-all min-w-[200px] max-w-[280px]"
      >
        <FileText size={13} className="text-violet-400 flex-shrink-0" />
        <span className="text-secondary truncate flex-1 text-left">
          {current ? current.title : 'Select document'}
        </span>
        <ChevronDown size={13} className={`text-muted flex-shrink-0 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>

      {open && (
        <div className="absolute right-0 top-11 z-30 w-72 glass-card border border-white/8 rounded-xl shadow-float overflow-hidden py-1">
          {documents.length === 0 ? (
            <p className="text-xs text-muted px-4 py-3">No ready documents</p>
          ) : (
            documents.map(doc => (
              <button
                key={doc.id}
                onClick={() => {
                  router.push(`${basePath}?doc=${doc.id}`);
                  setOpen(false);
                }}
                className={`flex items-center gap-3 w-full px-4 py-2.5 text-left transition-colors ${
                  doc.id === selected ? 'bg-violet-600/15' : 'hover:bg-white/4'
                }`}
              >
                <FileText size={13} className="text-muted flex-shrink-0" />
                <div className="min-w-0">
                  <p className="text-xs font-medium text-primary truncate">{doc.title}</p>
                  <p className="text-[10px] text-muted">{doc.page_count}p · {(doc.file_size / 1024 / 1024).toFixed(1)}MB</p>
                </div>
                {doc.id === selected && (
                  <div className="w-1.5 h-1.5 rounded-full bg-violet-400 ml-auto flex-shrink-0" />
                )}
              </button>
            ))
          )}
        </div>
      )}
    </div>
  );
}
