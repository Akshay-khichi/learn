'use client';
// components/dashboard/StatsGrid.tsx

import { FileText, BookOpen, Layers, CheckSquare, Zap, TrendingUp } from 'lucide-react';
import type { DashboardStats } from '@/types';

interface StatsGridProps {
  stats: DashboardStats;
}

export function StatsGrid({ stats }: StatsGridProps) {
  const creditPct = Math.min(100, Math.round((stats.creditsUsed / stats.creditsLimit) * 100));

  const cards = [
    {
      label: 'Documents',
      value: stats.documentsCount,
      icon: FileText,
      color: '#7c3aed',
      bg: 'rgba(124,58,237,0.12)',
      border: 'rgba(124,58,237,0.2)',
      sub: 'PDFs processed',
    },
    {
      label: 'Notes',
      value: stats.notesCount,
      icon: BookOpen,
      color: '#06b6d4',
      bg: 'rgba(6,182,212,0.1)',
      border: 'rgba(6,182,212,0.2)',
      sub: 'Generated',
    },
    {
      label: 'Flashcards',
      value: stats.flashcardsCount,
      icon: Layers,
      color: '#10b981',
      bg: 'rgba(16,185,129,0.1)',
      border: 'rgba(16,185,129,0.2)',
      sub: 'Total cards',
    },
    {
      label: 'Quizzes',
      value: stats.quizzesCount,
      icon: CheckSquare,
      color: '#f59e0b',
      bg: 'rgba(245,158,11,0.1)',
      border: 'rgba(245,158,11,0.2)',
      sub: 'Practice sets',
    },
  ];

  return (
    <div className="space-y-4">
      {/* Main stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {cards.map(card => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="rounded-2xl p-5 border transition-all hover:scale-[1.01]"
              style={{
                background: card.bg,
                borderColor: card.border,
              }}
            >
              <div className="flex items-start justify-between">
                <div
                  className="w-9 h-9 rounded-xl flex items-center justify-center"
                  style={{ background: `${card.color}20` }}
                >
                  <Icon size={16} style={{ color: card.color }} />
                </div>
                <TrendingUp size={12} className="text-muted" />
              </div>
              <p
                className="text-3xl font-bold mt-3 mb-0.5"
                style={{ color: card.color }}
              >
                {card.value}
              </p>
              <p className="text-xs font-medium text-primary">{card.label}</p>
              <p className="text-[11px] text-muted">{card.sub}</p>
            </div>
          );
        })}
      </div>

      {/* Credit + mastery bar */}
      <div className="grid md:grid-cols-2 gap-4">
        {/* Credits */}
        <div className="glass-card rounded-2xl p-5">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <Zap size={14} className="text-violet-400" />
              <span className="text-sm font-medium text-primary">Credits</span>
            </div>
            <span className="text-xs text-muted">
              {stats.creditsUsed} / {stats.creditsLimit} used
            </span>
          </div>
          <div className="h-2 rounded-full bg-white/6 overflow-hidden">
            <div
              className="h-full rounded-full transition-all duration-700"
              style={{
                width: `${creditPct}%`,
                background: creditPct > 80
                  ? 'linear-gradient(90deg, #f59e0b, #ef4444)'
                  : 'linear-gradient(90deg, #7c3aed, #5d5fef)',
              }}
            />
          </div>
          {creditPct > 80 && (
            <p className="text-xs text-yellow-400 mt-2">
              Running low. <a href="#" className="underline">Upgrade</a> for more.
            </p>
          )}
        </div>

        {/* Average mastery */}
        <div className="glass-card rounded-2xl p-5">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <TrendingUp size={14} className="text-emerald-400" />
              <span className="text-sm font-medium text-primary">Avg. Mastery</span>
            </div>
            <span className="text-xs font-bold text-emerald-400">
              {stats.averageMastery}%
            </span>
          </div>
          <div className="h-2 rounded-full bg-white/6 overflow-hidden">
            <div
              className="h-full rounded-full transition-all duration-700"
              style={{
                width: `${stats.averageMastery}%`,
                background: 'linear-gradient(90deg, #10b981, #06b6d4)',
              }}
            />
          </div>
          <p className="text-xs text-muted mt-2">
            Across {stats.documentsCount} document{stats.documentsCount !== 1 ? 's' : ''}
          </p>
        </div>
      </div>
    </div>
  );
}
