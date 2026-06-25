"use client";

import { useEffect, useState } from "react";
import {
  clearAllAttempts,
  getStreak,
  updateStreak,
  getSubjectProgress,
  type SubjectProgressStats,
} from "@/lib/progress";
import { getSubjectColor } from "@/lib/constants";

// Lean type passed from the server page
export interface SubjectMeta {
  subject: string;
  questions: Array<{ id: string; verdict: string }>;
  total: number;
  traps: number;
}

interface Props {
  subjectMeta: SubjectMeta[];
  totalQuestions: number;
  totalTraps: number;
}

// ─── Sub-components ────────────────────────────────────────────────────────────

function StatCard({
  label,
  value,
  sub,
  color,
}: {
  label: string;
  value: string;
  sub?: string;
  color?: string;
}) {
  return (
    <div className="rounded-lg border border-[#1E1E1E] bg-[#111111] p-4 flex flex-col gap-1">
      <p className="text-[10px] text-[#555555] uppercase tracking-widest">{label}</p>
      <p className="text-2xl font-semibold" style={{ color: color ?? "#F5F5F5" }}>
        {value}
      </p>
      {sub && <p className="text-[10px] text-[#555555]">{sub}</p>}
    </div>
  );
}

function AccuracyBar({ pct, color }: { pct: number; color: string }) {
  return (
    <div className="w-full h-1 bg-[#1E1E1E] rounded-full overflow-hidden">
      <div
        className="h-full rounded-full transition-all duration-500"
        style={{ width: `${pct}%`, backgroundColor: color }}
      />
    </div>
  );
}

// ─── Main ─────────────────────────────────────────────────────────────────────

