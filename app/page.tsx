import Link from "next/link";
import { getSubjects, getSubjectMeta, getAllQuestions } from "@/lib/questions";
import { getSubjectColor } from "@/lib/constants";
import ProgressBar from "@/components/ProgressBar";

export default function HomePage() {
  const subjects = getSubjects();
  const totalQuestions = getAllQuestions().length;

  return (
    <div className="py-8">
      {/* Header */}
      <h1 className="text-2xl md:text-[24px] lg:text-[26px] font-semibold text-[#F5F5F5] mb-1">MedPYQ</h1>
      <p className="text-[#A0A0A0] text-sm mb-2">
        NEET PG &amp; INI-CET Previous Year Questions
      </p>
      <p className="text-xs text-[#555555] mb-8">{totalQuestions} questions across {subjects.length} subjects</p>

      {/* Subject grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
        {subjects.map((subject) => {
          const meta = getSubjectMeta(subject);
          const color = getSubjectColor(subject);
          const href = `/${encodeURIComponent(subject)}`;
          const allIds = getAllQuestions()
            .filter((q) => q.subject === subject)
            .map((q) => q.id);

          return (
            <Link
              key={subject}
              href={href}
              className="block rounded-lg border border-[#1E1E1E] bg-[#111111] p-4 hover:border-[#2E2E2E] hover:bg-[#161616] transition-colors overflow-hidden relative"
            >
              {/* colored left accent bar */}
              <span
                className="absolute left-0 top-0 bottom-0 w-1 rounded-l-lg"
                style={{ backgroundColor: color }}
              />

              <div className="pl-2">
                <h2 className="text-sm font-semibold text-[#F5F5F5] mb-1 leading-tight">
                  {subject}
                </h2>
                <p className="text-[10px] text-[#555555] mb-2 leading-relaxed">
                  {meta.question_count} Q&nbsp;&nbsp;·&nbsp;&nbsp;{meta.topics.length} topics
                </p>
                {meta.recall_trap_count > 0 && (
                  <p className="text-[10px] text-[#F59E0B] mb-2">
                    ⚠️ {meta.recall_trap_count} recall traps
                  </p>
                )}
                <ProgressBar
                  questionIds={allIds}
                  color={color}
                  showLabel={false}
                />
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
