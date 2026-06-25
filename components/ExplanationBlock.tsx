import ContributionBar from "@/components/ContributionBar";
import SufficiencyBadge from "@/components/SufficiencyBadge";
import VerdictBadge from "@/components/VerdictBadge";
import type { Question, OptionKey } from "@/lib/questions";

interface Props {
  question: Question;
  selected: string;
}

const DIVIDER = <div className="border-t border-[#1E1E1E] my-4" />;

export default function ExplanationBlock({ question, selected }: Props) {
  const correctKey = question.correct as OptionKey;
  const correctText = question.options[correctKey];

  // Wrong options = all except the correct one
  const wrongKeys = (Object.keys(question.options) as OptionKey[]).filter(
    (k) => k !== correctKey
  );

  // Years excluding current year (for "Also asked" line)
  const otherYears = question.years_appeared
    .filter((y) => y !== question.year)
    .sort();

  return (
    <div className="mt-4 rounded-lg border border-[#1E1E1E] bg-[#111111] p-4">
      {/* Header */}
      <p className="text-[10px] font-mono font-bold text-[#555555] uppercase tracking-widest mb-3">
        Explanation
      </p>

      {/* Correct answer label */}
      <p className="text-sm font-semibold text-green-400 mb-3">
        ✓ {correctKey} — {correctText}
      </p>

      {/* Explanation prose */}
      <p className="text-sm text-[#F5F5F5] leading-relaxed mb-4">
        {question.explanation}
      </p>

      {/* Why wrong */}
      {wrongKeys.some((k) => question.why_wrong[k]) && (
        <div className="mb-4">
          <p className="text-[10px] text-[#555555] uppercase tracking-widest mb-2">
            Why others are wrong
          </p>
          <div className="flex flex-col gap-1.5">
            {wrongKeys.map((k) => {
              const reason = question.why_wrong[k];
              if (!reason) return null;
              const isSelected = k === selected && selected !== correctKey;
              return (
                <div key={k} className="flex gap-2 text-xs">
                  <span
                    className={`font-mono shrink-0 font-bold ${
                      isSelected ? "text-red-400" : "text-[#555555]"
                    }`}
                  >
                    {k}:
                  </span>
                  <span className="text-[#A0A0A0] leading-snug">{reason}</span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Pearl */}
      <div className="rounded-lg border border-yellow-900 bg-yellow-950/30 px-3 py-2 mb-4">
        <p className="text-sm text-yellow-400 italic">💡 {question.pearl}</p>
      </div>

      {DIVIDER}

      {/* Subject Contributions */}
      <p className="text-[10px] text-[#555555] uppercase tracking-widest mb-3">
        Subject Contributions
      </p>
      <ContributionBar contributions={question.subjects_contribution} />
      <div className="mt-3">
        <SufficiencyBadge contributions={question.subjects_contribution} />
      </div>

      {DIVIDER}

      {/* Dual-anchor verdict */}
      <VerdictBadge
        verdict={question.verdict}
        recall_anchor={question.recall_anchor}
        reasoning_anchor={question.reasoning_anchor}
        verdict_explanation={question.verdict_explanation}
      />

      {DIVIDER}

      {/* Reference + years */}
      <div className="flex flex-col gap-1">
        <p className="text-xs text-[#555555]">
          📚 {question.reference}
        </p>
        {otherYears.length > 0 && (
          <p className="text-xs text-[#555555]">
            🔁 Also asked: {otherYears.join(", ")}
          </p>
        )}
      </div>
    </div>
  );
}
