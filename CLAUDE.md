# MedPYQ — CLAUDE.md
> Version 5.0 — Final. This is the single source of truth.
> Read this entire file before writing a single line of code.
> Built for a final-year med student. Zero budget. 14 days. Claude Code + Cursor.

---

## What This Is

A free, topic-wise interactive revision platform for NEET PG and INI-CET previous year questions.

The core loop:
```
Pick Subject → Pick Topic → Pick Subtopic → Attempt Questions → Get Instant Feedback → Read Explanation → Move On
```

The core insight:
> Medicine is so vast it can answer almost any question from recall alone — which masks which foundational subject actually owns the concept. MedPYQ fixes this with the Dual-Anchor Recall Trap System.

---

## Hard Constraints

- Zero budget. Free tools only.
- No backend. No server. No database.
- No login. No auth. Open access, no friction.
- JSON files are the entire data layer.
- localStorage tracks all user progress.
- Deployed on Vercel free tier.
- Ships in 14 days. Only build what's in this file.

---

## Tech Stack

| Layer | Tool | Cost |
|---|---|---|
| Framework | Next.js 14 (App Router) | Free |
| Styling | Tailwind CSS | Free |
| Components | shadcn/ui | Free |
| Data | /data/questions.json | Free |
| Progress | localStorage | Free |
| Hosting | Vercel | Free |
| Domain | medpyq.vercel.app | Free |

No exceptions in v1.

---

## The Dual-Anchor Recall Trap System

This is the most important feature. It is what makes MedPYQ different from every other PYQ platform.

### The Problem

Medicine as a subject creates a systematic bias. Almost any question in any subject can be answered by a student who has read Harrison's thoroughly enough. This masks the real intellectual owner of the concept. Students get questions right for the wrong reason and never know it.

### The Fix: Two Anchors Per Question

Every question gets two tags:

**Recall Anchor** — Which textbook states the answer directly? Which subject would you open first to look it up?

**Reasoning Anchor** — Which subject's foundational concepts let you *derive* the answer from first principles, without memorizing the answer?

### The Three Verdicts

When the two anchors are evaluated together, every question receives one of three verdicts:

**✅ True Subject**
Recall anchor and reasoning anchor point to the same subject.
The question genuinely belongs to where it's filed.
Example: A Pharmacology question about beta-blocker mechanism. Harrison's gives the answer (recall = Medicine) but Pharmacology principles derive it (reasoning = Pharmacology)... wait, both point to Pharmacology. True Subject.

