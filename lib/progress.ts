// All functions here read/write localStorage.
// Call only from client components ("use client") or useEffect — never from server components.

// ─── Types ─────────────────────────────────────────────────────────────────────

export interface AttemptRecord {
  selected: string;
  correct: boolean;
  attempted_at: string;
}

export interface StoredAttempts {
  [question_id: string]: AttemptRecord;
}

export interface StoredStreak {
  last_active: string; // "YYYY-MM-DD"
  streak: number;
}

export interface ProgressStats {
  total: number;
  attempted: number;
  correct: number;
  percent: number;       // attempted / total * 100
  accuracy: number;      // correct / attempted * 100 (0 if none attempted)
}

export interface SubjectProgressStats extends ProgressStats {
  subject: string;
  recall_trap_attempted: number;
  recall_trap_correct: number;
  recall_trap_accuracy: number;
}

// ─── Storage keys ──────────────────────────────────────────────────────────────

const ATTEMPTS_KEY = "medpyq_attempts";
const STREAK_KEY = "medpyq_streak";

// ─── Attempt read / write ──────────────────────────────────────────────────────

export function saveAttempt(
  id: string,
  selected: string,
  correct: boolean
): void {
  const all = getAllAttempts();
  all[id] = { selected, correct, attempted_at: new Date().toISOString() };
  localStorage.setItem(ATTEMPTS_KEY, JSON.stringify(all));
}

export function getAttempt(id: string): AttemptRecord | null {
  return getAllAttempts()[id] ?? null;
}

export function getAllAttempts(): StoredAttempts {
  try {
    return JSON.parse(localStorage.getItem(ATTEMPTS_KEY) ?? "{}");
  } catch {
    return {};
  }
}

export function clearAllAttempts(): void {
  localStorage.removeItem(ATTEMPTS_KEY);
}

// ─── Progress aggregators ──────────────────────────────────────────────────────

export function getSubtopicProgress(question_ids: string[]): ProgressStats {
  const all = getAllAttempts();
  const attempted = question_ids.filter((id) => all[id]);
  const correct = question_ids.filter((id) => all[id]?.correct);
  return {
    total: question_ids.length,
    attempted: attempted.length,
    correct: correct.length,
    percent: question_ids.length
      ? Math.round((attempted.length / question_ids.length) * 100)
      : 0,
    accuracy: attempted.length
      ? Math.round((correct.length / attempted.length) * 100)
      : 0,
  };
}

export function getOverallProgress(all_question_ids: string[]): ProgressStats {
  return getSubtopicProgress(all_question_ids);
}

export function getSubjectProgress(
  subject: string,
  subject_questions: Array<{ id: string; verdict: string }>
): SubjectProgressStats {
  const all = getAllAttempts();
  const ids = subject_questions.map((q) => q.id);
  const attempted = ids.filter((id) => all[id]);
  const correct = ids.filter((id) => all[id]?.correct);

  const trapQs = subject_questions.filter((q) => q.verdict === "recall_trap");
  const trapAttempted = trapQs.map((q) => q.id).filter((id) => all[id]);
  const trapCorrect = trapQs.map((q) => q.id).filter((id) => all[id]?.correct);

  return {
    subject,
    total: ids.length,
    attempted: attempted.length,
    correct: correct.length,
    percent: ids.length
      ? Math.round((attempted.length / ids.length) * 100)
      : 0,
    accuracy: attempted.length
      ? Math.round((correct.length / attempted.length) * 100)
      : 0,
    recall_trap_attempted: trapAttempted.length,
    recall_trap_correct: trapCorrect.length,
    recall_trap_accuracy: trapAttempted.length
      ? Math.round((trapCorrect.length / trapAttempted.length) * 100)
      : 0,
  };
}

// ─── Streak ────────────────────────────────────────────────────────────────────

export function getStreak(): StoredStreak {
  try {
    const raw = localStorage.getItem(STREAK_KEY);
    if (!raw) return { last_active: "", streak: 0 };
    return JSON.parse(raw);
  } catch {
    return { last_active: "", streak: 0 };
  }
}

export function updateStreak(): void {
  const today = new Date().toISOString().split("T")[0];
  try {
    const stored = getStreak();
    const yesterday = new Date(Date.now() - 86400000)
      .toISOString()
      .split("T")[0];
    const streak =
      stored.last_active === yesterday
        ? stored.streak + 1
        : stored.last_active === today
        ? stored.streak
        : 1;
    localStorage.setItem(
      STREAK_KEY,
      JSON.stringify({ last_active: today, streak })
    );
  } catch {
    localStorage.setItem(
      STREAK_KEY,
      JSON.stringify({ last_active: today, streak: 1 })
    );
  }
}
