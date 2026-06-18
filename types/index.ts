// ============================================================
// NEXORA LEARN — Complete TypeScript Interfaces
// ============================================================

// ─────────────────────────────────────────
// Primitives
// ─────────────────────────────────────────
export type UUID = string;
export type ISOTimestamp = string;
export type Plan = 'free' | 'pro' | 'team';
export type DocumentStatus = 'uploading' | 'processing' | 'ready' | 'error';
export type Difficulty = 'easy' | 'medium' | 'hard';
export type FlashcardStatus = 'new' | 'learning' | 'review' | 'mastered';
export type ChatRole = 'user' | 'assistant';
export type QuizDifficulty = Difficulty | 'mixed';

// ─────────────────────────────────────────
// Database Row Interfaces (match SQL exactly)
// ─────────────────────────────────────────

export interface User {
  id: UUID;
  clerk_id: string;
  email: string;
  full_name: string | null;
  avatar_url: string | null;
  plan: Plan;
  credits_used: number;
  credits_limit: number;
  created_at: ISOTimestamp;
  updated_at: ISOTimestamp;
}

// Subset of User safe to pass to Client Components — excludes internal
// database UUID and Clerk ID, which Client Components never need and
// shouldn't have serialized into the RSC payload.
export interface PublicUser {
  email: string;
  full_name: string | null;
  plan: Plan;
}

export interface Document {
  id: UUID;
  user_id: UUID;
  title: string;
  file_name: string;
  file_size: number;
  file_url: string;
  storage_path: string;
  page_count: number | null;
  word_count: number | null;
  subject: string | null;
  status: DocumentStatus;
  error_message: string | null;
  extracted_text: string | null;
  summary: string | null;
  created_at: ISOTimestamp;
  updated_at: ISOTimestamp;
}

export interface NotesSection {
  heading: string;
  content: string;
}

export interface NotesFormula {
  expression: string;
  description: string;
}

export interface NotesDefinition {
  term: string;
  definition: string;
}

export interface NotesContent {
  summary: string;
  keyPoints: string[];
  sections: NotesSection[];
  formulas: NotesFormula[];
  definitions: NotesDefinition[];
  diagrams: string[];
}

export interface Note {
  id: UUID;
  document_id: UUID;
  user_id: UUID;
  title: string;
  content: NotesContent;
  word_count: number | null;
  reading_time_minutes: number | null;
  created_at: ISOTimestamp;
  updated_at: ISOTimestamp;
}

export interface FlashcardDeck {
  id: UUID;
  document_id: UUID;
  user_id: UUID;
  title: string;
  card_count: number;
  mastered_count: number;
  created_at: ISOTimestamp;
  updated_at: ISOTimestamp;
}

export interface Flashcard {
  id: UUID;
  deck_id: UUID;
  user_id: UUID;
  front: string;
  back: string;
  hint: string | null;
  difficulty: Difficulty;
  interval_days: number;
  ease_factor: number;
  repetitions: number;
  next_review_at: ISOTimestamp;
  last_reviewed_at: ISOTimestamp | null;
  status: FlashcardStatus;
  created_at: ISOTimestamp;
}

export interface QuizOption {
  id: string;  // 'A' | 'B' | 'C' | 'D'
  text: string;
}

export interface Quiz {
  id: UUID;
  document_id: UUID;
  user_id: UUID;
  title: string;
  question_count: number;
  time_limit_minutes: number | null;
  difficulty: QuizDifficulty;
  created_at: ISOTimestamp;
}

export interface QuizQuestion {
  id: UUID;
  quiz_id: UUID;
  question: string;
  options: QuizOption[];
  correct_option_id: string;
  explanation: string | null;
  topic: string | null;
  difficulty: Difficulty;
  created_at: ISOTimestamp;
}

export interface QuizAttempt {
  id: UUID;
  quiz_id: UUID;
  user_id: UUID;
  answers: Record<UUID, string>; // { questionId: selectedOptionId }
  score: number;
  total_questions: number;
  percentage: number; // computed column
  time_taken_seconds: number | null;
  completed_at: ISOTimestamp;
}

