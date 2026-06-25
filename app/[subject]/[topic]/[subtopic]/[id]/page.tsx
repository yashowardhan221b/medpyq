import Link from "next/link";
import { notFound } from "next/navigation";
import { getAllQuestionParams } from "@/lib/taxonomy";
import {
  getQuestionById,
  getSubtopicNeighbours,
} from "@/lib/questions";
import QuestionCard from "@/components/QuestionCard";

export function generateStaticParams() {
  return getAllQuestionParams();
}

interface Props {
  params: { subject: string; topic: string; subtopic: string; id: string };
}

export default function QuestionPage({ params }: Props) {
  const subject  = decodeURIComponent(params.subject);
  const topic    = decodeURIComponent(params.topic);
  const subtopic = decodeURIComponent(params.subtopic);
  const id       = params.id;

  const question = getQuestionById(id);
  if (!question) notFound();

  const { prev, next } = getSubtopicNeighbours(subject, topic, subtopic, id);

  return (
    <div className="py-6">
      {/* Breadcrumb */}
      <nav className="text-xs text-[#555555] mb-5 flex items-center gap-1 flex-wrap">
        <Link href="/" className="hover:text-[#A0A0A0] transition-colors">
          Home
        </Link>
        <span>&gt;</span>
        <Link
          href={`/${encodeURIComponent(subject)}`}
          className="hover:text-[#A0A0A0] transition-colors truncate max-w-[60px] md:max-w-none"
        >
          {subject}
        </Link>
        <span>&gt;</span>
        <Link
          href={`/${encodeURIComponent(subject)}/${encodeURIComponent(topic)}`}
          className="hover:text-[#A0A0A0] transition-colors truncate max-w-[70px] md:max-w-none"
        >
          {topic}
        </Link>
        <span>&gt;</span>
        <Link
          href={`/${encodeURIComponent(subject)}/${encodeURIComponent(topic)}/${encodeURIComponent(subtopic)}`}
          className="hover:text-[#A0A0A0] transition-colors truncate max-w-[80px] md:max-w-none"
        >
          {subtopic}
        </Link>
      </nav>

      {/* Prev / Next mini-nav */}
      <div className="flex items-center justify-between mb-4">
        {prev ? (
          <Link
            href={`/${encodeURIComponent(subject)}/${encodeURIComponent(topic)}/${encodeURIComponent(subtopic)}/${prev}`}
            className="text-xs text-[#555555] hover:text-[#A0A0A0] transition-colors"
          >
            ← Prev
          </Link>
        ) : (
          <span />
        )}
        <Link
          href={`/${encodeURIComponent(subject)}/${encodeURIComponent(topic)}/${encodeURIComponent(subtopic)}`}
          className="text-[10px] text-[#555555] hover:text-[#A0A0A0] transition-colors"
        >
          {subtopic}
        </Link>
        {next ? (
          <Link
            href={`/${encodeURIComponent(subject)}/${encodeURIComponent(topic)}/${encodeURIComponent(subtopic)}/${next}`}
            className="text-xs text-[#555555] hover:text-[#A0A0A0] transition-colors"
          >
            Next →
          </Link>
        ) : (
          <span />
        )}
      </div>

      {/* The card handles all interactivity */}
      <QuestionCard
        question={question}
        nextId={next}
        prevId={prev}
        subtopicName={subtopic}
      />
    </div>
  );
}
