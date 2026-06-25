"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { getAllQuestions, type Question } from "@/lib/questions";
import { saveAttempt, getAllAttempts } from "@/lib/progress";
import RevisionCard from "@/components/RevisionCard";

// ─── Helpers ──────────────────────────────────────────────────────────────────

function filterQuestions(
  all: Question[],
  subject: string | null,
  topic: string | null,
  subtopic: string | null
): Question[] {
  return all.filter((q) => {
    if (subject  && q.subject  !== subject)  return false;
    if (topic    && q.topic    !== topic)    return false;
    if (subtopic && q.subtopic !== subtopic) return false;
    return true;
  });
}

function contextLabel(
  subject: string | null,
  topic: string | null,
  subtopic: string | null
): string {
  return subtopic ?? topic ?? subject ?? "Revision";
}

// ─── Progress dots (≤20 questions) ────────────────────────────────────────────

function ProgressDots({
  total,
  current,
  answers,
  questions,
}: {
  total: number;
  current: number;
  answers: Record<string, string>;
  questions: Question[];
}) {
  if (total > 20) {
    // Progress bar fallback for large sets
    const pct = Math.round(((current + 1) / total) * 100);
    return (
      <div className="w-full max-w-xs">
        <div className="w-full h-1 bg-[#1E1E1E] rounded-full overflow-hidden">
          <div
            className="h-full rounded-full bg-[#3B82F6] transition-all duration-300"
            style={{ width: `${pct}%` }}
          />
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-2">
      {questions.map((q, i) => {
        const sel = answers[q.id];
        const isCurrent = i === current;
        const isCorrect = sel === q.correct;

        let dotClass = "w-2 h-2 rounded-full transition-all duration-200 ";
        if (isCurrent) {
          dotClass += "bg-[#3B82F6] w-2.5 h-2.5";
        } else if (sel) {
          dotClass += isCorrect ? "bg-green-500" : "bg-red-500";
        } else {
          dotClass += "border border-[#555555]";
        }

        return <span key={q.id} className={dotClass} />;
      })}
    </div>
  );
}

// ─── Main component ───────────────────────────────────────────────────────────

export default function RevisionMode() {
  const params   = useSearchParams();
  const router   = useRouter();

  const subject  = params.get("subject");
  const topic    = params.get("topic");
  const subtopic = params.get("subtopic");

  // Filter questions on first render (stable — questions.json is static)
  const [questions] = useState<Question[]>(() =>
    filterQuestions(getAllQuestions(), subject, topic, subtopic)
  );

  const [index,   setIndex]   = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});

  // Hydrate saved answers from localStorage
  useEffect(() => {
    const stored = getAllAttempts();
    const relevant: Record<string, string> = {};
    for (const q of questions) {
      if (stored[q.id]) relevant[q.id] = stored[q.id].selected;
    }
    setAnswers(relevant);
  }, [questions]);

  // ── Navigation ─────────────────────────────────────────────────────────────

  const canPrev = index > 0;
  const canNext = index < questions.length - 1;
  const currentQ = questions[index];

  const goNext = useCallback(() => {
    if (canNext) setIndex((i) => i + 1);
  }, [canNext]);

  const goPrev = useCallback(() => {
    if (canPrev) setIndex((i) => i - 1);
  }, [canPrev]);

  // ── Touch swipe ────────────────────────────────────────────────────────────

  const touchStartX = useRef<number | null>(null);

  function onTouchStart(e: React.TouchEvent) {
    touchStartX.current = e.touches[0].clientX;
  }

  function onTouchEnd(e: React.TouchEvent) {
    if (touchStartX.current === null) return;
    const diff = e.changedTouches[0].clientX - touchStartX.current;
    touchStartX.current = null;
    if (diff > 50)  goNext(); // swipe right = advance (per CLAUDE.md spec)
    if (diff < -50) goPrev(); // swipe left  = go back
  }

  // ── Keyboard nav (desktop) ─────────────────────────────────────────────────

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "ArrowRight") goNext();
      if (e.key === "ArrowLeft")  goPrev();
      if (e.key === "Escape") router.back();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [goNext, goPrev, router]);

  // ── Handle option selection ────────────────────────────────────────────────

  function handleSelect(key: string) {
    if (!currentQ || answers[currentQ.id]) return; // already answered
    const correct = key === currentQ.correct;
    setAnswers((prev) => ({ ...prev, [currentQ.id]: key }));
    saveAttempt(currentQ.id, key, correct);
  }

  // ── Empty state ────────────────────────────────────────────────────────────

  if (questions.length === 0) {
    return (
      <div className="fixed inset-0 z-[100] bg-[#0A0A0A] flex flex-col items-center justify-center gap-4 p-6">
        <p className="text-[#555555] text-sm text-center">
          No questions found
          {subject ? ` for ${subject}` : ""}
          {topic ? ` › ${topic}` : ""}
          {subtopic ? ` › ${subtopic}` : ""}.
        </p>
        <button
          onClick={() => router.back()}
          className="text-xs text-[#3B82F6] border border-[#3B82F6]/40 rounded-lg px-4 py-2 min-h-[44px]"
        >
          ← Go back
        </button>
      </div>
    );
  }

  const label = contextLabel(subject, topic, subtopic);
  const answered = currentQ ? !!answers[currentQ.id] : false;

  return (
    // Fixed overlay covers the root layout including BottomNav
    <div
      className="fixed inset-0 z-[100] bg-[#0A0A0A] flex flex-col overflow-hidden"
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
    >
      {/* ── Top bar ──────────────────────────────────────────────────────── */}
      <div className="shrink-0">
        <div className="max-w-[680px] mx-auto flex items-center justify-between px-5 md:px-8 pt-4 pb-3">
          <div className="min-w-0">
            <p className="text-xs font-medium text-[#F5F5F5] truncate max-w-[220px] md:max-w-none">
              {label}
            </p>
            <p className="text-[10px] text-[#555555]">
              {index + 1} of {questions.length}
            </p>
          </div>

          {/* Exit */}
          <button
            onClick={() => router.back()}
            className="text-[#555555] hover:text-[#A0A0A0] text-xl leading-none w-10 h-10 flex items-center justify-center rounded-lg hover:bg-[#111111] transition-colors shrink-0"
            aria-label="Exit revision mode"
          >
            ×
          </button>
        </div>
      </div>

      {/* ── Scrollable question area — centered at md+ ───────────────────── */}
      <div className="flex-1 overflow-y-auto">
        <div className="max-w-[680px] mx-auto px-5 pb-4 md:px-8">
          {currentQ && (
            <RevisionCard
              question={currentQ}
              selected={answers[currentQ.id] ?? null}
              onSelect={handleSelect}
            />
          )}
        </div>
      </div>

      {/* ── Bottom: progress dots + Next button ──────────────────────────── */}
      <div className="shrink-0 border-t border-[#1E1E1E]">
        <div className="max-w-[680px] mx-auto px-5 md:px-8 pb-safe-bottom pb-6 pt-4 flex items-center justify-between gap-4">
          <ProgressDots
            total={questions.length}
            current={index}
            answers={answers}
            questions={questions}
          />

          {/* Next / Back button — only shown after answering */}
          {answered && (
            canNext ? (
              <button
                onClick={goNext}
                className="text-sm text-[#F5F5F5] border border-[#3B82F6] bg-[#3B82F6]/10 rounded-lg px-4 py-2 min-h-[44px] hover:bg-[#3B82F6]/20 transition-colors shrink-0"
              >
                Next →
              </button>
            ) : (
              <button
                onClick={() => router.back()}
                className="text-sm text-[#F5F5F5] border border-[#3B82F6] bg-[#3B82F6]/10 rounded-lg px-4 py-2 min-h-[44px] hover:bg-[#3B82F6]/20 transition-colors shrink-0"
              >
                Done ✓
              </button>
            )
          )}
        </div>
      </div>
    </div>
  );
}