export interface ChatSession {
  id: UUID;
  document_id: UUID;
  user_id: UUID;
  title: string;
  message_count: number;
  created_at: ISOTimestamp;
  updated_at: ISOTimestamp;
}

export interface ChatMessage {
  id: UUID;
  session_id: UUID;
  user_id: UUID;
  role: ChatRole;
  content: string;
  metadata: Record<string, unknown>;
  created_at: ISOTimestamp;
}

export interface Progress {
  id: UUID;
  user_id: UUID;
  document_id: UUID;
  notes_read: boolean;
  flashcards_completed: number;
  flashcards_total: number;
  quiz_best_score: number | null;
  quiz_attempts: number;
  tutor_messages: number;
  mastery_percentage: number;
  last_activity_at: ISOTimestamp;
}

// ─────────────────────────────────────────
// Joined / View Types
// ─────────────────────────────────────────

export interface DocumentWithProgress extends Document {
  progress: Progress | null;
}

export interface FlashcardDeckWithCards extends FlashcardDeck {
  flashcards: Flashcard[];
}

export interface QuizWithQuestions extends Quiz {
  questions: QuizQuestion[];
}

export interface ChatSessionWithMessages extends ChatSession {
  messages: ChatMessage[];
  document: Pick<Document, 'id' | 'title' | 'subject'>;
}

// ─────────────────────────────────────────
// AI Generation — Input / Output Schemas
// ─────────────────────────────────────────

export interface GenerateNotesResult {
  summary: string;
  keyPoints: string[];
  sections: NotesSection[];
  formulas: NotesFormula[];
  definitions: NotesDefinition[];
  diagrams: string[];
}

export interface GenerateFlashcardItem {
  front: string;
  back: string;
  hint: string;
  difficulty: Difficulty;
}

export interface GenerateFlashcardsResult {
  cards: GenerateFlashcardItem[];
}

export interface GenerateMCQItem {
  question: string;
  options: QuizOption[];
  correct_option_id: string;
  explanation: string;
  topic: string;
  difficulty: Difficulty;
}

export interface GenerateMCQsResult {
  questions: GenerateMCQItem[];
}

// ─────────────────────────────────────────
// Revision Plan
// ─────────────────────────────────────────

export interface RevisionTopic {
  topic: string;
  priority: 'high' | 'medium' | 'low';
  estimatedTime: string;
}

export interface RevisionStep {
  step: number;
  activity: string;
  duration: string;
  resource: 'Notes' | 'Flashcards' | 'Quiz' | 'AI Tutor';
}

export interface RevisionPlan {
  daysUntilExam: number;
  importantTopics: RevisionTopic[];
  revisionPath: RevisionStep[];
  expectedQuestions: string[];
  quickTips: string[];
}

// ─────────────────────────────────────────
// Server Action Results
// ─────────────────────────────────────────

export type ActionResult<T> =
  | { success: true; data: T }
  | { success: false; error: string; code?: string };

// ─────────────────────────────────────────
// Dashboard
// ─────────────────────────────────────────

export interface DashboardStats {
  documentsCount: number;
  notesCount: number;
  flashcardsCount: number;
  quizzesCount: number;
  averageMastery: number;
  creditsUsed: number;
  creditsLimit: number;
}

// ─────────────────────────────────────────
// PDF Processing
// ─────────────────────────────────────────

export interface ExtractedPDF {
  text: string;
  pageCount: number;
  wordCount: number;
}

export interface PDFChunk {
  index: number;
  text: string;
  startPage: number;
  endPage: number;
}

// ─────────────────────────────────────────
// Spaced Repetition (SM-2 algorithm)
// ─────────────────────────────────────────

export type ReviewGrade = 0 | 1 | 2 | 3 | 4 | 5;
// 0-1: complete failure, 2-3: incorrect with hint, 4: correct with effort, 5: perfect

export interface SM2Result {
  interval_days: number;
  ease_factor: number;
  repetitions: number;
  next_review_at: Date;
  status: FlashcardStatus;
}
