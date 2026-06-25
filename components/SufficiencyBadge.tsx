import { sufficiency } from "@/lib/scoring";

interface Props {
  contributions: Record<string, number>;
}

const VERDICT_STYLES = {
  sufficient:  "text-blue-400 border-blue-900 bg-blue-950",
  dominant:    "text-purple-400 border-purple-900 bg-purple-950",
  integrated:  "text-orange-400 border-orange-900 bg-orange-950",
};

export default function SufficiencyBadge({ contributions }: Props) {
  const result = sufficiency(contributions);
  return (
    <p
      className={`text-xs px-2 py-1 rounded border inline-block ${VERDICT_STYLES[result.verdict]}`}
    >
      {result.label}
    </p>
  );
}
