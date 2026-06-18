# Nexora Learn

> Transform any PDF into understanding. AI-powered notes, flashcards, quizzes, knowledge maps, and a personal tutor — generated automatically from your study materials.

Built with Next.js 15 (App Router), TypeScript, Tailwind CSS, Supabase, Clerk, and the Gemini API.

---

## Features

- **PDF Upload & Processing** — drag-and-drop PDF upload with automatic text extraction
- **AI-Generated Notes** — structured summaries, key concepts, formulas, and definitions
- **Flashcards** — AI-generated decks with SM-2 spaced repetition scheduling
- **Quizzes** — multiple-choice questions with instant feedback and explanations
- **AI Tutor** — streaming, context-aware chat grounded in your document
- **Knowledge Map** — interactive concept graph (React Flow)
- **Revision Mode** — exam-countdown revision plans generated on demand
- **Progress Tracking** — per-document mastery scoring across notes, flashcards, quizzes, and tutor usage

---

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 15 (App Router, Server Actions) |
| Language | TypeScript (strict mode) |
| Styling | Tailwind CSS |
| Auth | Clerk |
| Database | Supabase (Postgres + RLS) |
| Storage | Supabase Storage |
| AI | Google Gemini API |
| PDF Parsing | pdfjs-dist |
| Animations | GSAP, Framer Motion, Lenis |
| Graphs | React Flow |
| Notifications | Sonner |

---

## Prerequisites

- Node.js 18.18+ (Next.js 15 requirement)
- npm 9+
- A [Clerk](https://clerk.com) account
- A [Supabase](https://supabase.com) project
- A [Google AI Studio](https://aistudio.google.com/app/apikey) API key (Gemini)

---

## Local Setup

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment variables

```bash
cp .env.example .env.local
```

Fill in the following **required** values in `.env.local`:

| Variable | Where to get it |
|---|---|
| `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` | Clerk Dashboard → API Keys |
| `CLERK_SECRET_KEY` | Clerk Dashboard → API Keys |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase Dashboard → Project Settings → API |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase Dashboard → Project Settings → API |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase Dashboard → Project Settings → API |
| `GEMINI_API_KEY` | Google AI Studio → Get API Key |

`CLERK_WEBHOOK_SECRET` and `NEXT_PUBLIC_APP_URL` are required for production but can be left blank for local development (webhook sync falls back to a placeholder user record).

See `.env.example` for the full list including optional feature-flag variables.

### 3. Run database migrations

Open the Supabase Dashboard → SQL Editor and run, **in order**:

1. `supabase/migrations/001_initial_schema.sql`
2. `supabase/migrations/002_analytics_events.sql`

### 4. Create the storage bucket

In Supabase Dashboard → Storage, create a bucket:

- Name: `documents`
- Public: **off**
- File size limit: `10 MB`
- Allowed MIME types: `application/pdf`

### 5. Start the dev server

```bash
npm run dev
```

Visit [http://localhost:3000](http://localhost:3000).

---

## Available Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start the development server |
| `npm run build` | Create a production build |
| `npm run start` | Run the production build locally |
| `npm run lint` | Run ESLint |
| `npm run type-check` | Run the TypeScript compiler in check-only mode |

Run all checks before deploying:

```bash
npm run lint && npm run type-check && npm run build
```

---

## Project Structure

```
app/
  actions/          Server actions (documents, notes, flashcards, quiz, tutor, user, revision, knowledge)
  api/               Route handlers (Clerk webhook, tutor streaming, analytics)
  dashboard/         Authenticated app — documents, notes, flashcards, quizzes, tutor,
                     knowledge-map, revision, progress, settings, profile, usage
  sign-in/           Clerk sign-in (catch-all route)
  sign-up/           Clerk sign-up (catch-all route)
  page.tsx           Marketing landing page

components/
  dashboard/         Dashboard shell, document cards, search/filter, stats
  flashcards/        Study deck, flip card, progress tracker
  quizzes/           Quiz player, question, results
  tutor/             Chat UI, message bubbles, input
  knowledge-map/      React Flow graph
  revision/          Revision planner, topic priority list
  landing/           Marketing page sections
  shared/            Error boundaries, skeletons, empty states

lib/
  ai/gemini.ts       Gemini prompts, generation, streaming, retry logic
  pdf/extractor.ts   PDF text extraction and chunking
  db/supabase.ts     Supabase client (service role)
  security/          Rate limiting, input sanitization
  analytics.ts       Event tracking
  env.ts             Environment variable validation

supabase/migrations/ SQL migrations (run in numeric order)
types/index.ts        Shared TypeScript types
```

---

## Deployment (Vercel)

1. Push this repository to GitHub.
2. Import the repo at [vercel.com/new](https://vercel.com/new) — Next.js is auto-detected.
3. Add all environment variables from `.env.local` to the Vercel project (Production + Preview).
4. Set `NEXT_PUBLIC_APP_URL` to your deployed URL.
5. Deploy.
6. After the first deploy, register the Clerk webhook (see below) and add `CLERK_WEBHOOK_SECRET`, then redeploy.

> **Note:** Document processing (`uploadDocument` server action) runs multiple Gemini calls and can take 30–90 seconds. Vercel's Hobby plan limits server actions to 10 seconds. **Vercel Pro is recommended** for the upload pipeline to function reliably.

### Clerk Webhook Setup

1. Clerk Dashboard → **Webhooks** → **Add Endpoint**
2. Endpoint URL: `https://<your-domain>/api/webhooks/clerk`
3. Subscribe to events: `user.created`, `user.updated`, `user.deleted`
4. Copy the **Signing Secret** into `CLERK_WEBHOOK_SECRET` and redeploy

---

## Database Schema

The schema covers 12 tables: `users`, `documents`, `notes`, `flashcard_decks`, `flashcards`, `quizzes`, `quiz_questions`, `quiz_attempts`, `chat_sessions`, `chat_messages`, `progress`, and `analytics_events`.

All tables have Row Level Security enabled with `deny_direct_access` policies — all reads/writes go through server actions using the Supabase service role key, which bypasses RLS by design.

Three Postgres functions support automatic mastery calculation and credit tracking:
- `fn_recalculate_mastery(user_id, document_id)`
- `increment_tutor_messages(user_id, document_id)`
- `increment_user_credits(user_id)`

---

## License

Proprietary — all rights reserved.
