import { getTrendBadge, trendScore } from "@/lib/scoring";

interface Props {
  years_appeared: number[];
  className?: string;
}

export default function TrendBadge({ years_appeared, className = "" }: Props) {
  const score = trendScore(years_appeared);
  const badge = getTrendBadge(score);

  if (!badge) return null;

  if (badge === "high_yield") {
    return (
      <span
        className={`inline-flex items-center gap-1 text-xs font-medium px-2 py-0.5 rounded-full bg-orange-950 text-orange-400 border border-orange-800 ${className}`}
      >
        🔥 High Yield
      </span>
    );
  }

  return (
    <span
      className={`inline-flex items-center gap-1 text-xs font-medium px-2 py-0.5 rounded-full bg-blue-950 text-blue-400 border border-blue-800 ${className}`}
    >
      ⚡ Active
    </span>
  );
}
