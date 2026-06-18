// lib/db/supabase.ts
//
// SERVER-ONLY. This module instantiates a client using the Supabase
// service_role key, which bypasses Row Level Security entirely.
// It must never be imported from a Client Component ('use client').
//
// Guard below throws immediately if this module is ever evaluated in a
// browser context (e.g. accidentally bundled into client JS), rather than
// silently constructing a client with an undefined key.
if (typeof window !== 'undefined') {
  throw new Error(
    '[NEXORA] lib/db/supabase.ts was imported in a browser context. ' +
    'This module uses the Supabase service role key and must only be ' +
    'used in Server Components, Server Actions, or Route Handlers.'
  );
}

import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

if (!supabaseUrl || !supabaseServiceKey) {
  throw new Error(
    '[NEXORA] Missing Supabase configuration. ' +
    'Ensure NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are set.'
  );
}

// Admin client — full database access, bypasses RLS.
// Only import this from server actions, route handlers, or Server Components.
export const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false,
  },
});
