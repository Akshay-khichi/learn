import { auth } from '@clerk/nextjs/server';
import { redirect } from 'next/navigation';
import { getUserStats } from '@/app/actions/user';
import Link from 'next/link';
import { Zap, User, CreditCard, Bell, Check } from 'lucide-react';

const NAV = [
  { href: '/dashboard/profile',  label: 'Profile',       icon: User,       active: false },
  { href: '/dashboard/settings', label: 'Settings',      icon: Bell,       active: false },
  { href: '/dashboard/usage',    label: 'Usage & Plans', icon: CreditCard, active: true  },
];

const PLANS = [
  {
    name: 'Free',
    price: '$0',
    period: '',
    credits: 10,
    features: ['10 document processings', 'Notes + Flashcards + Quiz', 'AI Tutor sessions', 'Knowledge Map'],
    current: true,
    cta: 'Current Plan',
  },
  {
    name: 'Pro',
    price: '$12',
    period: '/month',
    credits: 100,
    features: ['100 document processings', 'Everything in Free', 'Priority AI processing', 'Export to PDF', 'Advanced analytics'],
    current: false,
    cta: 'Upgrade to Pro',
    highlight: true,
  },
  {
    name: 'Team',
    price: '$29',
    period: '/month',
    credits: 500,
    features: ['500 processings/month', 'Everything in Pro', 'Team sharing', 'Admin dashboard', 'Priority support'],
    current: false,
    cta: 'Upgrade to Team',
  },
];

export default async function UsagePage() {
  const { userId } = await auth();
  if (!userId) redirect('/sign-in');

  const statsResult = await getUserStats();
  const stats = statsResult.success ? statsResult.data : null;

  const usedPct = stats ? Math.min(100, Math.round((stats.creditsUsed / stats.creditsLimit) * 100)) : 0;

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-primary tracking-tight">Usage & Plans</h1>
        <p className="text-secondary text-sm mt-1">Track your usage and manage your subscription.</p>
      </div>

      {/* Tab nav */}
      <div className="flex gap-1 border-b border-white/6">
        {NAV.map(s => {
          const Icon = s.icon;
          return (
            <Link key={s.href} href={s.href}
              className={`flex items-center gap-1.5 px-4 py-2.5 text-sm font-medium transition-all border-b-2 ${
                s.active ? 'text-violet-300 border-violet-500' : 'text-muted border-transparent hover:text-secondary'
              }`}
            >
              <Icon size={13} />{s.label}
            </Link>
          );
        })}
      </div>

      {/* Credit usage */}
      {stats && (
        <div className="glass-card rounded-2xl p-6 border border-white/7 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Zap size={16} className="text-violet-400" />
              <h3 className="font-semibold text-primary text-sm">Processing Credits</h3>
            </div>
            <span className="text-sm font-bold text-primary">{stats.creditsUsed} / {stats.creditsLimit}</span>
          </div>

          <div className="h-3 rounded-full bg-white/6 overflow-hidden">
            <div
              className="h-full rounded-full transition-all duration-700"
              style={{
                width: `${usedPct}%`,
                background: usedPct > 80
                  ? 'linear-gradient(90deg, #f59e0b, #ef4444)'
                  : 'linear-gradient(90deg, #7c3aed, #5d5fef)',
              }}
            />
          </div>

          <div className="grid grid-cols-3 gap-4 text-center">
            {[
              { label: 'Used',      val: stats.creditsUsed,                      color: 'text-primary' },
              { label: 'Remaining', val: stats.creditsLimit - stats.creditsUsed, color: usedPct > 80 ? 'text-yellow-400' : 'text-emerald-400' },
              { label: 'Total',     val: stats.creditsLimit,                     color: 'text-primary' },
            ].map(({ label, val, color }) => (
              <div key={label}>
                <p className={`text-xl font-bold ${color}`}>{val}</p>
                <p className="text-xs text-muted">{label}</p>
              </div>
            ))}
          </div>

          {usedPct >= 100 && (
            <p className="text-xs text-center text-yellow-400 py-2 px-4 rounded-xl bg-yellow-400/8 border border-yellow-400/15">
              You've used all credits. Upgrade to continue processing documents.
            </p>
          )}
        </div>
      )}

      {/* Plan cards */}
      <div className="grid md:grid-cols-3 gap-4">
        {PLANS.map(plan => (
          <div
            key={plan.name}
            className={`rounded-2xl p-5 border flex flex-col ${
              plan.highlight
                ? 'border-violet-500/40 bg-violet-600/8'
                : 'glass-card border-white/7'
            }`}
          >
            {plan.highlight && (
              <div className="text-center mb-3">
                <span className="text-xs px-2.5 py-1 rounded-full bg-violet-600 text-white font-medium">
                  Most Popular
                </span>
              </div>
            )}
            <h3 className="font-bold text-primary text-base">{plan.name}</h3>
            <div className="flex items-baseline gap-1 mt-2 mb-4">
              <span className="text-3xl font-black text-primary">{plan.price}</span>
              <span className="text-sm text-muted">{plan.period}</span>
            </div>
            <p className="text-xs text-muted mb-4">{plan.credits} processings</p>
            <ul className="space-y-2 mb-6 flex-1">
              {plan.features.map((f, i) => (
                <li key={i} className="flex items-start gap-2 text-xs text-secondary">
                  <Check size={12} className="text-emerald-400 flex-shrink-0 mt-0.5" />
                  {f}
                </li>
              ))}
            </ul>
            <button
              className={`w-full py-2.5 rounded-xl text-sm font-medium transition-all ${
                plan.current
                  ? 'glass-card border border-white/8 text-muted cursor-default'
                  : plan.highlight
                  ? 'bg-violet-600 hover:bg-violet-700 text-white'
                  : 'glass-card border border-white/8 text-secondary hover:border-white/15 hover:text-primary'
              }`}
              disabled={plan.current}
            >
              {plan.cta}
            </button>
          </div>
        ))}
      </div>

      <p className="text-xs text-center text-muted">
        Need a custom enterprise plan?{' '}
        <a href="mailto:sales@nexoralearn.com" className="text-violet-400 hover:text-violet-300 transition-colors">
          Contact us
        </a>
      </p>
    </div>
  );
}
