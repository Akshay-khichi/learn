'use client';

import { useState, useTransition } from 'react';
import { toast } from 'sonner';
import { updateProfile } from '@/app/actions/user';
import { Loader2, Save } from 'lucide-react';
import type { PublicUser } from '@/types';

interface SettingsFormProps {
  user: PublicUser;
}

export function SettingsForm({ user }: SettingsFormProps) {
  const [fullName, setFullName] = useState(user.full_name ?? '');
  const [isPending, startTransition] = useTransition();

  const handleSave = () => {
    startTransition(async () => {
      const result = await updateProfile(fullName);
      if (result.success) toast.success('Profile updated');
      else toast.error(result.error);
    });
  };

  return (
    <div className="glass-card rounded-2xl p-6 border border-white/7 space-y-5">
      <h3 className="font-semibold text-primary text-sm">Profile Information</h3>

      <div className="space-y-1.5">
        <label className="text-xs font-medium text-muted uppercase tracking-wide">Full Name</label>
        <input
          type="text"
          value={fullName}
          onChange={e => setFullName(e.target.value)}
          maxLength={100}
          className="w-full px-3 py-2.5 rounded-xl text-sm glass-card border border-white/8 text-primary bg-transparent outline-none focus:border-violet-500/40 transition-colors"
          placeholder="Your name"
        />
      </div>

      <div className="space-y-1.5">
        <label className="text-xs font-medium text-muted uppercase tracking-wide">Email</label>
        <input
          type="email"
          value={user.email}
          disabled
          className="w-full px-3 py-2.5 rounded-xl text-sm glass-card border border-white/5 text-muted bg-transparent cursor-not-allowed"
        />
        <p className="text-[11px] text-muted">Email is managed through your authentication provider.</p>
      </div>

      <div className="space-y-1.5">
        <label className="text-xs font-medium text-muted uppercase tracking-wide">Plan</label>
        <div className="flex items-center gap-2">
          <span className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-violet-600/20 text-violet-300 border border-violet-500/25 capitalize">
            {user.plan}
          </span>
          {user.plan === 'free' && (
            <a href="/dashboard/usage" className="text-xs text-violet-400 hover:text-violet-300 transition-colors">
              Upgrade →
            </a>
          )}
        </div>
      </div>

      <div className="pt-2">
        <button
          onClick={handleSave}
          disabled={isPending || !fullName.trim() || fullName === user.full_name}
          className="btn-primary flex items-center gap-2 disabled:opacity-50"
        >
          {isPending ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />}
          {isPending ? 'Saving...' : 'Save Changes'}
        </button>
      </div>
    </div>
  );
}
