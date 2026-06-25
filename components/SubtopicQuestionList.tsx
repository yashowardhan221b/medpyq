"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { getAllAttempts, type StoredAttempts } from "@/lib/progress";

interface QuestionRow {
  id: string;
  exam: string;
  year: number;
  session: string | null;
  difficulty: "Easy" | "Medium" | "Hard";
  subject: string;
  topic: string;
  subtopic: string;
}

interface Props {
  questions: QuestionRow[];
}

const DIFFICULTY_COLORS = {
  Easy:   "text-green-400",
  Medium: "text-yellow-400",
  Hard:   "text-red-400",
};

function StatusBadge({ id, attempts }: { id: string; attempts: StoredAttempts }) {
  const attempt = attempts[id];
  if (!attempt) {
    return (
      <span className="text-[10px] text-[#555555] font-mono border border-[#1E1E1E] rounded px-1.5 py-0.5">
        —
      </span>
    );
  }
  if (attempt.correct) {
    return (
      <span className="text-[10px] text-green-400 font-mono border border-green-900 bg-green-950 rounded px-1.5 py-0.5">
        ✓
      </span>
    );
  }
  return (
    <span className="text-[10px] text-red-400 font-mono border border-red-900 bg-red-950 rounded px-1.5 py-0.5">
      ✗
    </span>
  );
}

export default function SubtopicQuestionList({ questions }: Props) {
  const [attempts, setAttempts] = useState<StoredAttempts>({});

  useEffect(() => {
    setAttempts(getAllAttempts());
  }, []);

  return (
    <div className="flex flex-col gap-1">
      {questions.map((q) => {
        const href = `/${encodeURIComponent(q.subject)}/${encodeURIComponent(q.topic)}/${encodeURIComponent(q.subtopic)}/${q.id}`;
        const examLabel = q.exam === "NEET_PG" ? "NEET PG" : "INI-CET";
        const sessionLabel = q.session ? ` ${q.session}` : "";
        return (
          <Link
            key={q.id}
            href={href}
            className="flex items-center justify-between gap-3 rounded-lg border border-[#1E1E1E] bg-[#111111] px-4 py-3 min-h-[44px] hover:border-[#2E2E2E] hover:bg-[#161616] transition-colors"
          >
            <div className="flex items-center gap-3 min-w-0">
              <span className="text-xs text-[#A0A0A0] whitespace-nowrap shrink-0">
                {examLabel}{sessionLabel} {q.year}
              </span>
              <span className={`text-xs font-medium shrink-0 ${DIFFICULTY_COLORS[q.difficulty]}`}>
                {q.difficulty}
              </span>
            </div>
            <StatusBadge id={q.id} attempts={attempts} />
          </Link>
        );
      })}
    </div>
  );
}
