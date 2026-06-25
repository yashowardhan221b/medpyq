"use client";

import { useEffect, useState } from "react";
import { getSubtopicProgress } from "@/lib/progress";

interface Props {
  questionIds: string[];
  color?: string;
  showLabel?: boolean;
  className?: string;
}

export default function ProgressBar({
  questionIds,
  color = "#3B82F6",
  showLabel = false,
  className = "",
}: Props) {
  const [progress, setProgress] = useState({ attempted: 0, total: questionIds.length, percent: 0 });

  useEffect(() => {
    setProgress(getSubtopicProgress(questionIds));
  }, [questionIds]);

  return (
    <div className={`w-full ${className}`}>
      <div className="w-full h-1 bg-[#1E1E1E] rounded-full overflow-hidden">
        <div
          className="h-full rounded-full transition-all duration-300"
          style={{
            width: `${progress.percent}%`,
            backgroundColor: color,
          }}
        />
      </div>
      {showLabel && (
        <p className="text-[10px] text-[#555555] mt-1">
          {progress.attempted}/{progress.total} attempted
        </p>
      )}
    </div>
  );
}
