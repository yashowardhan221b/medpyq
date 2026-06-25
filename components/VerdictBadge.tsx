// Exact config from CLAUDE.md Component Specifications
const VERDICT_CONFIG = {
  true_subject: {
    icon: "✅",
    label: "TRUE SUBJECT",
    color: "text-green-400 border-green-800 bg-green-950",
  },
  recall_trap: {
    icon: "⚠️",
    label: "RECALL TRAP",
    color: "text-yellow-400 border-yellow-800 bg-yellow-950",
  },
  genuinely_integrated: {
    icon: "🔀",
    label: "GENUINELY INTEGRATED",
    color: "text-orange-400 border-orange-800 bg-orange-950",
  },
} as const;

function buildDescription(
  verdict: Verdict,
  recall: string,
  reasoning: string
): string {
  if (verdict === "true_subject")
    return `Recall and reasoning both point to ${recall}. This question genuinely belongs here.`;
  if (verdict === "recall_trap")
    return `Recall anchor: ${recall}. Reasoning anchor: ${reasoning}. Most students get this right by memory. Few understand the underlying mechanism.`;
  return `No single subject owns this question. Both recall and reasoning require multi-subject understanding.`;
}

type Verdict = keyof typeof VERDICT_CONFIG;

interface Props {
  verdict: Verdict;
  recall_anchor: string;
  reasoning_anchor: string;
  verdict_explanation?: string;
}

export default function VerdictBadge({
  verdict,
  recall_anchor,
  reasoning_anchor,
  verdict_explanation,
}: Props) {
  const cfg = VERDICT_CONFIG[verdict];
  const description =
    verdict_explanation ?? buildDescription(verdict, recall_anchor, reasoning_anchor);

  return (
    <div className={`rounded-lg border p-3 ${cfg.color}`}>
      <p className="font-mono font-bold text-xs mb-1">
        {cfg.icon}&nbsp;&nbsp;{cfg.label}
      </p>
      <p className="text-xs leading-relaxed opacity-90">{description}</p>
    </div>
  );
}
