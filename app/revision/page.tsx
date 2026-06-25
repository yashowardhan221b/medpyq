import { Suspense } from "react";
import RevisionMode from "@/components/RevisionMode";

// Suspense boundary required because RevisionMode uses useSearchParams()
export default function RevisionPage() {
  return (
    <Suspense
      fallback={
        <div className="fixed inset-0 z-[100] bg-[#0A0A0A] flex items-center justify-center">
          <p className="text-[#555555] text-sm">Loading…</p>
        </div>
      }
    >
      <RevisionMode />
    </Suspense>
  );
}
