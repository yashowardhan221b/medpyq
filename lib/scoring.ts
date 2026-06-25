// ─── Types ─────────────────────────────────────────────────────────────────────

export type TrendBadge = "high_yield" | "active" | null;

export interface SufficiencyResult {
  label: string;
  verdict: "sufficient" | "dominant" | "integrated";
}

// ─── Year weights (from CLAUDE.md spec) ───────────────────────────────────────
// Pre-2021 = 0 weight. Recent exams weighted higher to surface active topics.

const YEAR_WEIGHTS: Record<number, number> = {
  2025: 5,
  2024: 4,
  2023: 3,
  2022: 2,
  2021: 1,
};

// ─── Frequency score ───────────────────────────────────────────────────────────
// Count of distinct exam appearances. Raw signal of how often a concept appears.

export function frequencyScore(years_appeared: number[]): number {
  return years_appeared.length;
}

// ─── Trend score ───────────────────────────────────────────────────────────────
// Weighted sum — surfaces topics that are still being actively tested.
// Thresholds: >= 12 → 🔥 High Yield  |  6–11 → ⚡ Active  |  < 6 → no badge

export function trendScore(years_appeared: number[]): number {
  return years_appeared.reduce(
    (sum, y) => sum + (YEAR_WEIGHTS[y] ?? 0),
    0
  );
}

export function getTrendBadge(score: number): TrendBadge {
  if (score >= 12) return "high_yield";
  if (score >= 6)  return "active";
  return null;
}

// ─── Convenience: compute both scores from a years_appeared array ──────────────

export function computeScores(years_appeared: number[]): {
  frequency: number;
  trend: number;
  badge: TrendBadge;
} {
  const frequency = frequencyScore(years_appeared);
  const trend = trendScore(years_appeared);
  return { frequency, trend, badge: getTrendBadge(trend) };
}

// ─── Answer sufficiency ────────────────────────────────────────────────────────
// Tells students how much cross-subject understanding is needed.
// Based on the subjects_contribution percentages per question.

export function sufficiency(
  contributions: Record<string, number>
): SufficiencyResult {
  const sorted = Object.entries(contributions).sort((a, b) => b[1] - a[1]);

  if (sorted.length === 0) {
    return { label: "Subject data unavailable", verdict: "integrated" };
  }

  const [top1Name, top1] = sorted[0];
  const top2 = top1 + (sorted[1]?.[1] ?? 0);

  if (top1 >= 70) {
    return {
      label: `${top1Name} knowledge alone likely sufficient`,
      verdict: "sufficient",
    };
  }
  if (top2 >= 80) {
    return {
      label: "Dual-subject understanding required",
      verdict: "dominant",
    };
  }
  return {
    label: "Integrated multi-subject understanding required",
    verdict: "integrated",
  };
}
