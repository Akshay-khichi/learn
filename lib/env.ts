// lib/env.ts
// Validated environment variables — throws at startup if required vars missing

const required = {
  NEXT_PUBLIC_SUPABASE_URL:       process.env.NEXT_PUBLIC_SUPABASE_URL,
  NEXT_PUBLIC_SUPABASE_ANON_KEY:  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
  SUPABASE_SERVICE_ROLE_KEY:      process.env.SUPABASE_SERVICE_ROLE_KEY,
  NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY: process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY,
  CLERK_SECRET_KEY:               process.env.CLERK_SECRET_KEY,
  GEMINI_API_KEY:                 process.env.GEMINI_API_KEY,
} as const;

function validateEnv() {
  const missing: string[] = [];
  for (const [key, val] of Object.entries(required)) {
    if (!val || val.trim() === '') missing.push(key);
  }
  if (missing.length > 0) {
    throw new Error(
      `[NEXORA] Missing required environment variables:\n${missing.map(k => `  - ${k}`).join('\n')}\n\nCopy .env.example to .env.local and fill in the values.`
    );
  }
}

// Only validate on server side
if (typeof window === 'undefined') {
  validateEnv();
}

export const env = {
  supabaseUrl:          process.env.NEXT_PUBLIC_SUPABASE_URL!,
  supabaseAnonKey:      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
  supabaseServiceKey:   process.env.SUPABASE_SERVICE_ROLE_KEY!,
  clerkPublishableKey:  process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY!,
  clerkSecretKey:       process.env.CLERK_SECRET_KEY!,
  geminiApiKey:         process.env.GEMINI_API_KEY!,
  appUrl:               process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000',
  nodeEnv:              (process.env.NODE_ENV ?? 'development') as 'development' | 'production' | 'test',
  isProduction:         process.env.NODE_ENV === 'production',
} as const;

// Feature flags
export const features = {
  analyticsEnabled:     process.env.NEXT_PUBLIC_ANALYTICS_ENABLED === 'true',
  maintenanceMode:      process.env.MAINTENANCE_MODE === 'true',
  maxFileSize:          parseInt(process.env.MAX_FILE_SIZE_MB ?? '10', 10) * 1024 * 1024,
  maxDocumentsPerUser:  parseInt(process.env.MAX_DOCS_PER_USER ?? '50', 10),
  geminiRpmLimit:       parseInt(process.env.GEMINI_RPM_LIMIT ?? '10', 10),
} as const;
