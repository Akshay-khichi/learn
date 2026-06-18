import { auth } from '@clerk/nextjs/server';
import { redirect } from 'next/navigation';
import { getCurrentUser } from '@/app/actions/user';
import { SettingsForm } from '@/components/dashboard/SettingsForm';
import { UserButton } from '@clerk/nextjs';
import Link from 'next/link';
import { User, CreditCard, Bell, Shield } from 'lucide-react';

const SECTIONS = [
  { href: '/dashboard/profile', label: 'Profile',      icon: User,       active: false },
  { href: '/dashboard/settings', label: 'Settings',    icon: Bell,       active: true  },
  { href: '/dashboard/usage',   label: 'Usage & Plans', icon: CreditCard, active: false },
];

export default async function SettingsPage() {
  const { userId } = await auth();
  if (!userId) redirect('/sign-in');

  const userResult = await getCurrentUser();
  const user = userResult.success ? userResult.data : null;

  // Only pass a minimal, client-safe projection to the client component —
  // never serialize internal DB UUIDs or the Clerk ID into the RSC payload.
  const publicUser = user
    ? { email: user.email, full_name: user.full_name, plan: user.plan }
    : null;

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-primary tracking-tight">Settings</h1>
        <p className="text-secondary text-sm mt-1">Manage your account preferences.</p>
      </div>

      {/* Tab nav */}
      <div className="flex gap-1 border-b border-white/6">
        {SECTIONS.map(s => {
          const Icon = s.icon;
          return (
            <Link
              key={s.href}
              href={s.href}
              className={`flex items-center gap-1.5 px-4 py-2.5 text-sm font-medium transition-all border-b-2 ${
                s.active ? 'text-violet-300 border-violet-500' : 'text-muted border-transparent hover:text-secondary'
              }`}
            >
              <Icon size={13} />{s.label}
            </Link>
          );
        })}
      </div>

      {publicUser && <SettingsForm user={publicUser} />}

      {/* Danger zone */}
      <div className="glass-card rounded-2xl p-6 border border-red-400/15">
        <div className="flex items-start gap-3">
          <Shield size={16} className="text-red-400 flex-shrink-0 mt-0.5" />
          <div className="flex-1">
            <h3 className="font-semibold text-primary text-sm mb-1">Danger Zone</h3>
            <p className="text-xs text-muted mb-4">
              Deleting your account is permanent and removes all documents, notes, and learning data.
            </p>
            <UserButton
              appearance={{
                elements: {
                  userButtonTrigger: 'hidden',
                },
              }}
            />
            <a
              href="mailto:support@nexoralearn.com?subject=Account Deletion Request"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-medium text-red-400 bg-red-400/10 border border-red-400/20 hover:bg-red-400/15 transition-all"
            >
              Request Account Deletion
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
