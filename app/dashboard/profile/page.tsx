import { auth } from '@clerk/nextjs/server';
import { redirect } from 'next/navigation';
import { getUserStats } from '@/app/actions/user';
import Link from 'next/link';
import { currentUser } from '@clerk/nextjs/server';
import { User, CreditCard, Bell, BookOpen, Layers, CheckSquare, MessageSquare, TrendingUp, Calendar } from 'lucide-react';

const NAV = [
  { href: '/dashboard/profile',  label: 'Profile',      icon: User,       active: true  },
  { href: '/dashboard/settings', label: 'Settings',     icon: Bell,       active: false },
  { href: '/dashboard/usage',    label: 'Usage & Plans', icon: CreditCard, active: false },
];

export default async function ProfilePage() {
  const { userId } = await auth();
  if (!userId) redirect('/sign-in');

  const [clerkUser, statsResult] = await Promise.all([
    currentUser(),
    getUserStats(),
  ]);

  const stats = statsResult.success ? statsResult.data : null;
  const name  = clerkUser?.firstName
    ? `${clerkUser.firstName} ${clerkUser.lastName ?? ''}`.trim()
    : clerkUser?.emailAddresses[0]?.emailAddress ?? 'User';

  const joinDate = stats?.joinedAt
    ? new Date(stats.joinedAt).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
    : '—';

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-primary tracking-tight">Profile</h1>
        <p className="text-secondary text-sm mt-1">Your learning identity.</p>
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

      {/* Avatar + identity */}
      <div className="glass-card rounded-2xl p-6 border border-white/7 flex items-center gap-5">
        {clerkUser?.imageUrl ? (
          <img src={clerkUser.imageUrl} alt={name} className="w-16 h-16 rounded-2xl object-cover" />
        ) : (
          <div className="w-16 h-16 rounded-2xl bg-violet-600/20 flex items-center justify-center text-2xl font-bold text-violet-300">
            {name.charAt(0).toUpperCase()}
          </div>
        )}
        <div>
          <h2 className="text-lg font-bold text-primary">{name}</h2>
          <p className="text-sm text-muted">{clerkUser?.emailAddresses[0]?.emailAddress}</p>
          <div className="flex items-center gap-2 mt-1.5">
            <span className="text-xs px-2 py-0.5 rounded-full bg-violet-600/20 text-violet-300 border border-violet-500/25 capitalize">
              {stats ? 'Free' : '…'}
            </span>
            <span className="text-xs text-muted flex items-center gap-1">
              <Calendar size={10} /> Joined {joinDate}
            </span>
          </div>
        </div>
      </div>

      {/* Learning stats */}
      {stats && (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {[
            { icon: BookOpen,      label: 'Documents',      val: stats.documentsCount },
            { icon: BookOpen,      label: 'Notes Read',     val: stats.notesCount },
            { icon: Layers,        label: 'Flashcard Decks',val: stats.flashcardsCount },
            { icon: CheckSquare,   label: 'Quizzes Taken',  val: stats.quizzesCount },
            { icon: MessageSquare, label: 'Tutor Messages', val: stats.tutorMessages },
            { icon: TrendingUp,    label: 'Avg. Mastery',   val: `${stats.averageMastery}%` },
          ].map(({ icon: Icon, label, val }) => (
            <div key={label} className="glass-card rounded-2xl p-4 border border-white/5">
              <Icon size={14} className="text-violet-400 mb-2" />
              <p className="text-xl font-bold text-primary">{val}</p>
              <p className="text-xs text-muted">{label}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
