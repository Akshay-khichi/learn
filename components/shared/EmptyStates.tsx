'use client';

import Link from 'next/link';
import { FileText, BookOpen, Layers, CheckSquare, MessageSquare, Network, BarChart2, Upload } from 'lucide-react';

interface EmptyStateProps {
  title: string;
  description: string;
  action?: { label: string; href?: string; onClick?: () => void };
  icon?: React.ElementType;
}

export function EmptyState({ title, description, action, icon: Icon = FileText }: EmptyStateProps) {
  return (
    <div className="glass-card rounded-2xl p-16 text-center border border-white/5 flex flex-col items-center">
      <div className="w-14 h-14 rounded-2xl bg-white/4 flex items-center justify-center mb-5">
        <Icon size={24} className="text-muted" />
      </div>
      <h3 className="font-semibold text-primary mb-2">{title}</h3>
      <p className="text-sm text-muted max-w-xs leading-relaxed mb-6">{description}</p>
      {action && (
        action.href ? (
          <Link href={action.href} className="btn-primary">{action.label}</Link>
        ) : (
          <button onClick={action.onClick} className="btn-primary">{action.label}</button>
        )
      )}
    </div>
  );
}

export function NoDocumentsState() {
  return (
    <EmptyState
      icon={Upload}
      title="No documents yet"
      description="Upload a PDF to get started. Our AI will generate notes, flashcards, and quizzes automatically."
      action={{ label: 'Upload PDF', href: '/dashboard/documents' }}
    />
  );
}

export function NoNotesState({ docId }: { docId?: string }) {
  return (
    <EmptyState
      icon={BookOpen}
      title="Notes not ready"
      description={docId ? "Notes are being generated. Refresh in a moment." : "Select a document to view its AI-generated notes."}
    />
  );
}

export function NoFlashcardsState() {
  return (
    <EmptyState
      icon={Layers}
      title="No flashcards yet"
      description="Flashcards are generated automatically when you upload a document."
      action={{ label: 'Upload Document', href: '/dashboard/documents' }}
    />
  );
}

export function NoQuizState() {
  return (
    <EmptyState
      icon={CheckSquare}
      title="No quiz available"
      description="A quiz is generated automatically from your document. Upload a PDF to get started."
      action={{ label: 'Upload Document', href: '/dashboard/documents' }}
    />
  );
}

export function NoTutorState() {
  return (
    <EmptyState
      icon={MessageSquare}
      title="No document selected"
      description="Select a processed document to start an AI tutoring session."
    />
  );
}

export function NoKnowledgeMapState() {
  return (
    <EmptyState
      icon={Network}
      title="Knowledge map unavailable"
      description="Upload and process a document to generate its interactive knowledge map."
      action={{ label: 'Upload Document', href: '/dashboard/documents' }}
    />
  );
}

export function NoProgressState() {
  return (
    <EmptyState
      icon={BarChart2}
      title="No progress yet"
      description="Start studying documents to track your learning progress here."
      action={{ label: 'Start Studying', href: '/dashboard/documents' }}
    />
  );
}

export function ProcessingState({ message = 'AI is processing your document...' }: { message?: string }) {
  return (
    <div className="glass-card rounded-2xl p-12 text-center border border-yellow-400/15 bg-yellow-400/4">
      <div className="flex justify-center gap-1.5 mb-4">
        {[0,1,2].map(i => (
          <div key={i} className="w-2 h-2 rounded-full bg-yellow-400 animate-bounce" style={{ animationDelay: `${i*0.2}s` }} />
        ))}
      </div>
      <p className="text-sm text-yellow-300 font-medium">{message}</p>
      <p className="text-xs text-muted mt-1">This usually takes 30–90 seconds.</p>
    </div>
  );
}

export function CreditLimitState() {
  return (
    <div className="glass-card rounded-2xl p-12 text-center border border-orange-400/20 bg-orange-400/5">
      <div className="w-12 h-12 rounded-2xl bg-orange-400/10 flex items-center justify-center mx-auto mb-4">
        <span className="text-2xl">⚡</span>
      </div>
      <h3 className="font-semibold text-primary mb-2">Credit Limit Reached</h3>
      <p className="text-sm text-muted max-w-xs mx-auto mb-6">
        You've used all your processing credits. Upgrade your plan to continue.
      </p>
      <Link href="/dashboard/usage" className="btn-primary">View Plans</Link>
    </div>
  );
}
