import { NextRequest, NextResponse } from 'next/server';
import { Webhook } from 'svix';
import { supabaseAdmin } from '@/lib/db/supabase';
import { track } from '@/lib/analytics';

export async function POST(req: NextRequest) {
  const secret = process.env.CLERK_WEBHOOK_SECRET;
  if (!secret) return NextResponse.json({ error: 'Not configured' }, { status: 500 });

  const payload = await req.text();
  const headers = Object.fromEntries(req.headers);

  let event: { type: string; data: Record<string, unknown> };
  try {
    const wh = new Webhook(secret);
    event = wh.verify(payload, headers) as typeof event;
  } catch {
    return NextResponse.json({ error: 'Invalid signature' }, { status: 401 });
  }

  const d = event.data as {
    id?: string;
    email_addresses?: Array<{ email_address: string }>;
    first_name?: string | null;
    last_name?: string | null;
    image_url?: string | null;
  };

  const clerkId  = d.id ?? '';
  const email    = d.email_addresses?.[0]?.email_address ?? '';
  const fullName = [d.first_name, d.last_name].filter(Boolean).join(' ') || null;
  const avatar   = d.image_url ?? null;

  if (!clerkId || !email) return NextResponse.json({ error: 'Missing fields' }, { status: 400 });

  if (event.type === 'user.created') {
    await supabaseAdmin.from('users').upsert(
      { clerk_id: clerkId, email, full_name: fullName, avatar_url: avatar, plan: 'free', credits_used: 0, credits_limit: 10 },
      { onConflict: 'clerk_id' }
    );
    await track('user.signed_up', { userId: clerkId });
  } else if (event.type === 'user.updated') {
    await supabaseAdmin.from('users').update({ email, full_name: fullName, avatar_url: avatar }).eq('clerk_id', clerkId);
  } else if (event.type === 'user.deleted') {
    await supabaseAdmin.from('users').delete().eq('clerk_id', clerkId);
  }

  return NextResponse.json({ received: true });
}
