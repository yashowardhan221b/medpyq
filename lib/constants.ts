// Subject colors — matches CLAUDE.md design system
export const SUBJECT_COLORS: Record<string, string> = {
  "Medicine":        "#3B82F6",
  "Surgery":         "#F97316",
  "Pathology":       "#8B5CF6",
  "Biochemistry":    "#06B6D4",
  "Pharmacology":    "#EC4899",
  "Pediatrics":      "#10B981",
  "PSM":             "#84CC16",
  "Microbiology":    "#F59E0B",
  "Anatomy":         "#6366F1",
  "Physiology":      "#14B8A6",
  "OB/GYN":          "#F43F5E",
  "Ophthalmology":   "#0EA5E9",
  "ENT":             "#D97706",
  "Psychiatry":      "#7C3AED",
  "Orthopedics":     "#059669",
  "Dermatology":     "#DC2626",
  "Forensic Medicine": "#92400E",
  "Radiology":       "#64748B",
  "Anesthesia":      "#475569",
};

export function getSubjectColor(subject: string): string {
  return SUBJECT_COLORS[subject] ?? "#3B82F6";
}
