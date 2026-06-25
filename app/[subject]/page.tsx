import Link from "next/link";
import { notFound } from "next/navigation";
import {
  getSubjects,
  getSubjectMeta,
  getTopics,
  getTopicMeta,
  getQuestions,
  getSubtopics,
} from "@/lib/questions";
import { getAllSubjectParams } from "@/lib/taxonomy";
import { getSubjectColor } from "@/lib/constants";
import TrendBadge from "@/components/TrendBadge";
import ProgressBar from "@/components/ProgressBar";

export function generateStaticParams() {
  return getAllSubjectParams();
}

interface Props {
  params: { subject: string };
}

export default function SubjectPage({ params }: Props) {
  const subject = decodeURIComponent(params.subject);
  const allSubjects = getSubjects();

  if (!allSubjects.includes(subject)) notFound();

  const meta = getSubjectMeta(subject);
  const topics = getTopics(subject);
  const color = getSubjectColor(subject);

  return (
    <div className="py-8">
      {/* Breadcrumb */}
      <nav className="text-xs text-[#555555] mb-6 flex items-center gap-1">
        <Link href="/" className="hover:text-[#A0A0A0] transition-colors">Home</Link>
        <span>&gt;</span>
        <span className="text-[#A0A0A0]">{subject}</span>
      </nav>

      {/* Header */}
      <div className="mb-6">
        <div className="flex items-center gap-3 mb-1">
          <span className="w-1 h-6 rounded-full" style={{ backgroundColor: color }} />
          <h1 className="text-xl md:text-2xl lg:text-[26px] font-semibold text-[#F5F5F5]">{subject}</h1>
        </div>
        <p className="text-xs text-[#555555] pl-4">
          {meta.question_count} questions&nbsp;&nbsp;·&nbsp;&nbsp;{meta.topics.length} topics&nbsp;&nbsp;·&nbsp;&nbsp;{meta.recall_trap_count} recall traps
        </p>
      </div>

      {/* Topic list */}
      <div className="flex flex-col gap-2">
        {topics.map((topic) => {
          const topicMeta = getTopicMeta(subject, topic);
          const allYears = topicMeta.all_years;
          const topicIds = getSubtopics(subject, topic)
            .flatMap((st) => getQuestions(subject, topic, st).map((q) => q.id));

          return (
            <Link
              key={topic}
              href={`/${encodeURIComponent(subject)}/${encodeURIComponent(topic)}`}
              className="flex items-center justify-between gap-3 rounded-lg border border-[#1E1E1E] bg-[#111111] px-4 py-3 min-h-[56px] hover:border-[#2E2E2E] hover:bg-[#161616] transition-colors"
            >
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1.5">
                  <span className="text-sm font-medium text-[#F5F5F5] truncate">{topic}</span>
                  <TrendBadge years_appeared={allYears} />
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-[10px] text-[#555555] shrink-0">
                    {topicMeta.question_count} Q
                  </span>
                  <ProgressBar questionIds={topicIds} color={color} className="flex-1" />
                </div>
              </div>
              <span className="text-[#555555] text-sm shrink-0">›</span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
