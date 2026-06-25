import Link from "next/link";
import { notFound } from "next/navigation";
import {
  getSubjects,
  getTopics,
  getSubtopics,
  getSubtopicMeta,
  getTopicMeta,
} from "@/lib/questions";
import { getAllTopicParams } from "@/lib/taxonomy";
import { getSubjectColor } from "@/lib/constants";

export function generateStaticParams() {
  return getAllTopicParams();
}

interface Props {
  params: { subject: string; topic: string };
}

const VERDICT_DOTS = {
  true_subject:        { color: "bg-green-500",  title: "True Subject" },
  recall_trap:         { color: "bg-yellow-500", title: "Recall Trap" },
  genuinely_integrated:{ color: "bg-orange-500", title: "Genuinely Integrated" },
};

export default function TopicPage({ params }: Props) {
  const subject = decodeURIComponent(params.subject);
  const topic   = decodeURIComponent(params.topic);

  if (!getSubjects().includes(subject)) notFound();
  if (!getTopics(subject).includes(topic)) notFound();

  const topicMeta = getTopicMeta(subject, topic);
  const subtopics = getSubtopics(subject, topic);
  const color = getSubjectColor(subject);

  return (
    <div className="py-8">
      {/* Breadcrumb */}
      <nav className="text-xs text-[#555555] mb-6 flex items-center gap-1 flex-wrap">
        <Link href="/" className="hover:text-[#A0A0A0] transition-colors">Home</Link>
        <span>&gt;</span>
        <Link href={`/${encodeURIComponent(subject)}`} className="hover:text-[#A0A0A0] transition-colors truncate max-w-[80px] md:max-w-none">
          {subject}
        </Link>
        <span>&gt;</span>
        <span className="text-[#A0A0A0] truncate max-w-[100px] md:max-w-none">{topic}</span>
      </nav>

      {/* Header */}
      <div className="mb-6">
        <h1 className="text-xl md:text-2xl lg:text-[26px] font-semibold text-[#F5F5F5] mb-1">{topic}</h1>
        <p className="text-xs text-[#555555]">
          {topicMeta.question_count} questions&nbsp;&nbsp;·&nbsp;&nbsp;{topicMeta.recall_trap_count} recall traps
        </p>
      </div>

      {/* Verdict dot legend */}
      <div className="flex items-center gap-4 mb-5">
        {Object.entries(VERDICT_DOTS).map(([key, cfg]) => (
          <span key={key} className="flex items-center gap-1.5 text-[10px] text-[#555555]">
            <span className={`w-2 h-2 rounded-full ${cfg.color}`} />
            {cfg.title}
          </span>
        ))}
      </div>

      {/* Subtopic grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
        {subtopics.map((subtopic) => {
          const stMeta = getSubtopicMeta(subject, topic, subtopic);
          const href = `/${encodeURIComponent(subject)}/${encodeURIComponent(topic)}/${encodeURIComponent(subtopic)}`;

          return (
            <Link
              key={subtopic}
              href={href}
              className="block rounded-lg border border-[#1E1E1E] bg-[#111111] p-4 hover:border-[#2E2E2E] hover:bg-[#161616] transition-colors"
            >
              {/* Subtopic name */}
              <h3 className="text-sm font-medium text-[#F5F5F5] mb-2 leading-tight line-clamp-2">
                {subtopic}
              </h3>

              {/* Question count + frequency */}
              <div className="flex items-center gap-2 mb-3">
                <span className="text-[10px] text-[#555555]">
                  {stMeta.question_count} Q
                </span>
                <span className="text-[10px] text-[#555555]">·</span>
                <span className="text-[10px]" style={{ color }}>
                  {stMeta.frequency_score}× asked
                </span>
              </div>

              {/* Verdict breakdown dots */}
              <div className="flex items-center gap-1.5">
                {stMeta.verdict_breakdown.true_subject > 0 && (
                  <span
                    className="flex items-center justify-center w-5 h-5 rounded-full bg-green-950 border border-green-900 text-[9px] text-green-400 font-mono font-bold"
                    title={`${stMeta.verdict_breakdown.true_subject} True Subject`}
                  >
                    {stMeta.verdict_breakdown.true_subject}
                  </span>
                )}
                {stMeta.verdict_breakdown.recall_trap > 0 && (
                  <span
                    className="flex items-center justify-center w-5 h-5 rounded-full bg-yellow-950 border border-yellow-900 text-[9px] text-yellow-400 font-mono font-bold"
                    title={`${stMeta.verdict_breakdown.recall_trap} Recall Trap`}
                  >
                    {stMeta.verdict_breakdown.recall_trap}
                  </span>
                )}
                {stMeta.verdict_breakdown.genuinely_integrated > 0 && (
                  <span
                    className="flex items-center justify-center w-5 h-5 rounded-full bg-orange-950 border border-orange-900 text-[9px] text-orange-400 font-mono font-bold"
                    title={`${stMeta.verdict_breakdown.genuinely_integrated} Genuinely Integrated`}
                  >
                    {stMeta.verdict_breakdown.genuinely_integrated}
                  </span>
                )}
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
