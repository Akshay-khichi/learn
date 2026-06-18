'use client';
// components/dashboard/DocumentCard.tsx

import { useState } from 'react';
import Link from 'next/link';
import { toast } from 'sonner';
import {
  FileText,
  BookOpen,
  Layers,
  CheckSquare,
  MessageSquare,
  MoreHorizontal,
  Trash2,
  Pencil,
  Loader2,
  AlertCircle,
  Clock,
} from 'lucide-react';
import { deleteDocument, renameDocument } from '@/app/actions/documents';
import type { DocumentWithProgress } from '@/types';

interface DocumentCardProps {
  document: DocumentWithProgress;
  onDeleted?: () => void;
}

const STATUS_CONFIG = {
  ready:      { label: 'Ready',      color: 'text-emerald-400', bg: 'bg-emerald-400/10', dot: 'bg-emerald-400' },
  processing: { label: 'Processing', color: 'text-yellow-400',  bg: 'bg-yellow-400/10',  dot: 'bg-yellow-400 animate-pulse' },
  uploading:  { label: 'Uploading',  color: 'text-blue-400',    bg: 'bg-blue-400/10',    dot: 'bg-blue-400 animate-pulse' },
  error:      { label: 'Error',      color: 'text-red-400',     bg: 'bg-red-400/10',     dot: 'bg-red-400' },
} as const;

function MasteryRing({ pct }: { pct: number }) {
  const r = 16, c = 2 * Math.PI * r;
  const offset = c - (pct / 100) * c;
  return (
    <svg width="40" height="40" className="flex-shrink-0">
      <circle cx="20" cy="20" r={r} fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="3" />
      <circle
        cx="20" cy="20" r={r}
        fill="none"
        stroke="#7c3aed"
        strokeWidth="3"
        strokeDasharray={c}
        strokeDashoffset={offset}
        strokeLinecap="round"
        transform="rotate(-90 20 20)"
        style={{ transition: 'stroke-dashoffset 0.8s ease' }}
      />
      <text x="20" y="24" textAnchor="middle" fontSize="9" fill="#a1a1b3" fontWeight="600">
        {pct}%
      </text>
    </svg>
  );
}

