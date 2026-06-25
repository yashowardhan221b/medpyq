interface Props {
  years: number[];   // all unique years from years_appeared across subtopic questions
  className?: string;
}

export default function FrequencyTimeline({ years, className = "" }: Props) {
  const sorted = Array.from(new Set(years)).sort();
  if (sorted.length === 0) return null;

  return (
    <div className={`flex items-center gap-0 ${className}`}>
      {sorted.map((year, i) => (
        <span key={year} className="flex items-center">
          {/* connecting line between dots */}
          {i > 0 && (
            <span className="inline-block h-px bg-[#3B82F6] opacity-40 mx-1 w-8 sm:w-16" />
          )}
          <span className="flex flex-col items-center gap-0.5">
            <span className="w-2.5 h-2.5 rounded-full bg-[#3B82F6] block" />
            <span className="text-[10px] text-[#A0A0A0] font-mono">{year}</span>
          </span>
        </span>
      ))}
    </div>
  );
}