**⚠️ Recall Trap**
Recall anchor and reasoning anchor point to *different* subjects.
The question looks like one subject on the surface but is owned by another underneath.
Example: Wilson Disease. Recall anchor = Medicine (Harrison's states the answer). Reasoning anchor = Biochemistry (copper metabolism from first principles). A student who memorized Harrison's gets it right. A student who understood ATP7B and ceruloplasmin synthesis gets it right *for the right reason*. The Medicine student doesn't know what they don't know.

**🔀 Genuinely Integrated**
No single subject dominates either anchor. Multiple subjects are genuinely required both to recall and to reason through the answer. Neither anchor can be satisfied by one subject alone.
Example: A question about the pharmacokinetics of a drug used in a condition with a specific pathological mechanism affecting drug absorption. Pharmacology + Pathology + Physiology all required.

### How to Assign Verdicts (The Three Questions)

Ask yourself these three questions for every question you enter:

1. **Which textbook do I open first to find the answer?** → This is the Recall Anchor.
2. **If I had never read that textbook, which subject's foundational concepts would let me reason to the answer?** → This is the Reasoning Anchor.
3. **Do they point to the same subject?**
   - Yes → True Subject
   - No → Recall Trap
   - Neither anchor clearly dominates, multiple subjects genuinely required → Genuinely Integrated

This takes 30 seconds per question once the explanation is written. It is a judgment call. Make it confidently. Imperfect tags are more useful than no tags.

---

## Navigation Architecture

### The Four-Level Hierarchy

```
Level 1: Subject       e.g. Medicine
Level 2: Topic         e.g. Gastroenterology
Level 3: Subtopic      e.g. Wilson Disease
Level 4: Question      e.g. INI-CET May 2025 Q73
```

### The Primary Subject Rule

Every question lives in exactly one navigation home. This is its Primary Subject.

**Rule:** Primary Subject = the subject whose standard textbook a student would open *first* to answer this question.

This is for navigation only. It does not mean the question belongs exclusively to that subject intellectually. The contribution percentages and dual-anchor verdict handle intellectual ownership separately.

**Examples:**
- Wilson Disease question → Medicine (student goes to Harrison's first)
- Histology slide of glomerulonephritis → Pathology (student goes to Robbins first)
- Drug causing lupus-like syndrome → Pharmacology (student goes to KD Tripathi first)
- Dermatome of lateral thigh → Anatomy (student goes to BD Chaurasia first)

When genuinely ambiguous, ask: *where would a student go looking for this in their PG prep?* That's the primary subject.

### The SUBJECT_TAXONOMY Registry

This is the tree object that defines the navigation structure. Every question registers itself as a leaf node here.

```typescript
const SUBJECT_TAXONOMY = {
  "Medicine": {
    "Gastroenterology": {
      "Wilson Disease": ["q001", "q002", "q003", "q004"],
      "Portal Hypertension": ["q005", "q006", "q007"],
      "Hepatic Encephalopathy": ["q008", "q009"],
    },
    "Respiratory": {
      "ARDS": ["q010", "q011"],
      "Sarcoidosis": ["q012", "q013", "q014"],
    },
    // ... more topics
  },
  "Pathology": {
    "General Pathology": {
      "Amyloidosis": ["q020", "q021"],
      "Granulomatous Inflammation": ["q022"],
    },
    // ... more topics
  },
  // ... more subjects
}
```

This object is the single source of navigation truth. The pages are generated from it. The search indexes it. The progress tracker reads it.

---

## Question JSON Schema

All questions live in `/data/questions.json` as a flat array.

```json
[
  {
    "id": "q001",

    "exam": "INI-CET",
    "year": 2025,
    "session": "May",
    "question_number": 73,

    "subject": "Medicine",
    "topic": "Gastroenterology",
    "subtopic": "Wilson Disease",

    "question": "A 16-year-old presents with liver disease, neuropsychiatric symptoms, and golden-brown rings at the corneal periphery. Serum ceruloplasmin is 8 mg/dL. What is the most likely diagnosis?",

    "options": {
      "A": "Haemochromatosis",
      "B": "Wilson disease",
      "C": "Primary biliary cholangitis",
      "D": "Alpha-1 antitrypsin deficiency"
    },
    "correct": "B",

    "explanation": "Wilson disease is an autosomal recessive disorder of copper metabolism caused by mutations in ATP7B, a copper-transporting ATPase. Failure of hepatic copper excretion leads to accumulation in liver, brain, and cornea.",
    "pearl": "Low ceruloplasmin + Kayser-Fleischer rings = Wilson disease until proven otherwise.",
    "why_wrong": {
      "A": "Haemochromatosis involves iron overload, not copper. Ceruloplasmin is normal.",
      "C": "Primary biliary cholangitis affects middle-aged women; AMA positive. No KF rings.",
      "D": "Alpha-1 antitrypsin deficiency causes liver and lung disease but no KF rings or copper accumulation."
    },

    "subjects_contribution": {
      "Medicine": 60,
      "Biochemistry": 30,
      "Pathology": 10
    },

    "recall_anchor": "Medicine",
    "reasoning_anchor": "Biochemistry",
    "verdict": "recall_trap",

    "reference": "Harrison's Principles of Internal Medicine — Wilson Disease",
    "years_appeared": [2019, 2021, 2023, 2025],
    "difficulty": "Medium",
    "tags": ["high-yield", "frequently-repeated"]
  }
]
```

### Field Reference

| Field | Type | Required | Notes |
|---|---|---|---|
| id | string | ✅ | Unique. Format: "q001", "q002"... |
| exam | string | ✅ | "NEET_PG" or "INI_CET" |
| year | number | ✅ | e.g. 2025 |
| session | string | ✅ | "May", "November", "January", "June", null |
| question_number | number | ❌ | Original paper question number if known |
| subject | string | ✅ | Navigation home. One subject only. |
| topic | string | ✅ | Level 2 of hierarchy |
| subtopic | string | ✅ | Level 3 of hierarchy |
| question | string | ✅ | Full question text |
| options | object | ✅ | Keys: A, B, C, D |
| correct | string | ✅ | "A", "B", "C", or "D" |
| explanation | string | ✅ | Mechanism-based. 2–5 sentences. |
| pearl | string | ✅ | ≤20 words. Directly testable. |
| why_wrong | object | ✅ | One sentence per wrong option |
| subjects_contribution | object | ✅ | All values must sum to exactly 100 |
| recall_anchor | string | ✅ | Subject whose textbook states the answer |
| reasoning_anchor | string | ✅ | Subject whose concepts derive the answer |
| verdict | string | ✅ | "true_subject", "recall_trap", "genuinely_integrated" |
| reference | string | ✅ | Textbook + chapter |
| years_appeared | number[] | ✅ | All years this concept was asked |
| difficulty | string | ✅ | "Easy", "Medium", "Hard" |
| tags | string[] | ❌ | e.g. ["high-yield", "frequently-repeated"] |

---

## Scoring Logic

### Frequency Score
```typescript
// Count of distinct exam appearances
function frequencyScore(years_appeared: number[]): number {
  return years_appeared.length;
}
```

### Trend Score
```typescript
// Weight recent years higher to surface active topics
const YEAR_WEIGHTS: Record<number, number> = {
  2025: 5,
  2024: 4,
  2023: 3,
  2022: 2,
  2021: 1,
  // Pre-2021 = 0 weight
};

function trendScore(years_appeared: number[]): number {
  return years_appeared.reduce((sum, y) => sum + (YEAR_WEIGHTS[y] ?? 0), 0);
}

// Thresholds for UI badges
// trendScore >= 12 → 🔥 High Yield
// trendScore 6–11 → ⚡ Active
// trendScore < 6  → no badge
```

### Answer Sufficiency
```typescript
function sufficiency(contributions: Record<string, number>): {
  label: string;
  verdict: "sufficient" | "dominant" | "integrated";
} {
  const sorted = Object.entries(contributions).sort((a, b) => b[1] - a[1]);
  const top1 = sorted[0][1];
  const top1Name = sorted[0][0];
  const top2 = top1 + (sorted[1]?.[1] ?? 0);

  if (top1 >= 70) return {
    label: `${top1Name} knowledge alone likely sufficient`,
    verdict: "sufficient"
  };
  if (top2 >= 80) return {
    label: "Dual-subject understanding required",
    verdict: "dominant"
  };
  return {
    label: "Integrated multi-subject understanding required",
    verdict: "integrated"
  };
}
```

---

## Data Helper Functions (`/lib/questions.ts`)

```typescript
import questions from '@/data/questions.json';

// Navigation helpers
export function getSubjects(): string[] {
  return [...new Set(questions.map(q => q.subject))].sort();
}

export function getTopics(subject: string): string[] {
  return [...new Set(
    questions.filter(q => q.subject === subject).map(q => q.topic)
  )].sort();
}

export function getSubtopics(subject: string, topic: string): string[] {
  return [...new Set(
    questions
      .filter(q => q.subject === subject && q.topic === topic)
      .map(q => q.subtopic)
  )].sort();
}

export function getQuestions(subject: string, topic: string, subtopic: string) {
  return questions
    .filter(q => q.subject === subject && q.topic === topic && q.subtopic === subtopic)
    .sort((a, b) => b.year - a.year); // newest first
}

// Subtopic metadata
export function getSubtopicMeta(subject: string, topic: string, subtopic: string) {
  const qs = getQuestions(subject, topic, subtopic);
  const years = [...new Set(qs.flatMap(q => q.years_appeared))];
  return {
    question_count: qs.length,
    frequency_score: years.length,
    trend_score: trendScore(years),
    verdict_breakdown: {
      true_subject: qs.filter(q => q.verdict === "true_subject").length,
      recall_trap: qs.filter(q => q.verdict === "recall_trap").length,
      genuinely_integrated: qs.filter(q => q.verdict === "genuinely_integrated").length,
    }
  };
}

// Search
export function searchQuestions(query: string) {
  const q = query.toLowerCase();
  return questions.filter(question =>
    question.question.toLowerCase().includes(q) ||
    question.subtopic.toLowerCase().includes(q) ||
    question.topic.toLowerCase().includes(q) ||
    question.subject.toLowerCase().includes(q) ||
    question.pearl.toLowerCase().includes(q)
  );
}

// Cross-subject lookup (questions that involve a subject even if not primary)
export function getQuestionsByContributingSubject(subject: string) {
  return questions.filter(q =>
    Object.keys(q.subjects_contribution).includes(subject)
  );
}
```

---

## Progress Tracking (`/lib/progress.ts`)

All progress stored in localStorage. No server required.

```typescript
// localStorage key: "medpyq_attempts"
// Value: JSON stringified StoredAttempts

interface StoredAttempts {
  [question_id: string]: {
    selected: string;         // "A", "B", "C", or "D"
    correct: boolean;
    attempted_at: string;     // ISO date string
  };
}

// localStorage key: "medpyq_streak"
interface StoredStreak {
  last_active: string;        // ISO date "YYYY-MM-DD"
  streak: number;
}

// Core functions

export function saveAttempt(id: string, selected: string, correct: boolean): void {
  const all = getAllAttempts();
  all[id] = { selected, correct, attempted_at: new Date().toISOString() };
  localStorage.setItem("medpyq_attempts", JSON.stringify(all));
}

export function getAttempt(id: string) {
  const all = getAllAttempts();
  return all[id] ?? null;
}

export function getAllAttempts(): StoredAttempts {
  try {
    return JSON.parse(localStorage.getItem("medpyq_attempts") ?? "{}");
  } catch {
    return {};
  }
}

export function getSubtopicProgress(question_ids: string[]) {
  const all = getAllAttempts();
  const attempted = question_ids.filter(id => all[id]);
  const correct = question_ids.filter(id => all[id]?.correct);
  return {
    total: question_ids.length,
    attempted: attempted.length,
    correct: correct.length,
    percent: Math.round((attempted.length / question_ids.length) * 100),
  };
}

export function getTopicProgress(subject: string, topic: string) {
  const qs = getQuestions(subject, topic, "*"); // all subtopics
  return getSubtopicProgress(qs.map(q => q.id));
}

export function updateStreak(): void {
  const today = new Date().toISOString().split("T")[0];
  try {
    const stored = JSON.parse(localStorage.getItem("medpyq_streak") ?? "{}");
    const yesterday = new Date(Date.now() - 86400000).toISOString().split("T")[0];
    const streak = stored.last_active === yesterday ? (stored.streak ?? 0) + 1 :
                   stored.last_active === today ? stored.streak :
                   1;
    localStorage.setItem("medpyq_streak", JSON.stringify({ last_active: today, streak }));
  } catch {
    localStorage.setItem("medpyq_streak", JSON.stringify({ last_active: today, streak: 1 }));
  }
}
```

---

## Component Specifications

### QuestionCard — The Core Component

Three states. This component does everything.

**State 1: UNATTEMPTED**
```
┌─────────────────────────────────────────────┐
│  INI-CET May 2025  ·  Q73                  │
│  Medicine > Gastroenterology > Wilson Disease│
│  🔥 Asked 4 times                           │
│                                             │
│  A 16-year-old presents with liver disease, │
│  neuropsychiatric symptoms, and golden-brown │
│  rings at the corneal periphery...          │
│                                             │
│  [ A ]  Haemochromatosis                    │
│  [ B ]  Wilson disease                      │
│  [ C ]  Primary biliary cholangitis         │
│  [ D ]  Alpha-1 antitrypsin deficiency      │
└─────────────────────────────────────────────┘
```

**State 2a: CORRECT**
```
│  [ A ]  Haemochromatosis                    │
│  [✓B ]  Wilson disease            ← GREEN   │
│  [ C ]  Primary biliary cholangitis         │
│  [ D ]  Alpha-1 antitrypsin deficiency      │
│                                             │
│  ✓ Correct!                                 │
│  [View Explanation ↓]     [Next Question →] │
```

**State 2b: INCORRECT**
```
│  [✗A ]  Haemochromatosis          ← RED     │
│  [✓B ]  Wilson disease            ← GREEN   │
│  [ C ]  Primary biliary cholangitis         │
│  [ D ]  Alpha-1 antitrypsin deficiency      │
│                                             │
│  ✗ Incorrect. Correct answer: B             │
│  [View Explanation ↓]     [Next Question →] │
```

**State 3: EXPLANATION (expands inline)**
```
│  EXPLANATION                                │
│                                             │
│  ✓ B — Wilson disease                       │
│                                             │
│  Wilson disease is caused by ATP7B          │
│  mutations leading to copper accumulation   │
│  in liver, brain, and cornea...             │
│                                             │
│  Why others are wrong:                      │
│  A: Haemochromatosis = iron, not copper.    │
│  C: PBC = AMA positive, no KF rings.        │
│  D: A1AT = liver + lung, no copper deposit. │
│                                             │
│  💡 Low ceruloplasmin + KF rings =          │
│     Wilson disease until proven otherwise.  │
│                                             │
│  ──────────────────────────────────────     │
│  Subject Contributions                      │
│  ████████████░░  60%  Medicine              │
│  ██████░░░░░░░░  30%  Biochemistry          │
│  ██░░░░░░░░░░░░  10%  Pathology             │
│                                             │
│  ✅ Medicine knowledge alone likely         │
│     sufficient                              │
│                                             │
│  ──────────────────────────────────────     │
│  ⚠️  RECALL TRAP                            │
│  Recall anchor: Medicine (Harrison's)       │
│  Reasoning anchor: Biochemistry             │
│  Most students get this right because they  │
│  memorized Harrison's. A student who        │
│  understood copper metabolism from first    │
│  principles never needed to.                │
│                                             │
│  ──────────────────────────────────────     │
│  📚 Harrison's — Wilson Disease             │
│  🔁 Also asked: 2019, 2021, 2023            │
│                                             │
│  [Next Question →]                          │
```

### Behaviour Rules

- Tapping an option = submitting. No separate Submit button. Ever.
- Once tapped, all options lock. No changing answer.
- Explanation hidden until answered.
- Attempt saved to localStorage the moment an option is tapped.
- "Next →" goes to next question in the current subtopic.
- On last question of subtopic, "Next →" becomes "Back to [Subtopic Name] →"

### Option Button Tailwind Classes

```typescript
const optionClasses = {
  unattempted: "border border-[#1E1E1E] bg-[#111111] text-[#F5F5F5]",
  correct:     "border border-green-500 bg-green-950 text-green-400",
  wrong:       "border border-red-500 bg-red-950 text-red-400",
  revealed:    "border border-green-500 bg-green-950 text-green-400",
  // "revealed" = correct answer shown after user picked wrong option
}
// All options: "rounded-lg p-3 w-full text-left min-h-[44px] transition-colors"
```

### ContributionBar Component

```typescript
// Props: contributions: Record<string, number>
// e.g. { Medicine: 60, Biochemistry: 30, Pathology: 10 }

// Subject colors
const SUBJECT_COLORS: Record<string, string> = {
  "Medicine":      "#3B82F6",
  "Surgery":       "#F97316",
  "Pathology":     "#8B5CF6",
  "Biochemistry":  "#06B6D4",
  "Pharmacology":  "#EC4899",
  "Pediatrics":    "#10B981",
  "PSM":           "#84CC16",
  "Microbiology":  "#F59E0B",
  "Anatomy":       "#6366F1",
  "Physiology":    "#14B8A6",
  "OB/GYN":        "#F43F5E",
  "Ophthalmology": "#0EA5E9",
  "ENT":           "#D97706",
  "Psychiatry":    "#7C3AED",
  "Orthopedics":   "#059669",
  "Dermatology":   "#DC2626",
  "Forensic":      "#92400E",
  "Radiology":     "#64748B",
  "Anesthesia":    "#475569",
};

// Render: for each subject, show a filled bar + percentage + subject name
// Bar fill = (percentage / 100) * full bar width
// Use subject color for fill, #1E1E1E for unfilled remainder
```

### VerdictBadge Component

```typescript
// Props: verdict: "true_subject" | "recall_trap" | "genuinely_integrated"
//        recall_anchor: string
//        reasoning_anchor: string

const VERDICT_CONFIG = {
  true_subject: {
    icon: "✅",
    label: "TRUE SUBJECT",
    color: "text-green-400 border-green-800 bg-green-950",
    description: (r: string) => `Recall and reasoning both point to ${r}. This question genuinely belongs here.`,
  },
  recall_trap: {
    icon: "⚠️",
    label: "RECALL TRAP",
    color: "text-yellow-400 border-yellow-800 bg-yellow-950",
    description: (r: string, re: string) =>
      `Recall anchor: ${r}. Reasoning anchor: ${re}. Most students get this right by memory. Few understand the underlying mechanism.`,
  },
  genuinely_integrated: {
    icon: "🔀",
    label: "GENUINELY INTEGRATED",
    color: "text-orange-400 border-orange-800 bg-orange-950",
    description: () => `No single subject owns this question. Both recall and reasoning require multi-subject understanding.`,
  },
};
```

---

## Page Structure

### Home `/`
- List of subjects as cards
- Each card: Subject name, question count, topics count, recall trap count
- Progress bar: questions attempted / total

### Subject `/[subject]`
- Breadcrumb: Home > Medicine
- List of topics
- Each topic row: name, question count, trend badge (🔥 / ⚡), progress bar
- Subject-level stats: total questions, recall traps, high-yield count

### Topic `/[subject]/[topic]`
- Breadcrumb: Home > Medicine > Gastroenterology
- Subtopic cards as a cluster map (grid of clickable nodes)
- Each node: subtopic name, question count, frequency score, verdict breakdown dots
- Topic-level progress bar

### Subtopic `/[subject]/[topic]/[subtopic]`
- Breadcrumb: Home > Medicine > Gastroenterology > Wilson Disease
- Frequency timeline: ●─────●─────●─────● with years
- Trend Score badge
- Question list: each row shows exam, year, difficulty, status (✓ / ✗ / unattempted)
- Tapping a row opens QuestionCard inline or navigates to question page

### Question `/[subject]/[topic]/[subtopic]/[id]`
- Full QuestionCard component
- All three states handled here
- Previous / Next navigation within subtopic

### Search `/search`
- Search input (keyword)
- Filter chips: Subject, Year, Exam, Difficulty, Verdict type
- Results as cards: question snippet, subject, topic, year, verdict badge
- Tapping result navigates to that question

### Revision Mode `/revision`
- Entry: button on any subtopic or topic page
- Full screen, no navigation chrome
- Question → tap answer → pearl only → swipe/tap next
- Progress dots at bottom
- Exit button top-right only

### Progress `/progress`
- Overall stats: attempted, correct, accuracy %
- Streak counter
- Subject breakdown table: subject, attempted, correct, accuracy
- Recall Trap accuracy: how often they get recall traps right (and wrong)

---

## Revision Mode Spec

```
[Full screen. No header. No nav. Nothing except the question.]

                    Wilson Disease — 2 of 4
              ●  ●  ○  ○   (progress dots)

  Which enzyme transport system is defective
  in Wilson disease?

  [ A ]  Ceruloplasmin
  [ B ]  ATP7B copper-transporting ATPase
  [ C ]  Tyrosinase
  [ D ]  Glucocerebrosidase

────────────────────────── [After answer] ──

  💡 ATP7B mutation → copper accumulates
     in liver, brain, cornea.

  ⚠️ Recall Trap — Reasoning anchor: Biochemistry

                              [Next →]
```

Rules:
- No explanation prose in revision mode. Pearl only.
- Verdict badge shown (no description text, just the icon and label)
- No contribution bars
- No reference
- No why_wrong details
- Swipe right or tap "Next →" to advance

---

## Subject Classification Reference

| Subject | Primary Textbook | Short Code | Color |
|---|---|---|---|
| Medicine | Harrison's | MED | #3B82F6 |
| Surgery | Bailey & Love | SUR | #F97316 |
| Pathology | Robbins & Cotran | PATH | #8B5CF6 |
| Biochemistry | Harper's / Vasudevan | BIO | #06B6D4 |
| Pharmacology | KD Tripathi | PHAR | #EC4899 |
| Pediatrics | Nelson | PED | #10B981 |
| PSM | Park's | PSM | #84CC16 |
| Microbiology | Anantharamakrishnan | MICRO | #F59E0B |
| Anatomy | BD Chaurasia | ANAT | #6366F1 |
| Physiology | Ganong's | PHYS | #14B8A6 |
| OB/GYN | Williams Obstetrics | OBG | #F43F5E |
| Ophthalmology | Kanski's | OPHTH | #0EA5E9 |
| ENT | Scott-Brown's | ENT | #D97706 |
| Psychiatry | Kaplan & Sadock | PSY | #7C3AED |
| Orthopedics | Maheshwari | ORTHO | #059669 |
| Dermatology | Rook's | DERM | #DC2626 |
| Forensic Medicine | Parikh / Reddy | FMT | #92400E |
| Radiology | Sutton's | RAD | #64748B |
| Anesthesia | Morgan & Mikhail | ANES | #475569 |

---

## Design System

### Color Palette (Dark Mode Default)

```css
--bg:             #0A0A0A;   /* page background */
--surface:        #111111;   /* cards, panels */
--surface-raised: #161616;   /* elevated elements */
--border:         #1E1E1E;   /* dividers, outlines */
--text:           #F5F5F5;   /* primary text */
--text-muted:     #A0A0A0;   /* secondary text */
--text-dim:       #555555;   /* placeholder, disabled */

--correct:        #22C55E;   /* correct answer */
--wrong:          #EF4444;   /* incorrect answer */
--pearl:          #EAB308;   /* exam pearl */
--accent:         #3B82F6;   /* interactive elements */
--trap:           #F59E0B;   /* recall trap */
--integrated:     #F97316;   /* genuinely integrated */
```

### Mobile Rules (Non-Negotiable)

- Minimum tap target height: 44px
- All option buttons: full width
- No horizontal scroll (`overflow-x-hidden` on html and body)
- Bottom tab bar: Home / Search / Progress
- Breadcrumb truncates on mobile: `Med > Gastro > Wilson...`
- Test on 390px viewport before calling anything done

### Typography

```
Font family: Inter (system fallback: -apple-system, sans-serif)
Headings:    font-semibold
Body:        font-normal
Pearls:      italic, text-yellow-400
Verdicts:    font-mono font-bold (for the label text)
```

---

## File Structure

```
medpyq/
├── data/
│   └── questions.json            ← All questions. Flat array.
├── app/
│   ├── layout.tsx                ← Root layout. Dark mode. Bottom nav.
│   ├── page.tsx                  ← Home: subject list
│   ├── [subject]/
│   │   ├── page.tsx              ← Topic list
│   │   └── [topic]/
│   │       ├── page.tsx          ← Subtopic cluster map
│   │       └── [subtopic]/
│   │           ├── page.tsx      ← Question list
│   │           └── [id]/
│   │               └── page.tsx  ← Single question
│   ├── search/
│   │   └── page.tsx
│   ├── revision/
│   │   └── page.tsx
│   └── progress/
│       └── page.tsx
├── components/
│   ├── QuestionCard.tsx          ← All 3 states. The core component.
│   ├── OptionButton.tsx          ← Single answer option with all states
│   ├── ExplanationBlock.tsx      ← Inline explanation after answering
│   ├── ContributionBar.tsx       ← Subject % fill bars
│   ├── SufficiencyBadge.tsx      ← "Medicine alone sufficient" etc.
│   ├── VerdictBadge.tsx          ← True Subject / Recall Trap / Integrated
│   ├── FrequencyTimeline.tsx     ← ●─────●─────● years appeared
│   ├── TrendBadge.tsx            ← 🔥 High Yield / ⚡ Active
│   ├── ProgressBar.tsx           ← Topic/subtopic completion
│   ├── SubtopicNode.tsx          ← Clickable node in cluster map
│   ├── RevisionCard.tsx          ← Stripped revision mode card
│   └── Breadcrumb.tsx
├── lib/
│   ├── questions.ts              ← All query functions
│   ├── progress.ts               ← localStorage read/write
│   ├── scoring.ts                ← Frequency + Trend score
│   └── taxonomy.ts               ← SUBJECT_TAXONOMY registry
└── CLAUDE.md                     ← This file
```

---

## 14-Day Build Schedule

### Days 1–3: Content (Not Code)
- [ ] Pick 1 subject, 2 topics, ~30 questions total
- [ ] Enter into Google Sheet with all fields
- [ ] Verify: explanations mechanism-based, pearls ≤20 words, contributions sum to 100
- [ ] Assign recall_anchor, reasoning_anchor, verdict for every question
- [ ] Export to JSON, format as schema above, save as /data/questions.json

### Days 4–5: Scaffold
- [ ] Create Next.js 14 + Tailwind + shadcn project
- [ ] Add questions.json to /data/
- [ ] Build all lib/ helper functions
- [ ] Build navigation pages: Home → Subject → Topic → Subtopic

### Days 6–8: Core UI
- [ ] Build QuestionCard with all 3 states
- [ ] Build OptionButton with all style states
- [ ] Wire localStorage attempt saving
- [ ] Build ExplanationBlock
- [ ] Build ContributionBar
- [ ] Build VerdictBadge (all 3 variants)
- [ ] Build SufficiencyBadge

### Days 9–10: Smart Features
- [ ] FrequencyTimeline component
- [ ] TrendBadge (🔥 / ⚡)
- [ ] ProgressBar on topic and subtopic pages
- [ ] Search page with keyword filtering
- [ ] Subtopic cluster map view

### Days 11–12: Revision Mode + Progress Page
- [ ] Revision mode full-screen card
- [ ] Swipe / tap navigation between cards
- [ ] Progress page with subject breakdown
- [ ] Streak counter

### Day 13: Mobile Polish + Deploy
- [ ] Test every page at 390px on real device
- [ ] Fix all layout issues
- [ ] Push to GitHub
- [ ] Connect to Vercel → live URL

### Day 14: First Users
- [ ] Share in college Telegram group
- [ ] Note every piece of feedback
- [ ] Don't build anything new. Only fix what's broken.

---

## Claude Code Prompts (Copy-Paste Ready)

**Prompt 1 — Project scaffold:**
> "Read the CLAUDE.md file in this project. Set up a Next.js 14 app with Tailwind CSS and shadcn/ui. Dark mode default (#0A0A0A background). Build the complete file structure exactly as described in the File Structure section. Install all dependencies. Create placeholder pages for all routes."

**Prompt 2 — Data layer:**
> "Using the CLAUDE.md spec, build all functions in /lib/questions.ts, /lib/progress.ts, /lib/scoring.ts, and /lib/taxonomy.ts exactly as specified. Add TypeScript interfaces for all data types."

**Prompt 3 — Navigation pages:**
> "Build the Home, Subject, Topic, and Subtopic pages using the CLAUDE.md spec. All data comes from /data/questions.json via the lib/questions.ts helpers. Generate static params at build time. Show progress bars on topic and subtopic pages using localStorage data."

**Prompt 4 — QuestionCard:**
> "Build the QuestionCard component with all 3 states exactly as described in the CLAUDE.md Component Specifications section. Tapping an option locks the answer immediately — no Submit button. Save to localStorage on tap. Expand explanation inline. Use the exact Tailwind classes specified for option button states."

**Prompt 5 — Dual-anchor features:**
> "Build the ContributionBar, VerdictBadge, and SufficiencyBadge components exactly as specified in the CLAUDE.md. Add them to the ExplanationBlock that appears after a question is answered. Use the subject color map and verdict config objects from the spec."

**Prompt 6 — Search:**
> "Build the search page at /search. Keyword search across question text, subject, topic, subtopic, and pearl fields. Filter chips for: Subject, Exam, Year, Difficulty, Verdict type (True Subject / Recall Trap / Integrated). Results show question snippet, tags, and verdict badge. Tapping navigates to that question."

**Prompt 7 — Revision mode:**
> "Build the revision mode page at /revision exactly as described in the CLAUDE.md Revision Mode Spec. Full screen, no navigation chrome. Show only question, options, pearl after answering, and verdict badge label. Progress dots at bottom. Accept subject and topic as URL query params to filter questions."

**Prompt 8 — Deploy:**
> "This is a Next.js static site. No backend, no environment variables needed. Help me push to GitHub and deploy on Vercel free tier."

---

## Content Quality Checklist

Before committing any question to questions.json:

- [ ] Question text accurate (verified against original source)
- [ ] All 4 options correct — no missing, swapped, or paraphrased options
- [ ] Correct answer verified from standard textbook
- [ ] Explanation is mechanism-based (not "because Harrison's says so")
- [ ] Pearl is ≤ 20 words and directly testable as a standalone fact
- [ ] All 3 wrong option explanations filled (one precise sentence each)
- [ ] subjects_contribution values sum to exactly 100
- [ ] recall_anchor and reasoning_anchor assigned
- [ ] verdict assigned (true_subject / recall_trap / genuinely_integrated)
- [ ] years_appeared array accurate
- [ ] Reference textbook + chapter correct

---

## Image-Based Questions

NEET PG and INI-CET papers contain roughly 30–40 image-based questions per 200-question paper. These require a specific handling strategy. Never skip an image question — always enter it with whatever fields can be filled and mark it correctly.

---

### The Five Image Categories

Every image question falls into one of these five categories. Classify it before deciding what to do.

**Category 1 — Decorative image, question solvable from text**
The question text contains enough clinical information to answer without seeing the image.
Example: "The image shows a patient with Kayser-Fleischer rings. What is the diagnosis?"
→ Enter as a normal text question. Set `has_image: false`.

**Category 2 — Radiology (X-ray, CT, MRI, Ultrasound)**
A radiological image where the finding is identifiable.
→ Replace with the equivalent open-access image from Radiopaedia.org (Creative Commons licensed, built for medical education).

**Category 3 — Histopathology**
A photomicrograph showing a tissue pattern.
→ Replace with equivalent from Wikimedia Commons or PathologyOutlines.com (both freely licensed).

**Category 4 — Clinical Photographs**
Skin lesions, eye findings, tongue appearances, rashes, surgical specimens.
→ Replace with equivalent from DermNet NZ, Wikimedia Commons, or open-access PMC journal figures.

**Category 5 — Genuinely unsolvable without the exact original image**
Example: "Identify the structure marked with an arrow in this diagram."
These are rare. Enter the question, mark it pending, note what the image should show.
→ Flag for manual review. Do not discard.

---

### Image Fields in the JSON Schema

Add these fields to every question entry:

```json
{
  "has_image": true,
  "image_category": "radiology",
  "image_status": "replaced",
  "image_url": "https://radiopaedia.org/images/...",
  "image_credit": "Radiopaedia.org, CC BY-NC-SA",
  "image_alt": "Chest X-ray showing bilateral hilar lymphadenopathy — classic sarcoidosis pattern"
}
```

#### Field Reference

| Field | Type | Values | Notes |
|---|---|---|---|
| has_image | boolean | true / false | false if Category 1 |
| image_category | string | "radiology", "histopathology", "clinical_photo", "anatomy_diagram", "other" | |
| image_status | string | "not_required", "replaced", "pending", "original" | |
| image_url | string | Full URL | Leave blank if pending |
| image_credit | string | Attribution text | Required if replaced |
| image_alt | string | Describes what the image shows | Required for accessibility and for pending sourcing |

#### image_status Values

- `"not_required"` — Category 1. Question works as text only.
- `"replaced"` — Original replaced with open-access equivalent. image_url filled.
- `"pending"` — Image needed, not yet sourced. image_url blank.
- `"original"` — Public domain or rights confirmed. Rare.

---

### How Cowork Should Handle Image Questions

When processing PDFs, instruct Cowork to:

```
For every image-based question:

1. Classify into one of the 5 image categories

2. Category 1: Set has_image to false. Enter as 
   a normal text question. Do not mark as pending.

3. Category 2-4: 
   - Set has_image to true
   - Set image_status to "pending"  
   - Set image_category correctly
   - Write a precise image_alt describing exactly 
     what the image should show — the finding, 
     the pattern, the classic appearance
     Example: "Chest X-ray PA view showing 
     bilateral hilar lymphadenopathy with 
     clear lung fields — classic sarcoidosis"
   - Leave image_url blank
   - Still write the full explanation and pearl 
     as if the image is present

4. Category 5:
   - Same as above
   - Add to explanation: "Original image required 
     to answer this question definitively"
   - Tag with "image_dependent"

Never omit an image question from the JSON.
Always enter all non-image fields fully.
```

---

### Image Sourcing Reference

| Category | Primary Source | Secondary Source | License |
|---|---|---|---|
| Radiology | radiopaedia.org | openi.nlm.nih.gov | CC BY-NC-SA / Public Domain |
| Histopathology | pathologyoutlines.com | commons.wikimedia.org | Varies — check per image |
| Clinical Photos | dermnetnz.org | commons.wikimedia.org | CC BY-NC-ND / CC BY-SA |
| Anatomy Diagrams | commons.wikimedia.org | openstax.org | CC BY / Public Domain |
| Gross Specimens | commons.wikimedia.org | pathologyoutlines.com | Varies — check per image |

**How to search on each:**
- **Radiopaedia:** Search the diagnosis name + "chest x-ray" or "CT" etc. Filter by teaching cases.
- **Wikimedia Commons:** Search "[diagnosis] [finding]" — e.g. "sarcoidosis hilar lymphadenopathy"
- **DermNet NZ:** Browse by condition name. All images are freely usable for educational purposes.
- **PathologyOutlines:** Search by diagnosis. Images on case pages are usable with attribution.

Always copy the exact attribution text for `image_credit`. If you cannot confirm the license, do not use the image.

---

### UI Behaviour for Image Questions

**When image_status is "replaced"** — show the image above the question text:

```
┌────────────────────────────────────────┐
│ NEET PG 2024 · Radiology · Sarcoidosis │
│                                        │
│ [IMAGE: Bilateral hilar               │
│  lymphadenopathy on CXR]               │
│                                        │
│ Credit: Radiopaedia.org CC BY-NC-SA    │
│                                        │
│ The most likely diagnosis is:          │
│                                        │
│ [ A ] Tuberculosis                     │
│ [ B ] Sarcoidosis                      │
│ [ C ] Lymphoma                         │
│ [ D ] Metastasis                       │
└────────────────────────────────────────┘
```

**When image_status is "pending"** — show a placeholder, question still fully usable:

```
┌────────────────────────────────────────┐
│ NEET PG 2024 · Radiology · Sarcoidosis │
│                                        │
│ [📷 Image being sourced]               │
│                                        │
│ The most likely diagnosis based on     │
│ the bilateral hilar findings shown is: │
│                                        │
│ [ A ] Tuberculosis                     │
│ [ B ] Sarcoidosis                      │
│ [ C ] Lymphoma                         │
│ [ D ] Metastasis                       │
└────────────────────────────────────────┘
```

The question remains fully usable. The placeholder is not a blocker. Students know what bilateral hilar lymphadenopathy looks like.

**Never hide or disable a question because its image is pending.**

---

### ImageBlock Component

Build this component to handle all image states:

```typescript
// Props:
// question: Question (full question object)

// Render logic:
// if !has_image → render nothing
// if image_status === "replaced" → render <img> with credit line
// if image_status === "pending" → render placeholder div
// if image_status === "not_required" → render nothing

// Placeholder styles:
// "rounded-lg border border-dashed border-[#1E1E1E] 
//  bg-[#111111] p-4 text-center text-[#555555] text-sm"
// Text: "📷 Image being sourced"

// Image styles:
// "rounded-lg w-full max-h-64 object-contain bg-black"
// Credit line: "text-xs text-[#555555] mt-1"
```

---

### The Launch Strategy for Images

You do not need every image sourced before launch.

**At launch (Day 14):**
- All text questions: fully done ✅
- Category 1 image questions: fully done ✅
- Category 2–4 image questions: showing placeholder, fully usable ✅
- Category 5 questions: showing placeholder with note ✅

**After launch (rolling):**
Batch-source images by category. One afternoon per category:
- Afternoon 1: All pending radiology questions → Radiopaedia
- Afternoon 2: All pending histopathology → Wikimedia / PathologyOutlines
- Afternoon 3: All pending clinical photos → DermNet / Wikimedia

Update `image_url`, `image_credit`, change `image_status` to `"replaced"` in questions.json. Push to GitHub. Vercel rebuilds automatically. Images go live with no code changes needed.

---

### Realistic Numbers Per Paper

In a typical 200-question NEET PG paper:

| Category | Count | Action |
|---|---|---|
| Category 1 (text-solvable) | ~15 | Enter as text question, done immediately |
| Category 2 (radiology) | ~10 | Pending → source from Radiopaedia |
| Category 3 (histopathology) | ~8 | Pending → source from Wikimedia/PathologyOutlines |
| Category 4 (clinical photos) | ~5 | Pending → source from DermNet/Wikimedia |
| Category 5 (image-dependent) | ~2–3 | Pending → manual review |

Per 3 years of papers (~600 questions total): roughly 45–60 images to actually source. One weekend of browser work. Not a launch blocker.

---

## What Not to Build in v1

- ❌ Login / auth / accounts
- ❌ Backend / API / database
- ❌ Leaderboards or rankings
- ❌ Social or community features
- ❌ Timed tests or mock exams
- ❌ Gamification badges
- ❌ Advertisements
- ❌ AI-generated features
- ❌ Mobile app (PWA or React Native)
- ❌ Analytics dashboard
- ❌ Subject Overlap Matrix

If someone asks for these, re-read this file.

---

## Definition of Done

The product ships when all of these are true:

1. A student can reach any question in ≤ 3 taps from the home page
2. Tapping an option immediately shows correct/incorrect with color feedback
3. Explanation, pearl, contribution bars, and verdict badge all visible after answering
4. Dual-anchor verdict clearly explains why a question is a Recall Trap
5. Progress persists across page refreshes (localStorage working)
6. Works on a real mobile phone at 390px with no horizontal scroll
7. Loads in under 3 seconds on mobile data
8. Deployed on Vercel and accessible via public URL
9. At least 20 fully tagged, high-quality questions live in the product
10. All image questions entered in JSON with correct image_status
11. No question hidden or disabled due to missing image

---

*Version 5.0 — Complete spec including image handling.*
*Built for a broke final-year med student with 14 days, Claude Code, and Cursor.*
*Last updated: June 2026*