export function DocumentCard({ document: doc, onDeleted }: DocumentCardProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [renaming, setRenaming] = useState(false);
  const [newTitle, setNewTitle] = useState(doc.title);
  const [deleting, setDeleting] = useState(false);

  const status = STATUS_CONFIG[doc.status] ?? STATUS_CONFIG.processing;
  const mastery = doc.progress?.mastery_percentage ?? 0;
  const isReady = doc.status === 'ready';

  const handleDelete = async () => {
    if (!confirm(`Delete "${doc.title}"? This cannot be undone.`)) return;
    setDeleting(true);
    const result = await deleteDocument(doc.id);
    if (result.success) {
      toast.success('Document deleted');
      onDeleted?.();
    } else {
      toast.error(result.error);
      setDeleting(false);
    }
  };

  const handleRename = async () => {
    const trimmed = newTitle.trim();
    if (!trimmed || trimmed === doc.title) { setRenaming(false); return; }
    const result = await renameDocument(doc.id, trimmed);
    if (result.success) {
      toast.success('Renamed');
    } else {
      toast.error(result.error);
      setNewTitle(doc.title);
    }
    setRenaming(false);
  };

  const formatSize = (bytes: number) => `${(bytes / 1024 / 1024).toFixed(1)} MB`;
  const formatDate = (iso: string) =>
    new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

  if (deleting) {
    return (
      <div className="glass-card rounded-2xl p-6 flex items-center justify-center h-[200px]">
        <Loader2 size={20} className="animate-spin text-muted" />
      </div>
    );
  }

  return (
    <div className="glass-card glass-card-hover rounded-2xl p-5 relative group">
      {/* Header */}
      <div className="flex items-start justify-between gap-3 mb-4">
        <div className="flex items-start gap-3 min-w-0">
          <div className="w-9 h-9 rounded-lg bg-violet-600/15 flex items-center justify-center flex-shrink-0 mt-0.5">
            <FileText size={16} className="text-violet-400" />
          </div>
          <div className="min-w-0">
            {renaming ? (
              <input
                value={newTitle}
                onChange={e => setNewTitle(e.target.value)}
                onBlur={handleRename}
                onKeyDown={e => { if (e.key === 'Enter') handleRename(); if (e.key === 'Escape') setRenaming(false); }}
                className="text-sm font-medium text-primary bg-transparent border-b border-violet-500 outline-none w-full"
                autoFocus
              />
            ) : (
              <p className="text-sm font-medium text-primary leading-snug line-clamp-2">
                {doc.title}
              </p>
            )}
            <p className="text-xs text-muted mt-0.5">
              {doc.page_count ? `${doc.page_count}p` : ''}{doc.page_count && doc.file_size ? ' · ' : ''}{formatSize(doc.file_size)}
              {' · '}{formatDate(doc.created_at)}
            </p>
          </div>
        </div>

        {/* Menu button */}
        <div className="relative">
          <button
            onClick={() => setMenuOpen(v => !v)}
            className="w-7 h-7 rounded-lg flex items-center justify-center opacity-0 group-hover:opacity-100 hover:bg-white/8 transition-all"
          >
            <MoreHorizontal size={14} className="text-secondary" />
          </button>

          {menuOpen && (
            <>
              <div className="fixed inset-0 z-10" onClick={() => setMenuOpen(false)} />
              <div className="absolute right-0 top-8 z-20 w-40 glass-card border border-white/8 rounded-xl overflow-hidden shadow-float py-1">
                <button
                  onClick={() => { setMenuOpen(false); setRenaming(true); }}
                  className="flex items-center gap-2.5 w-full px-3 py-2 text-xs text-secondary hover:text-primary hover:bg-white/5 transition-colors"
                >
                  <Pencil size={12} /> Rename
                </button>
                <button
                  onClick={() => { setMenuOpen(false); handleDelete(); }}
                  className="flex items-center gap-2.5 w-full px-3 py-2 text-xs text-red-400 hover:bg-red-400/10 transition-colors"
                >
                  <Trash2 size={12} /> Delete
                </button>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Status / mastery */}
      <div className="flex items-center justify-between mb-4">
        <div className={`inline-flex items-center gap-1.5 px-2 py-1 rounded-full text-xs font-medium ${status.bg} ${status.color}`}>
          <div className={`w-1.5 h-1.5 rounded-full ${status.dot}`} />
          {status.label}
          {doc.status === 'processing' && <Loader2 size={10} className="animate-spin ml-0.5" />}
        </div>

        {isReady && <MasteryRing pct={mastery} />}
      </div>

      {/* Error message */}
      {doc.status === 'error' && doc.error_message && (
        <div className="flex items-start gap-2 mb-3 px-2.5 py-2 rounded-lg bg-red-400/8 border border-red-400/15">
          <AlertCircle size={12} className="text-red-400 flex-shrink-0 mt-0.5" />
          <p className="text-xs text-red-300 leading-snug">{doc.error_message}</p>
        </div>
      )}

      {/* Quick stats (when ready) */}
      {isReady && doc.progress && (
        <div className="grid grid-cols-4 gap-1 mb-4">
          {[
            { icon: BookOpen,     label: 'Notes',  val: doc.progress.notes_read ? '✓' : '—' },
            { icon: Layers,       label: 'Cards',  val: `${doc.progress.flashcards_completed}/${doc.progress.flashcards_total}` },
            { icon: CheckSquare,  label: 'Quiz',   val: doc.progress.quiz_best_score != null ? `${doc.progress.quiz_best_score}%` : '—' },
            { icon: MessageSquare,label: 'Tutor',  val: doc.progress.tutor_messages > 0 ? `${doc.progress.tutor_messages}` : '—' },
          ].map(({ icon: Icon, label, val }) => (
            <div key={label} className="text-center px-1 py-1.5 rounded-lg bg-white/2">
              <p className="text-[11px] font-medium text-primary">{val}</p>
              <p className="text-[9px] text-muted uppercase tracking-wide mt-0.5">{label}</p>
            </div>
          ))}
        </div>
      )}

      {/* Actions */}
      {isReady ? (
        <div className="grid grid-cols-2 gap-2">
          <Link
            href={`/dashboard/notes?doc=${doc.id}`}
            className="flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-medium text-secondary hover:text-primary bg-white/3 hover:bg-white/6 transition-all border border-white/5"
          >
            <BookOpen size={12} /> Notes
          </Link>
          <Link
            href={`/dashboard/tutor?doc=${doc.id}`}
            className="flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-medium text-violet-300 bg-violet-600/12 hover:bg-violet-600/20 transition-all border border-violet-500/20"
          >
            <MessageSquare size={12} /> Ask AI
          </Link>
        </div>
      ) : doc.status === 'processing' || doc.status === 'uploading' ? (
        <div className="flex items-center gap-2 py-2 text-xs text-muted">
          <Clock size={11} /> AI is generating your study materials...
        </div>
      ) : null}
    </div>
  );
}
