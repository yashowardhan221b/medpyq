"use client";

// Exact classes from CLAUDE.md spec — do not modify without updating spec
const STATE_CLASSES = {
  unattempted: "border border-[#1E1E1E] bg-[#111111] text-[#F5F5F5] hover:border-[#2E2E2E] hover:bg-[#161616] cursor-pointer",
  correct:     "border border-green-500  bg-green-950  text-green-400  cursor-default",
  wrong:       "border border-red-500    bg-red-950    text-red-400    cursor-default",
  revealed:    "border border-green-500  bg-green-950  text-green-400  cursor-default",
  locked:      "border border-[#1E1E1E]  bg-[#111111]  text-[#555555]  cursor-default",
};

const BASE = "rounded-lg p-3 w-full text-left min-h-[44px] transition-colors flex items-start gap-2";

type OptionState = "unattempted" | "correct" | "wrong" | "revealed" | "locked";

interface Props {
  optionKey: string;
  text: string;
  state: OptionState;
  onClick?: () => void;
}

const ICONS: Record<OptionState, string | null> = {
  unattempted: null,
  correct:     "✓",
  wrong:       "✗",
  revealed:    "✓",
  locked:      null,
};

export default function OptionButton({ optionKey, text, state, onClick }: Props) {
  return (
    <button
      className={`${BASE} ${STATE_CLASSES[state]}`}
      onClick={state === "unattempted" ? onClick : undefined}
      disabled={state !== "unattempted"}
    >
      <span className="font-mono text-xs shrink-0 mt-0.5 w-4 text-center">
        {ICONS[state] ?? optionKey}
      </span>
      <span className="text-sm leading-snug">{text}</span>
    </button>
  );
}
