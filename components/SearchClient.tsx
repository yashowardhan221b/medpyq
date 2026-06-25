"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { getSubjectColor } from "@/lib/constants";

// Lean type — only fields needed for search + display
export interface SearchQuestion {
  id: string;
  exam: string;
  year: number;
  session: string | null;
  subject: string;
  topic: string;
  subtopic: string;
  question: string;
  pearl: string;
  difficulty: "Easy" | "Medium" | "Hard";
  verdict: "true_subject" | "recall_trap" | "genuinely_integrated";
  recall_anchor: string;
  reasoning_anchor: string;
}

interface Props {
  questions: SearchQuestion[];
  subjects: string[];
  exams: string[];
  years: number[];
}

// ─── Static option lists ──────────────────────────────────────────────────────

const DIFFICULTIES = ["Easy", "Medium", "Hard"] as const;
const VERDICTS = [
  { value: "true_subject",         label: "True Subject",  icon: "✅" },
  { value: "recall_trap",          label: "Recall Trap",   icon: "⚠️" },
  { value: "genuinely_integrated", label: "Integrated",    icon: "🔀" },
] as const;
const EXAM_LABELS: Record<string, string> = {
  NEET_PG: "NEET PG",
  INI_CET: "INI-CET",
};
const VERDICT_STYLES: Record<string, string> = {
  true_subject:          "bg-green-950 border-green-800 text-green-400",
  recall_trap:           "bg-yellow-950 border-yellow-800 text-yellow-400",
  genuinely_integrated:  "bg-orange-950 border-orange-800 text-orange-400",
};
const VERDICT_ICONS: Record<string, string> = {
  true_subject: "✅",
  recall_trap: "⚠️",
  genuinely_integrated: "🔀",
};
const VERDICT_LABELS: Record<string, string> = {
  true_subject: "True Subject",
  recall_trap: "Recall Trap",
  genuinely_integrated: "Integrated",
};
const DIFFICULTY_COLORS: Record<string, string> = {
  Easy:   "text-green-400",
  Medium: "text-yellow-400",
  Hard:   "text-red-400",
};

// ─── Helper ───────────────────────────────────────────────────────────────────

function chip(
  label: string,
  active: boolean,
  onClick: () => void,
  accentColor?: string
) {
  const base = "inline-flex items-center gap-1 text-xs px-2.5 py-1 rounded-full border transition-colors whitespace-nowrap min-h-[32px] cursor-pointer";
  const style = active
    ? { backgroundColor: accentColor ? `${accentColor}22` : undefined }
    : undefined;
  return (
    <button
      key={label}
      onClick={onClick}
      className={
        active
          ? `${base} border-[#3B82F6] text-[#F5F5F5]`
          : `${base} border-[#1E1E1E] text-[#555555] hover:border-[#2E2E2E] hover:text-[#A0A0A0]`
      }
      style={style}
    >
      {label}
    </button>
  );
}

// ─── Main component ───────────────────────────────────────────────────────────

