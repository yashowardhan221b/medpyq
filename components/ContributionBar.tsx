import { SUBJECT_COLORS } from "@/lib/constants";

interface Props {
  contributions: Record<string, number>;
}

export default function ContributionBar({ contributions }: Props) {
  const entries = Object.entries(contributions)
    .filter(([, pct]) => pct > 0)
    .sort(([, a], [, b]) => b - a);

  if (entries.length === 0) return null;

  return (
    <div className="flex flex-col gap-2">
      {entries.map(([subject, pct]) => {
        const color = SUBJECT_COLORS[subject] ?? "#3B82F6";
        return (
          <div key={subject} className="flex items-center gap-2">
            {/* Bar */}
            <div className="flex-1 h-2 bg-[#1E1E1E] rounded-full overflow-hidden">
              <div
                className="h-full rounded-full"
                style={{ width: `${pct}%`, backgroundColor: color }}
              />
            </div>
            {/* Percentage */}
            <span className="text-xs font-mono text-[#A0A0A0] w-8 text-right shrink-0">
              {pct}%
            </span>
            {/* Subject name */}
            <span className="text-xs text-[#A0A0A0] shrink-0 truncate max-w-[7rem]">
              {subject}
            </span>
          </div>
        );
      })}
    </div>
  );
}
