'use client';
// components/dashboard/NotesViewer.tsx

import { useState, useEffect } from 'react';
import { markNotesRead } from '@/app/actions/notes';
import { BookOpen, Key, Layers, Hash, BookMarked, Image } from 'lucide-react';
import type { Note } from '@/types';

const TABS = [
  { id: 'summary',     label: 'Summary',        icon: BookOpen },
  { id: 'keyPoints',   label: 'Key Concepts',   icon: Key },
  { id: 'sections',    label: 'Full Notes',      icon: Layers },
  { id: 'formulas',    label: 'Formulas',        icon: Hash },
  { id: 'definitions', label: 'Definitions',     icon: BookMarked },
  { id: 'diagrams',    label: 'Diagrams',        icon: Image },
] as const;

type TabId = typeof TABS[number]['id'];

interface NotesViewerProps {
  note: Note;
  documentId: string;
}

export function NotesViewer({ note, documentId }: NotesViewerProps) {
  const [activeTab, setActiveTab] = useState<TabId>('summary');

  // Mark as read when component mounts
  useEffect(() => {
    markNotesRead(documentId).catch(() => {});
  }, [documentId]);

  const { content } = note;

  return (
    <div className="rounded-2xl border border-white/7 overflow-hidden" style={{ background: '#0d0d18' }}>
      {/* Header */}
      <div className="px-6 py-4 border-b border-white/6">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-violet-600/20 flex items-center justify-center">
            <BookOpen size={14} className="text-violet-400" />
          </div>
          <div>
            <h2 className="text-sm font-semibold text-primary">{note.title}</h2>
            <p className="text-xs text-muted">
              {note.reading_time_minutes} min read · {note.word_count?.toLocaleString()} words
            </p>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 px-4 pt-3 border-b border-white/5 overflow-x-auto">
        {TABS.map(tab => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-t-lg text-xs font-medium whitespace-nowrap transition-all border-b-2 ${
                isActive
                  ? 'text-violet-300 border-violet-500 bg-violet-600/10'
                  : 'text-muted border-transparent hover:text-secondary'
              }`}
            >
              <Icon size={12} />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Content */}
      <div className="p-6 min-h-[400px]">
        {activeTab === 'summary' && (
          <div className="max-w-3xl space-y-6">
            <div className="p-5 rounded-xl bg-violet-600/8 border border-violet-500/15">
              <p className="text-sm text-secondary leading-relaxed">{content.summary}</p>
            </div>
          </div>
        )}

        {activeTab === 'keyPoints' && (
          <div className="max-w-2xl space-y-2">
            {content.keyPoints.length === 0 ? (
              <p className="text-muted text-sm">No key points extracted.</p>
            ) : (
              content.keyPoints.map((point, i) => (
                <div
                  key={i}
                  className="flex items-start gap-3 p-3 rounded-xl hover:bg-white/2 transition-colors"
                >
                  <div className="w-5 h-5 rounded-full bg-violet-600/20 flex items-center justify-center flex-shrink-0 mt-0.5">
                    <span className="text-[9px] font-bold text-violet-400">{i + 1}</span>
                  </div>
                  <p className="text-sm text-secondary">{point}</p>
                </div>
              ))
            )}
          </div>
        )}

        {activeTab === 'sections' && (
          <div className="max-w-3xl space-y-8">
            {content.sections.length === 0 ? (
              <p className="text-muted text-sm">No sections extracted.</p>
            ) : (
              content.sections.map((section, i) => (
                <div key={i}>
                  <h3 className="text-base font-semibold text-primary mb-3 pb-2 border-b border-white/6">
                    {section.heading}
                  </h3>
                  <p className="text-sm text-secondary leading-relaxed whitespace-pre-wrap">
                    {section.content}
                  </p>
                </div>
              ))
            )}
          </div>
        )}

        {activeTab === 'formulas' && (
          <div className="max-w-2xl space-y-3">
            {content.formulas.length === 0 ? (
              <p className="text-muted text-sm">No formulas found in this document.</p>
            ) : (
              content.formulas.map((f, i) => (
                <div
                  key={i}
                  className="p-4 rounded-xl glass-card border border-white/6 flex items-center gap-4"
                >
                  <code
                    className="text-lg font-mono text-violet-300 bg-violet-600/10 px-3 py-1.5 rounded-lg min-w-[140px] text-center italic"
                  >
                    {f.expression}
                  </code>
                  <p className="text-sm text-secondary">{f.description}</p>
                </div>
              ))
            )}
          </div>
        )}

        {activeTab === 'definitions' && (
          <div className="max-w-2xl space-y-3">
            {content.definitions.length === 0 ? (
              <p className="text-muted text-sm">No definitions extracted.</p>
            ) : (
              content.definitions.map((d, i) => (
                <div key={i} className="p-4 rounded-xl glass-card border border-white/6">
                  <p className="text-sm font-semibold text-primary mb-1">{d.term}</p>
                  <p className="text-sm text-secondary leading-relaxed">{d.definition}</p>
                </div>
              ))
            )}
          </div>
        )}

        {activeTab === 'diagrams' && (
          <div className="max-w-2xl space-y-3">
            {content.diagrams.length === 0 ? (
              <p className="text-muted text-sm">No diagram descriptions found.</p>
            ) : (
              content.diagrams.map((d, i) => (
                <div
                  key={i}
                  className="p-4 rounded-xl border border-dashed border-white/10 text-sm text-secondary"
                >
                  <div className="flex items-start gap-2">
                    <Image size={14} className="text-muted flex-shrink-0 mt-0.5" />
                    {d}
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
}