export default function SearchClient({ questions, subjects, exams, years }: Props) {
  const [query, setQuery]       = useState("");
  const [subject, setSubject]   = useState<string | null>(null);
  const [exam, setExam]         = useState<string | null>(null);
  const [year, setYear]         = useState<number | null>(null);
  const [difficulty, setDifficulty] = useState<string | null>(null);
  const [verdict, setVerdict]   = useState<string | null>(null);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    return questions.filter((r) => {
      // Text search
      if (q && !(
        r.question.toLowerCase().includes(q) ||
        r.pearl.toLowerCase().includes(q) ||
        r.subject.toLowerCase().includes(q) ||
        r.topic.toLowerCase().includes(q) ||
        r.subtopic.toLowerCase().includes(q)
      )) return false;
      // Filters
      if (subject    && r.subject    !== subject)    return false;
      if (exam       && r.exam       !== exam)        return false;
      if (year       && r.year       !== year)        return false;
      if (difficulty && r.difficulty !== difficulty)  return false;
      if (verdict    && r.verdict    !== verdict)     return false;
      return true;
    });
  }, [questions, query, subject, exam, year, difficulty, verdict]);

  const hasActiveFilter = !!(query || subject || exam || year || difficulty || verdict);

  function clearAll() {
    setQuery(""); setSubject(null); setExam(null);
    setYear(null); setDifficulty(null); setVerdict(null);
  }

  return (
    <div>
      {/* Search input */}
      <div className="relative mb-5">
        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[#555555] text-sm select-none">
          ⌕
        </span>
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search questions, topics, pearls…"
          className="w-full rounded-lg border border-[#1E1E1E] bg-[#111111] text-[#F5F5F5] placeholder-[#555555] text-sm px-4 py-3 pl-8 min-h-[44px] outline-none focus:border-[#3B82F6] transition-colors"
        />
        {query && (
          <button
            onClick={() => setQuery("")}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-[#555555] hover:text-[#A0A0A0] text-lg leading-none"
          >
            ×
          </button>
        )}
      </div>

      {/* ── Filter rows ─────────────────────────────────────────────────── */}

      {/* Subject chips — horizontal scroll */}
      <div className="overflow-x-auto pb-2 mb-3 -mx-4 px-4">
        <div className="flex gap-2 w-max">
          {subjects.map((s) => {
            const color = getSubjectColor(s);
            const active = subject === s;
            return (
              <button
                key={s}
                onClick={() => setSubject(active ? null : s)}
                className={`inline-flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-full border transition-colors whitespace-nowrap min-h-[32px] cursor-pointer ${
                  active
                    ? "text-[#F5F5F5] border-transparent"
                    : "border-[#1E1E1E] text-[#555555] hover:border-[#2E2E2E] hover:text-[#A0A0A0]"
                }`}
                style={active ? { backgroundColor: `${color}33`, borderColor: color } : undefined}
              >
                {active && <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: color }} />}
                {s}
              </button>
            );
          })}
        </div>
      </div>

      {/* Exam / Year / Difficulty / Verdict chips */}
      <div className="flex flex-wrap gap-2 mb-5">
        {/* Exam */}
        {exams.map((e) =>
          chip(EXAM_LABELS[e] ?? e, exam === e, () => setExam(exam === e ? null : e))
        )}

        <span className="w-px bg-[#1E1E1E] self-stretch" />

        {/* Year */}
        {years.map((y) =>
          chip(String(y), year === y, () => setYear(year === y ? null : y))
        )}

        <span className="w-px bg-[#1E1E1E] self-stretch" />

        {/* Difficulty */}
        {DIFFICULTIES.map((d) =>
          chip(d, difficulty === d, () => setDifficulty(difficulty === d ? null : d))
        )}

        <span className="w-px bg-[#1E1E1E] self-stretch" />

        {/* Verdict */}
        {VERDICTS.map(({ value, label, icon }) =>
          chip(`${icon} ${label}`, verdict === value, () => setVerdict(verdict === value ? null : value))
        )}
      </div>

      {/* Active filter summary + clear */}
      <div className="flex items-center justify-between mb-4">
        <p className="text-xs text-[#555555]">
          {results.length} question{results.length !== 1 ? "s" : ""}
          {hasActiveFilter ? " matched" : " total"}
        </p>
        {hasActiveFilter && (
          <button
            onClick={clearAll}
            className="text-xs text-[#555555] hover:text-[#A0A0A0] transition-colors"
          >
            Clear all ×
          </button>
        )}
      </div>

      {/* ── Results ─────────────────────────────────────────────────────── */}

      {results.length === 0 ? (
        <div className="rounded-lg border border-[#1E1E1E] bg-[#111111] p-8 text-center">
          <p className="text-[#555555] text-sm mb-1">No questions found for this search</p>
          <p className="text-[10px] text-[#555555]">Try different keywords or remove a filter</p>
        </div>
      ) : (
        <div className="flex flex-col gap-2">
          {results.map((q) => {
            const href = `/${encodeURIComponent(q.subject)}/${encodeURIComponent(q.topic)}/${encodeURIComponent(q.subtopic)}/${q.id}`;
            const examLabel = EXAM_LABELS[q.exam] ?? q.exam;
            const sessionLabel = q.session ? ` ${q.session}` : "";
            const subjectColor = getSubjectColor(q.subject);
            // Snippet: first 120 chars of question text
            const snippet =
              q.question.length > 120
                ? q.question.slice(0, 120).trimEnd() + "…"
                : q.question;

            return (
              <Link
                key={q.id}
                href={href}
                className="block rounded-lg border border-[#1E1E1E] bg-[#111111] p-4 hover:border-[#2E2E2E] hover:bg-[#161616] transition-colors"
              >
                {/* Top row: subject tag + verdict badge */}
                <div className="flex items-center justify-between gap-2 mb-2">
                  <div className="flex items-center gap-2 min-w-0">
                    {/* Subject color dot + name */}
                    <span
                      className="inline-flex items-center gap-1 text-[10px] font-medium px-2 py-0.5 rounded-full border shrink-0"
                      style={{
                        color: subjectColor,
                        borderColor: `${subjectColor}44`,
                        backgroundColor: `${subjectColor}11`,
                      }}
                    >
                      {q.subject}
                    </span>
                    {/* Topic */}
                    <span className="text-[10px] text-[#555555] truncate">{q.topic}</span>
                  </div>
                  {/* Verdict badge */}
                  <span
                    className={`text-[10px] font-mono font-bold px-1.5 py-0.5 rounded border shrink-0 ${
                      VERDICT_STYLES[q.verdict]
                    }`}
                  >
                    {VERDICT_ICONS[q.verdict]} {VERDICT_LABELS[q.verdict]}
                  </span>
                </div>

                {/* Question snippet */}
                <p className="text-sm text-[#F5F5F5] leading-snug mb-2">{snippet}</p>

                {/* Bottom row: exam · year · difficulty */}
                <div className="flex items-center gap-2 text-[10px]">
                  <span className="text-[#555555]">
                    {examLabel}{sessionLabel} {q.year}
                  </span>
                  <span className="text-[#1E1E1E]">·</span>
                  <span className={DIFFICULTY_COLORS[q.difficulty]}>{q.difficulty}</span>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
