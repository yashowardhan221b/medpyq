import {
  getAllQuestions,
  getSubjects,
  getTopics,
  getSubtopics,
  getQuestions,
} from "./questions";
import { trendScore, getTrendBadge, type TrendBadge } from "./scoring";

// ─── Types ─────────────────────────────────────────────────────────────────────

export type SubjectTaxonomy = Record<
  string,
  Record<string, Record<string, string[]>>
>;

export interface SubtopicSummary {
  question_ids: string[];
  question_count: number;
  all_years: number[];
  trend_score: number;
  trend_badge: TrendBadge;
  verdict_breakdown: {
    true_subject: number;
    recall_trap: number;
    genuinely_integrated: number;
  };
}

export interface TopicSummary {
  question_count: number;
  recall_trap_count: number;
  all_years: number[];
  trend_score: number;
  trend_badge: TrendBadge;
  subtopics: Record<string, SubtopicSummary>;
}

export interface SubjectSummary {
  question_count: number;
  recall_trap_count: number;
  topic_count: number;
  topics: Record<string, TopicSummary>;
}

export type FullTaxonomy = Record<string, SubjectSummary>;

// ─── Raw taxonomy: subject → topic → subtopic → question IDs ──────────────────
// Used for navigation and static params generation.

export function buildTaxonomy(): SubjectTaxonomy {
  const taxonomy: SubjectTaxonomy = {};
  for (const subject of getSubjects()) {
    taxonomy[subject] = {};
    for (const topic of getTopics(subject)) {
      taxonomy[subject][topic] = {};
      for (const subtopic of getSubtopics(subject, topic)) {
        taxonomy[subject][topic][subtopic] = getQuestions(
          subject,
          topic,
          subtopic
        ).map((q) => q.id);
      }
    }
  }
  return taxonomy;
}

// ─── Rich taxonomy: includes pre-computed scores and counts ───────────────────
// Used by Subject / Topic pages to render stats without re-scanning questions.

export function buildFullTaxonomy(): FullTaxonomy {
  const full: FullTaxonomy = {};

  for (const subject of getSubjects()) {
    const topicsMap: Record<string, TopicSummary> = {};
    let subjectTotal = 0;
    let subjectTraps = 0;

    for (const topic of getTopics(subject)) {
      const subtopicsMap: Record<string, SubtopicSummary> = {};
      let topicTotal = 0;
      let topicTraps = 0;
      const topicYears: number[] = [];

      for (const subtopic of getSubtopics(subject, topic)) {
        const qs = getQuestions(subject, topic, subtopic);
        const allYears = Array.from(
          new Set(qs.flatMap((q) => q.years_appeared))
        ).sort();
        const score = trendScore(allYears);

        const summary: SubtopicSummary = {
          question_ids: qs.map((q) => q.id),
          question_count: qs.length,
          all_years: allYears,
          trend_score: score,
          trend_badge: getTrendBadge(score),
          verdict_breakdown: {
            true_subject: qs.filter((q) => q.verdict === "true_subject").length,
            recall_trap: qs.filter((q) => q.verdict === "recall_trap").length,
            genuinely_integrated: qs.filter(
              (q) => q.verdict === "genuinely_integrated"
            ).length,
          },
        };

        subtopicsMap[subtopic] = summary;
        topicTotal += qs.length;
        topicTraps += summary.verdict_breakdown.recall_trap;
        topicYears.push(...allYears);
      }

      const dedupedTopicYears = Array.from(new Set(topicYears)).sort();
      const topicScore = trendScore(dedupedTopicYears);

      topicsMap[topic] = {
        question_count: topicTotal,
        recall_trap_count: topicTraps,
        all_years: dedupedTopicYears,
        trend_score: topicScore,
        trend_badge: getTrendBadge(topicScore),
        subtopics: subtopicsMap,
      };

      subjectTotal += topicTotal;
      subjectTraps += topicTraps;
    }

    full[subject] = {
      question_count: subjectTotal,
      recall_trap_count: subjectTraps,
      topic_count: Object.keys(topicsMap).length,
      topics: topicsMap,
    };
  }

  return full;
}

// ─── Static params helpers (for Next.js generateStaticParams) ─────────────────

export function getAllSubjectParams(): Array<{ subject: string }> {
  return getSubjects().map((s) => ({ subject: encodeURIComponent(s) }));
}

export function getAllTopicParams(): Array<{
  subject: string;
  topic: string;
}> {
  return getSubjects().flatMap((s) =>
    getTopics(s).map((t) => ({
      subject: encodeURIComponent(s),
      topic: encodeURIComponent(t),
    }))
  );
}

export function getAllSubtopicParams(): Array<{
  subject: string;
  topic: string;
  subtopic: string;
}> {
  return getSubjects().flatMap((s) =>
    getTopics(s).flatMap((t) =>
      getSubtopics(s, t).map((st) => ({
        subject: encodeURIComponent(s),
        topic: encodeURIComponent(t),
        subtopic: encodeURIComponent(st),
      }))
    )
  );
}

export function getAllQuestionParams(): Array<{
  subject: string;
  topic: string;
  subtopic: string;
  id: string;
}> {
  return getAllQuestions().map((q) => ({
    subject: encodeURIComponent(q.subject),
    topic: encodeURIComponent(q.topic),
    subtopic: encodeURIComponent(q.subtopic),
    id: q.id,
  }));
}
