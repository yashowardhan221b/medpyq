"use client";

import OptionButton from "@/components/OptionButton";
import type { Question, OptionKey } from "@/lib/questions";

// Verdict display — icon + label only (no description), matches CLAUDE.md Revision Mode spec
const VERDICT_META: Record<
  string,
  { icon: string; label: string; color: string; showReasoning: boolean }
> = {
  true_subject:          { icon: "✅", label: "True Subject",         color: "text-green-400",  showReasoning: false },
  recall_trap:           { icon: "⚠️", label: "Recall Trap",          color: "text-yellow-400", showReasoning: true  },
  genuinely_integrated:  { icon: "🔀", label: "Genuinely Integrated", color: "text-orange-400", showReasoning: false },
};

type OptionState = "unattempted" | "correct" | "wrong" | "revealed" | "locked";

function optionState(key: string, correct: string, selected: string | null): OptionState {
  if (!selected) return "unattempted";
  if (key === correct) return selected === correct ? "correct" : "revealed";
  if (key === selected) return "wrong";
  return "locked";
}

interface Props {
  question: Question;
  selected: string | null;
  onSelect: (key: string) => void;
}

export default function RevisionCard({ question, selected, onSelect }: Props) {
  const answered = selected !== null;
  const optionKeys = Object.keys(question.options) as OptionKey[];
  const verdict = VERDICT_META[question.verdict] ?? VERDICT_META.true_subject;

  return (
    <div className="flex flex-col gap-5 w-full">
      {/* Question text — 18px on md+ per spec */}
      <p className="text-[#F5F5F5] text-base md:text-[18px] leading-relaxed">{question.question}</p>

      {/* Options */}
      <div className="flex flex-col gap-2">
        {optionKeys.map((key) => (
          <OptionButton
            key={key}
            optionKey={key}
            text={question.options[key]}
            state={optionState(key, question.correct, selected)}
            onClick={() => onSelect(key)}
          />
        ))}
      </div>

      {/* Pearl + verdict — only shown after answering */}
      {answered && (
        <div className="flex flex-col gap-3 pt-1">
          <div className="rounded-lg border border-yellow-900 bg-yellow-950/30 px-3 py-2">
            <p className="text-sm text-yellow-400 italic">💡 {question.pearl}</p>
          </div>

          {/* Verdict: icon + label only — no description prose */}
          <p className={`text-sm font-mono font-bold ${verdict.color}`}>
            {verdict.icon} {verdict.label}
            {verdict.showReasoning && (
              <span className="font-normal text-xs ml-2 opacity-80">
                — Reasoning anchor: {question.reasoning_anchor}
              </span>
            )}
          </p>
        </div>
      )}
    </div>
  );
}
