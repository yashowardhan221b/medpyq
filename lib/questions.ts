import questionsData from "@/data/questions.json";

// ─── Core types ────────────────────────────────────────────────────────────────

export type Verdict = "true_subject" | "recall_trap" | "genuinely_integrated";
export type Difficulty = "Easy" | "Medium" | "Hard";
export type OptionKey = "A" | "B" | "C" | "D" | "E";
export type ImageStatus = "not_required" | "replaced" | "pending" | "original";
export type ImageCategory =
  | "radiology"
  | "histopathology"
  | "clinical_photo"
  | "anatomy_diagram"
  | "other";

export interface Question {
  // Identity
  id: string;
  exam: string;
  year: number;
  session: string | null;
  question_number?: number;

  // Navigation hierarchy
  subject: string;
  topic: string;
  subtopic: string;

  // Question content
  question: string;
  options: Record<OptionKey, string>;
  correct: OptionKey;
  explanation: string;
  pearl: string;
  why_wrong: Partial<Record<OptionKey, string>>;

  // Dual-anchor system
  subjects_contribution: Record<string, number>;
  recall_anchor: string;
  reasoning_anchor: string;
  verdict: Verdict;
  verdict_explanation?: string;

  // Metadata
  reference: string;
  years_appeared: number[];
  difficulty: Difficulty;
  tags?: string[];
  answer_source?: string;
  flags?: string[];

  // Image handling
  has_image?: boolean;
  image_category?: ImageCategory;
  image_status?: ImageStatus;
  image_url?: string;
  image_credit?: string;
  image_alt?: string;
}

export interface SubtopicMeta {
  question_count: number;
  question_ids: string[];
  all_years: number[];
  frequency_score: number;
  verdict_breakdown: {
    true_subject: number;
    recall_trap: number;
    genuinely_integrated: number;
  };
}

export interface TopicMeta {
  subtopics: string[];
  question_count: number;
  recall_trap_count: number;
  all_years: number[];
}

export interface SubjectMeta {
  topics: string[];
  question_count: number;
  recall_trap_count: number;
}

// ─── Data source ───────────────────────────────────────────────────────────────

const questions = questionsData as unknown as Question[];

// ─── Navigation helpers ────────────────────────────────────────────────────────

export function getSubjects(): string[] {
  return Array.from(new Set(questions.map((q) => q.subject))).sort();
}

export function getTopics(subject: string): string[] {
  return Array.from(
    new Set(questions.filter((q) => q.subject === subject).map((q) => q.topic))
  ).sort();
}

export function getSubtopics(subject: string, topic: string): string[] {
  return Array.from(
    new Set(
      questions
        .filter((q) => q.subject === subject && q.topic === topic)
        .map((q) => q.subtopic)
    )
  ).sort();
}

export function getQuestions(
  subject: string,
  topic: string,
  subtopic: string
): Question[] {
  return questions
    .filter(
      (q) =>
        q.subject === subject && q.topic === topic && q.subtopic === subtopic
    )
    .sort((a, b) => b.year - a.year);
}

export function getQuestionById(id: string): Question | undefined {
  return questions.find((q) => q.id === id);
}

export function getAllQuestions(): Question[] {
  return questions;
}

// ─── Neighbour navigation (prev / next within subtopic) ────────────────────────

export function getSubtopicNeighbours(
  subject: string,
  topic: string,
  subtopic: string,
  currentId: string
): { prev: string | null; next: string | null } {
  const qs = getQuestions(subject, topic, subtopic);
  const idx = qs.findIndex((q) => q.id === currentId);
  return {
    prev: idx > 0 ? qs[idx - 1].id : null,
    next: idx < qs.length - 1 ? qs[idx + 1].id : null,
  };
}

// ─── Metadata aggregators ──────────────────────────────────────────────────────

export function getSubtopicMeta(
  subject: string,
  topic: string,
  subtopic: string
): SubtopicMeta {
  const qs = getQuestions(subject, topic, subtopic);
  const allYears = Array.from(
    new Set(qs.flatMap((q) => q.years_appeared))
  ).sort();
  return {
    question_count: qs.length,
    question_ids: qs.map((q) => q.id),
    all_years: allYears,
    frequency_score: allYears.length,
    verdict_breakdown: {
      true_subject: qs.filter((q) => q.verdict === "true_subject").length,
      recall_trap: qs.filter((q) => q.verdict === "recall_trap").length,
      genuinely_integrated: qs.filter(
        (q) => q.verdict === "genuinely_integrated"
      ).length,
    },
  };
}

export function getTopicMeta(subject: string, topic: string): TopicMeta {
  const subtopics = getSubtopics(subject, topic);
  const qs = questions.filter(
    (q) => q.subject === subject && q.topic === topic
  );
  return {
    subtopics,
    question_count: qs.length,
    recall_trap_count: qs.filter((q) => q.verdict === "recall_trap").length,
    all_years: Array.from(
      new Set(qs.flatMap((q) => q.years_appeared))
    ).sort(),
  };
}

export function getSubjectMeta(subject: string): SubjectMeta {
  const topics = getTopics(subject);
  const qs = questions.filter((q) => q.subject === subject);
  return {
    topics,
    question_count: qs.length,
    recall_trap_count: qs.filter((q) => q.verdict === "recall_trap").length,
  };
}

// ─── Search ────────────────────────────────────────────────────────────────────

export interface SearchFilters {
  subject?: string;
  exam?: string;
  year?: number;
  difficulty?: Difficulty;
  verdict?: Verdict;
}

export function searchQuestions(
  query: string,
  filters: SearchFilters = {}
): Question[] {
  const q = query.trim().toLowerCase();

  let results = questions;

  // Apply filters first (cheap)
  if (filters.subject) results = results.filter((r) => r.subject === filters.subject);
  if (filters.exam)    results = results.filter((r) => r.exam === filters.exam);
  if (filters.year)    results = results.filter((r) => r.year === filters.year);
  if (filters.difficulty) results = results.filter((r) => r.difficulty === filters.difficulty);
  if (filters.verdict) results = results.filter((r) => r.verdict === filters.verdict);

  // Text search (only when query non-empty)
  if (!q) return results;

  return results.filter(
    (r) =>
      r.question.toLowerCase().includes(q) ||
      r.pearl.toLowerCase().includes(q) ||
      r.subtopic.toLowerCase().includes(q) ||
      r.topic.toLowerCase().includes(q) ||
      r.subject.toLowerCase().includes(q) ||
      r.explanation.toLowerCase().includes(q) ||
      r.tags?.some((t) => t.toLowerCase().includes(q))
  );
}

// ─── Cross-subject helpers ─────────────────────────────────────────────────────

export function getQuestionsByContributingSubject(subject: string): Question[] {
  return questions.filter((q) =>
    Object.keys(q.subjects_contribution).includes(subject)
  );
}

// ─── Derived stats (used on progress page) ─────────────────────────────────────

export function getRecallTrapQuestions(): Question[] {
  return questions.filter((q) => q.verdict === "recall_trap");
}

export function getHighYieldQuestions(minAppearances = 3): Question[] {
  return questions.filter((q) => q.years_appeared.length >= minAppearances);
}
