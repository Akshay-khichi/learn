'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { UserButton } from '@clerk/nextjs';
import {
  LayoutDashboard, FileText, BookOpen, Layers,
  CheckSquare, MessageSquare, BarChart2, Network,
  Calendar, Settings, Plus,
} from 'lucide-react';

const NAV = [
  { href: '/dashboard',               label: 'Overview',      icon: LayoutDashboard, exact: true },
  { href: '/dashboard/documents',     label: 'Documents',     icon: FileText         },
  { href: '/dashboard/notes',         label: 'Notes',         icon: BookOpen         },
  { href: '/dashboard/flashcards',    label: 'Flashcards',    icon: Layers           },
  { href: '/dashboard/quizzes',       label: 'Quizzes',       icon: CheckSquare      },
  { href: '/dashboard/tutor',         label: 'AI Tutor',      icon: MessageSquare    },
  { href: '/dashboard/knowledge-map', label: 'Knowledge Map', icon: Network          },
  { href: '/dashboard/revision',      label: 'Revision',      icon: Calendar         },
  { href: '/dashboard/progress',      label: 'Progress',      icon: BarChart2        },
];

export function DashboardSidebar() {
  const pathname = usePathname();

  const isActive = (href: string, exact = false) =>
    exact ? pathname === href : pathname === href || pathname.startsWith(href + '/') || pathname.startsWith(href + '?');

  return (
    <aside className="w-[220px] flex-shrink-0 border-r border-white/5 flex flex-col" style={{ background: '#0a0a14' }}>
      {/* Logo */}
      <div className="h-[60px] flex items-center px-5 border-b border-white/5">
        <Link href="/" className="flex items-center gap-2">
          <div className="w-6 h-6 rounded-md bg-violet-600 flex items-center justify-center">
            <svg width="12" height="12" viewBox="0 0 16 16" fill="none">
              <path d="M3 8L6.5 11.5L13 4.5" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
          <span className="font-semibold text-sm tracking-tight">
            nexora<span className="text-violet-400">learn</span>
          </span>
        </Link>
      </div>

      {/* Upload */}
      <div className="px-4 py-4">
        <Link
          href="/dashboard/documents"
          className="flex items-center gap-2 w-full px-3 py-2.5 rounded-lg bg-violet-600 hover:bg-violet-700 transition-colors text-white text-sm font-medium"
        >
          <Plus size={15} /> Upload PDF
        </Link>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 space-y-0.5 overflow-y-auto">
        {NAV.map(item => {
          const Icon = item.icon;
          const active = isActive(item.href, item.exact);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-all ${
                active
                  ? 'bg-violet-600/15 text-violet-300 font-medium'
                  : 'text-muted hover:text-secondary hover:bg-white/4'
              }`}
            >
              <Icon size={16} className={active ? 'text-violet-400' : 'text-current'} />
              {item.label}
            </Link>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="p-4 border-t border-white/5 space-y-2">
        <Link
          href="/dashboard/settings"
          className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-muted hover:text-secondary hover:bg-white/4 transition-all"
        >
          <Settings size={16} /> Settings
        </Link>
        <div className="flex items-center gap-3 px-3 py-2">
          <UserButton afterSignOutUrl="/" />
          <span className="text-sm text-muted">Account</span>
        </div>
      </div>
    </aside>
  );
}
