import { getAllQuestions, getSubjects } from "@/lib/questions";
import SearchClient, { type SearchQuestion } from "@/components/SearchClient";

export default function SearchPage() {
  // Strip each question to only the fields the client needs.
  // Full questions.json is 1.4 MB; this slim payload is ~326 KB.
  const slim: SearchQuestion[] = getAllQuestions().map((q) => ({
    id:               q.id,
    exam:             q.exam,
    year:             q.year,
    session:          q.session,
    subject:          q.subject,
    topic:            q.topic,
    subtopic:         q.subtopic,
    question:         q.question,
    pearl:            q.pearl,
    difficulty:       q.difficulty,
    verdict:          q.verdict,
    recall_anchor:    q.recall_anchor,
    reasoning_anchor: q.reasoning_anchor,
  }));

  const subjects = getSubjects();
  const exams    = Array.from(new Set(slim.map((q) => q.exam))).sort();
  const years    = Array.from(new Set(slim.map((q) => q.year))).sort();

  return (
    <div className="py-8">
      <h1 className="text-xl md:text-2xl lg:text-[26px] font-semibold text-[#F5F5F5] mb-1">Search</h1>
      <p className="text-[#A0A0A0] text-xs mb-6">
        {slim.length} questions · keyword + filter search
      </p>
      <SearchClient
        questions={slim}
        subjects={subjects}
        exams={exams}
        years={years}
      />
    </div>
  );
}
