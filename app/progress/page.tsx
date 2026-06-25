import { getAllQuestions, getSubjects } from "@/lib/questions";
import ProgressClient, { type SubjectMeta } from "@/components/ProgressClient";

export default function ProgressPage() {
  const all = getAllQuestions();

  // Build per-subject metadata at build time — only id + verdict needed client-side
  const subjectMeta: SubjectMeta[] = getSubjects().map((subject) => {
    const sq = all.filter((q) => q.subject === subject);
    return {
      subject,
      questions: sq.map((q) => ({ id: q.id, verdict: q.verdict })),
      total: sq.length,
      traps: sq.filter((q) => q.verdict === "recall_trap").length,
    };
  });

  const totalQuestions = all.length;
  const totalTraps = all.filter((q) => q.verdict === "recall_trap").length;

  return (
    <ProgressClient
      subjectMeta={subjectMeta}
      totalQuestions={totalQuestions}
      totalTraps={totalTraps}
    />
  );
}
