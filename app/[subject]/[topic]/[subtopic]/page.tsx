import Link from "next/link";
import { notFound } from "next/navigation";
import {
  getSubjects,
  getTopics,
  getSubtopics,
  getQuestions,
  getSubtopicMeta,
} from "@/lib/questions";
import { getAllSubtopicParams } from "@/lib/taxonomy";
import { getSubjectColor } from "@/lib/constants";
import { trendScore } from "@/lib/scoring";
import TrendBadge from "@/components/TrendBadge";
import FrequencyTimeline from "@/components/FrequencyTimeline";
import ProgressBar from "@/components/ProgressBar";
import SubtopicQuestionList from "@/components/SubtopicQuestionList";

export function generateStaticParams() {
  return getAllSubtopicParams();
}

interface Props {
  params: { subject: string; topic: string; subtopic: string };
}

export default function SubtopicPage({ params }: Props) {
  const subject  = decodeURIComponent(params.subject);
  const topic    = decodeURIComponent(params.topic);
  const subtopic = decodeURIComponent(params.subtopic);

  if (!getSubjects().includes(subject)) notFound();
  if (!getTopics(subject).includes(topic)) notFound();
  if (!getSubtopics(subject, topic).includes(subtopic)) notFound();

  const questions = getQuestions(subject, topic, subtopic);
  const meta = getSubtopicMeta(subject, topic, subtopic);
  const color = getSubjectColor(subject);

  // All unique years across this subtopic's questions_appeared arrays
  const timelineYears = Array.from(
    new Set(questions.flatMap((q) => q.years_appeared))
  ).sort();

  const trend = trendScore(timelineYears);

  // Serialisable rows for the client component (strip everything not needed)
  const rows = questions.map((q) => ({
    id: q.id,
    exam: q.exam,
    year: q.year,
    session: q.session,
    difficulty: q.difficulty,
    subject: q.subject,
    topic: q.topic,
    subtopic: q.subtopic,
  }));

  const verdictCounts = meta.verdict_breakdown;

  return (
    <div className="py-8">
      {/* Breadcrumb */}
      <nav className="text-xs text-[#555555] mb-6 flex items-center gap-1 flex-wrap">
        <Link href="/" className="hover:text-[#A0A0A0] transition-colors">Home</Link>
        <span>&gt;</span>
        <Link href={`/${encodeURIComponent(subject)}`} className="hover:text-[#A0A0A0] transition-colors truncate max-w-[60px] md:max-w-none">
          {subject}
        </Link>
        <span>&gt;</span>
        <Link href={`/${encodeURIComponent(subject)}/${encodeURIComponent(topic)}`} className="hover:text-[#A0A0A0] transition-colors truncate max-w-[70px] md:max-w-none">
          {topic}
        </Link>
        <span>&gt;</span>
        <span className="text-[#A0A0A0] truncate max-w-[80px] md:max-w-none">{subtopic}</span>
      </nav>

      {/* Header */}
      <div className="mb-5">
        <div className="flex items-start justify-between gap-2 mb-2">
          <h1 className="text-xl md:text-2xl lg:text-[26px] font-semibold text-[#F5F5F5] leading-tight">{subtopic}</h1>
          <TrendBadge years_appeared={timelineYears} className="shrink-0 mt-0.5" />
        </div>

        {/* Stats row */}
        <div className="flex items-center gap-3 text-[10px] text-[#555555] mb-3 flex-wrap">
          <span>{meta.question_count} questions</span>
          <span>·</span>
          <span>{meta.frequency_score}× asked</span>
          {trend > 0 && (
            <>
              <span>·</span>
              <span style={{ color }}>trend {trend}</span>
            </>
          )}
        </div>

        {/* Verdict summary pills */}
        <div className="flex items-center gap-2 flex-wrap mb-4">
          {verdictCounts.true_subject > 0 && (
            <span className="text-[10px] px-2 py-0.5 rounded-full bg-green-950 border border-green-900 text-green-400">
              ✅ {verdictCounts.true_subject} true subject
            </span>
          )}
          {verdictCounts.recall_trap > 0 && (
            <span className="text-[10px] px-2 py-0.5 rounded-full bg-yellow-950 border border-yellow-900 text-yellow-400">
              ⚠️ {verdictCounts.recall_trap} recall trap
            </span>
          )}
          {verdictCounts.genuinely_integrated > 0 && (
            <span className="text-[10px] px-2 py-0.5 rounded-full bg-orange-950 border border-orange-900 text-orange-400">
              🔀 {verdictCounts.genuinely_integrated} integrated
            </span>
          )}
        </div>

        {/* Progress bar */}
        <ProgressBar
          questionIds={meta.question_ids}
          color={color}
          showLabel
          className="mb-5"
        />
      </div>

      {/* Frequency timeline */}
      {timelineYears.length > 0 && (
        <div className="mb-6 rounded-lg border border-[#1E1E1E] bg-[#111111] p-4">
          <p className="text-[10px] text-[#555555] mb-3 uppercase tracking-widest">Asked in</p>
          <FrequencyTimeline years={timelineYears} />
        </div>
      )}

      {/* Revision mode link */}
      <div className="flex justify-end mb-4">
        <Link
          href={`/revision?subject=${encodeURIComponent(subject)}&topic=${encodeURIComponent(topic)}&subtopic=${encodeURIComponent(subtopic)}`}
          className="text-xs text-[#3B82F6] border border-[#1E1E1E] rounded-lg px-3 py-1.5 hover:border-[#3B82F6]/40 transition-colors"
        >
          ⚡ Revision mode
        </Link>
      </div>

      {/* Question list */}
      <SubtopicQuestionList questions={rows} />
    </div>
  );
}
