'use client';

import { AlertTriangle, Minus, ArrowDown } from 'lucide-react';
import type { RevisionTopic } from '@/types';

const PRIORITY_CONFIG = {
  high:   { icon: AlertTriangle, color: 'text-red-400',    bg: 'bg-red-400/10',    border: 'border-red-400/20',    bar: '#ef4444', label: 'High' },
  medium: { icon: Minus,         color: 'text-yellow-400', bg: 'bg-yellow-400/10', border: 'border-yellow-400/20', bar: '#f59e0b', label: 'Medium' },
  low:    { icon: ArrowDown,     color: 'text-emerald-400',bg: 'bg-emerald-400/10',border: 'border-emerald-400/20',bar: '#10b981', label: 'Low' },
};

interface TopicPriorityListProps {
  topics: RevisionTopic[];
}

export function TopicPriorityList({ topics }: TopicPriorityListProps) {
  const sorted = [...topics].sort(
    (a, b) => ['high', 'medium', 'low'].indexOf(a.priority) - ['high', 'medium', 'low'].indexOf(b.priority),
  );

  return (
    <div className="space-y-2">
      {sorted.map((topic, i) => {
        const cfg = PRIORITY_CONFIG[topic.priority];
        const Icon = cfg.icon;

        return (
          <div
            key={i}
            className={`flex items-center gap-3 p-3.5 rounded-xl border ${cfg.bg} ${cfg.border} transition-all`}
          >
            <div className={`w-7 h-7 rounded-lg ${cfg.bg} border ${cfg.border} flex items-center justify-center flex-shrink-0`}>
              <Icon size={13} className={cfg.color} />
            </div>

            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-primary truncate">{topic.topic}</p>
              <p className="text-xs text-muted">{topic.estimatedTime}</p>
            </div>

            <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${cfg.bg} ${cfg.color} border ${cfg.border}`}>
              {cfg.label}
            </span>
          </div>
        );
      })}
    </div>
  );
}