export default function ProgressClient({
  subjectMeta,
  totalQuestions,
  totalTraps,
}: Props) {
  const [stats, setStats] = useState<SubjectProgressStats[]>([]);
  const [streak, setStreak] = useState(0);
  const [confirming, setConfirming] = useState(false);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    // Update streak on page visit
    updateStreak();
    setStreak(getStreak().streak);

    // Compute per-subject stats
    setStats(
      subjectMeta.map((sm) => getSubjectProgress(sm.subject, sm.questions))
    );
    setHydrated(true);
  }, [subjectMeta]);

  // ── Derived totals ──────────────────────────────────────────────────────────
  const totalAttempted = stats.reduce((s, r) => s + r.attempted, 0);
  const totalCorrect   = stats.reduce((s, r) => s + r.correct,   0);
  const overallAccuracy =
    totalAttempted > 0 ? Math.round((totalCorrect / totalAttempted) * 100) : 0;

  // Recall trap totals
  const trapAttempted = stats.reduce((s, r) => s + r.recall_trap_attempted, 0);
  const trapCorrect   = stats.reduce((s, r) => s + r.recall_trap_correct,   0);
  const trapAccuracy  =
    trapAttempted > 0 ? Math.round((trapCorrect / trapAttempted) * 100) : 0;

  // ── Reset handler ───────────────────────────────────────────────────────────
  function handleReset() {
    if (!confirming) { setConfirming(true); return; }
    clearAllAttempts();
    localStorage.removeItem("medpyq_streak");
    setStats(subjectMeta.map((sm) => getSubjectProgress(sm.subject, sm.questions)));
    setStreak(0);
    setConfirming(false);
  }

  // While hydrating, show skeleton to avoid flash of wrong numbers
  if (!hydrated) {
    return (
      <div className="py-8">
        <div className="h-4 bg-[#111111] rounded w-32 mb-8 animate-pulse" />
        <div className="grid grid-cols-2 gap-3 mb-8">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="h-20 bg-[#111111] rounded-lg border border-[#1E1E1E] animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  // Sort subjects: most attempted first, then alphabetical
  const sortedStats = [...stats].sort(
    (a, b) => b.attempted - a.attempted || a.subject.localeCompare(b.subject)
  );

  return (
    <div className="py-8">
      <h1 className="text-xl md:text-2xl lg:text-[26px] font-semibold text-[#F5F5F5] mb-1">Progress</h1>
      <p className="text-xs text-[#555555] mb-6">
        {totalQuestions} questions · {totalTraps} recall traps
      </p>

      {/* ── Overview stat cards ────────────────────────────────────────── */}
      <div className="grid grid-cols-2 gap-3 mb-8">
        <StatCard
          label="Attempted"
          value={`${totalAttempted}`}
          sub={`of ${totalQuestions} total`}
        />
        <StatCard
          label="Accuracy"
          value={totalAttempted > 0 ? `${overallAccuracy}%` : "—"}
          sub={totalAttempted > 0 ? `${totalCorrect} correct` : "No attempts yet"}
          color={
            overallAccuracy >= 70 ? "#22C55E" :
            overallAccuracy >= 50 ? "#EAB308" : "#EF4444"
          }
        />
        <StatCard
          label="Streak"
          value={streak > 0 ? `${streak}` : "0"}
          sub={streak > 0 ? `day${streak !== 1 ? "s" : ""} in a row` : "Start today!"}
          color={streak >= 7 ? "#F59E0B" : streak >= 3 ? "#3B82F6" : "#F5F5F5"}
        />
        <StatCard
          label="Coverage"
          value={totalQuestions > 0 ? `${Math.round((totalAttempted / totalQuestions) * 100)}%` : "0%"}
          sub={`${totalQuestions - totalAttempted} remaining`}
        />
      </div>

      {/* ── Recall trap stats ─────────────────────────────────────────── */}
      <div className="rounded-lg border border-yellow-900 bg-yellow-950/20 p-4 mb-8">
        <div className="flex items-start justify-between gap-2 mb-2">
          <p className="text-sm font-semibold text-yellow-400">⚠️ Recall Trap Performance</p>
          <p className="text-xs text-[#555555] shrink-0">{totalTraps} total</p>
        </div>
        {trapAttempted === 0 ? (
          <p className="text-xs text-[#555555]">No recall traps attempted yet</p>
        ) : (
          <>
            <p className="text-xs text-[#A0A0A0] mb-2">
              {trapAttempted} attempted · {trapCorrect} correct ·{" "}
              <span
                className={
                  trapAccuracy >= 70 ? "text-green-400" :
                  trapAccuracy >= 50 ? "text-yellow-400" : "text-red-400"
                }
              >
                {trapAccuracy}% accuracy
              </span>
            </p>
            <AccuracyBar
              pct={trapAccuracy}
              color={
                trapAccuracy >= 70 ? "#22C55E" :
                trapAccuracy >= 50 ? "#EAB308" : "#EF4444"
              }
            />
            {trapAccuracy < 60 && (
              <p className="text-[10px] text-yellow-600 mt-2">
                Most students get these right by memory alone. Try reasoning from first principles.
              </p>
            )}
          </>
        )}
      </div>

      {/* ── Subject breakdown table ───────────────────────────────────── */}
      <div className="mb-8">
        <p className="text-xs text-[#555555] uppercase tracking-widest mb-3">
          Subject Breakdown
        </p>

        <div className="rounded-lg border border-[#1E1E1E] overflow-hidden">
          {/* Table header */}
          <div className="grid grid-cols-[1fr_48px_48px_56px] gap-2 px-4 py-2 bg-[#161616] border-b border-[#1E1E1E]">
            <p className="text-[10px] text-[#555555] uppercase tracking-widest">Subject</p>
            <p className="text-[10px] text-[#555555] uppercase tracking-widest text-right">Att.</p>
            <p className="text-[10px] text-[#555555] uppercase tracking-widest text-right">Cor.</p>
            <p className="text-[10px] text-[#555555] uppercase tracking-widest text-right">Acc.</p>
          </div>

          {/* Rows */}
          {sortedStats.map((row, i) => {
            const color = getSubjectColor(row.subject);
            const isLast = i === sortedStats.length - 1;
            return (
              <div
                key={row.subject}
                className={`grid grid-cols-[1fr_48px_48px_56px] gap-2 px-4 py-2.5 items-center ${
                  !isLast ? "border-b border-[#1E1E1E]" : ""
                } ${row.attempted === 0 ? "opacity-40" : ""}`}
              >
                {/* Subject name + mini progress bar */}
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 mb-1">
                    <span
                      className="w-1.5 h-1.5 rounded-full shrink-0"
                      style={{ backgroundColor: color }}
                    />
                    <p className="text-xs text-[#F5F5F5] truncate">{row.subject}</p>
                  </div>
                  <AccuracyBar
                    pct={row.percent}
                    color={color}
                  />
                </div>

                {/* Attempted */}
                <p className="text-xs text-[#A0A0A0] text-right font-mono">
                  {row.attempted}
                </p>

                {/* Correct */}
                <p className="text-xs text-[#A0A0A0] text-right font-mono">
                  {row.correct}
                </p>

                {/* Accuracy */}
                <p
                  className="text-xs text-right font-mono font-semibold"
                  style={{
                    color:
                      row.attempted === 0 ? "#555555" :
                      row.accuracy >= 70 ? "#22C55E" :
                      row.accuracy >= 50 ? "#EAB308" : "#EF4444",
                  }}
                >
                  {row.attempted === 0 ? "—" : `${row.accuracy}%`}
                </p>
              </div>
            );
          })}
        </div>
      </div>

      {/* ── Reset progress ────────────────────────────────────────────── */}
      <div className="flex justify-center pb-4">
        {confirming ? (
          <div className="flex flex-col items-center gap-3">
            <p className="text-sm text-[#A0A0A0] text-center">
              This will delete all your attempts and streak. Are you sure?
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setConfirming(false)}
                className="text-xs text-[#A0A0A0] border border-[#1E1E1E] rounded-lg px-4 py-2 min-h-[44px] hover:border-[#2E2E2E] transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleReset}
                className="text-xs text-red-400 border border-red-900 bg-red-950 rounded-lg px-4 py-2 min-h-[44px] hover:bg-red-900 transition-colors"
              >
                Yes, reset everything
              </button>
            </div>
          </div>
        ) : (
          <button
            onClick={handleReset}
            className="text-xs text-[#555555] hover:text-[#A0A0A0] transition-colors min-h-[44px] px-4"
          >
            Reset Progress
          </button>
        )}
      </div>
    </div>
  );
}
