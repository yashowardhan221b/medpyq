"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { saveAttempt, getAttempt } from "@/lib/progress";
import type { Question, OptionKey } from "@/lib/questions";
import OptionButton from "@/components/OptionButton";
import ExplanationBlock from "@/components/ExplanationBlock";
import ImageBlock from "@/components/ImageBlock";

interface Props {
  question: Question;
  nextId: string | null;       // null = last question in subtopic
  prevId: string | null;       // eslint-disable-line @typescript-eslint/no-unused-vars
  subtopicName: string;
}

type OptionState = "unattempted" | "correct" | "wrong" | "revealed" | "locked";

function getOptionState(
  key: string,
  correct: string,
  selected: string | null
): OptionState {
  if (selected === null) return "unattempted";
  if (key === correct) return selected === correct ? "correct" : "revealed";
  if (key === selected) return "wrong";
  return "locked";
}

function examLabel(exam: string, session: string | null, year: number, question_number?: number): string {
  const name = exam === "NEET_PG" ? "NEET PG" : "INI-CET";
  const sess = session ? ` ${session}` : "";
  const qn   = question_number ? ` · Q${question_number}` : "";
  return `${name}${sess} ${year}${qn}`;
}

export default function QuestionCard({
  question,
  nextId,
  subtopicName,
}: Omit<Props, "prevId"> & { prevId: string | null }) {
  const [selected, setSelected] = useState<string | null>(null);
  const [showExplanation, setShowExplanation] = useState(false);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    const prior = getAttempt(question.id);
    if (prior) {
      setSelected(prior.selected);
      setShowExplanation(true);
    }
    setHydrated(true);
  }, [question.id]);

  const answered = selected !== null;
  const isCorrect = answered && selected === question.correct;
  const sideBySide = answered && showExplanation;

  function handleSelect(key: string) {
    if (answered) return;
    const correct = key === question.correct;
    setSelected(key);
    saveAttempt(question.id, key, correct);
  }

  const subtopicHref = `/${encodeURIComponent(question.subject)}/${encodeURIComponent(question.topic)}/${encodeURIComponent(question.subtopic)}`;
  const nextHref = nextId
    ? `/${encodeURIComponent(question.subject)}/${encodeURIComponent(question.topic)}/${encodeURIComponent(question.subtopic)}/${nextId}`
    : subtopicHref;
  const nextLabel = nextId ? "Next →" : `Back to ${subtopicName} →`;

  const optionKeys = Object.keys(question.options) as OptionKey[];

  const nextButton = (
    <Link
      href={nextHref}
      className="text-sm text-[#F5F5F5] border border-[#3B82F6] bg-[#3B82F6]/10 rounded-lg px-4 py-2.5 min-h-[44px] flex items-center hover:bg-[#3B82F6]/20 transition-colors"
    >
      {nextLabel}
    </Link>
  );

  return (
    <div className="pb-8">
      {/*
        Layout strategy:
        - No explanation: question panel is max-w-[720px] centered
        - Explanation open + lg: breakpoint: side-by-side flex (question left, explanation right)
        - Explanation open + < lg: stacked (question above, explanation below)
      */}
      <div
        className={
          sideBySide
            ? "lg:flex lg:gap-6 lg:items-start"
            : "max-w-[720px] mx-auto"
        }
      >
        {/* ── Question panel ─────────────────────────────────────────────── */}
        <div className={sideBySide ? "lg:flex-1" : ""}>
          <div className="rounded-lg border border-[#1E1E1E] bg-[#111111] p-4 mb-4">
            {/* Exam badge + topic context */}
            <div className="flex flex-col gap-0.5 mb-3">
              <p className="text-[10px] text-[#555555] font-mono">
                {examLabel(question.exam, question.session, question.year, question.question_number)}
              </p>
              <p className="text-[10px] text-[#555555] truncate">
                {question.subject} &gt; {question.topic} &gt; {question.subtopic}
              </p>
            </div>

            {/* Difficulty + repeat badge */}
            <div className="flex items-center gap-2 mb-4">
              {question.difficulty === "Hard" && (
                <span className="text-[10px] text-red-400 border border-red-900 bg-red-950 rounded px-1.5 py-0.5">
                  Hard
                </span>
              )}
              {question.difficulty === "Medium" && (
                <span className="text-[10px] text-yellow-400 border border-yellow-900 bg-yellow-950 rounded px-1.5 py-0.5">
                  Medium
                </span>
              )}
              {question.difficulty === "Easy" && (
                <span className="text-[10px] text-green-400 border border-green-900 bg-green-950 rounded px-1.5 py-0.5">
                  Easy
                </span>
              )}
              {question.years_appeared.length > 1 && (
                <span className="text-[10px] text-orange-400">
                  🔥 Asked {question.years_appeared.length} times
                </span>
              )}
            </div>

            {/* Image */}
            <ImageBlock
              has_image={question.has_image}
              image_status={question.image_status}
              image_url={question.image_url}
              image_credit={question.image_credit}
              image_alt={question.image_alt}
            />

            {/* Question text */}
            <p className="text-sm md:text-base text-[#F5F5F5] leading-relaxed mb-5">
              {question.question}
            </p>

            {/* Options — 1-col on mobile, 2×2 grid on iPad+ */}
            <div className="flex flex-col gap-2 md:grid md:grid-cols-2 md:gap-3">
              {optionKeys.map((key) => (
                <OptionButton
                  key={key}
                  optionKey={key}
                  text={question.options[key]}
                  state={
                    hydrated
                      ? getOptionState(key, question.correct, selected)
                      : "unattempted"
                  }
                  onClick={() => handleSelect(key)}
                />
              ))}
            </div>

            {/* Result + action buttons */}
            {answered && (
              <div className="mt-4 flex items-center justify-between gap-3 flex-wrap">
                <p
                  className={`text-sm font-semibold ${
                    isCorrect ? "text-green-400" : "text-red-400"
                  }`}
                >
                  {isCorrect
                    ? "✓ Correct!"
                    : `✗ Incorrect. Correct answer: ${question.correct}`}
                </p>

                <div className="flex items-center gap-2 flex-wrap">
                  {!showExplanation && (
                    <button
                      onClick={() => setShowExplanation(true)}
                      className="text-xs text-[#A0A0A0] border border-[#1E1E1E] rounded-lg px-3 py-2 min-h-[44px] hover:border-[#2E2E2E] transition-colors"
                    >
                      View Explanation ↓
                    </button>
                  )}
                  <Link
                    href={nextHref}
                    className="text-xs text-[#F5F5F5] border border-[#3B82F6] bg-[#3B82F6]/10 rounded-lg px-3 py-2 min-h-[44px] flex items-center hover:bg-[#3B82F6]/20 transition-colors"
                  >
                    {nextLabel}
                  </Link>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* ── Explanation panel — right side on lg:, below on smaller ─────── */}
        {sideBySide && (
          <div className="max-w-[720px] mx-auto lg:max-w-none lg:flex-1 lg:sticky lg:top-6">
            <ExplanationBlock question={question} selected={selected!} />
            <div className="flex justify-end mt-4">
              {nextButton}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
