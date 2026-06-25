"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, useEffect } from "react";
import { getSubjectColor } from "@/lib/constants";

export interface SidebarSubject {
  subject: string;
  topics: string[];
}

export default function Sidebar({ subjects }: { subjects: SidebarSubject[] }) {
  const pathname = usePathname();

  // Decode segments to match subject/topic names
  const segments = pathname.split("/").filter(Boolean).map(decodeURIComponent);
  const activeSubject = segments[0] ?? null;
  const activeTopic  = segments[1] ?? null;

  // Auto-expand the active subject; expand state is a Set of subject names
  const [expanded, setExpanded] = useState<Set<string>>(
    () => new Set(activeSubject ? [activeSubject] : [])
  );

  useEffect(() => {
    if (activeSubject) {
      setExpanded((prev) => {
        if (prev.has(activeSubject)) return prev;
        return new Set(Array.from(prev).concat(activeSubject));
      });
    }
  }, [activeSubject]);

  function toggle(subject: string) {
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(subject)) next.delete(subject);
      else next.add(subject);
      return next;
    });
  }

  return (
    // hidden on mobile, fixed sidebar on md+
    <aside className="hidden md:flex fixed left-0 top-0 bottom-0 w-[260px] bg-[#111111] border-r border-[#1E1E1E] flex-col overflow-hidden z-40">
      {/* Logo */}
      <div className="px-5 py-5 border-b border-[#1E1E1E] shrink-0">
        <Link
          href="/"
          className="text-lg font-semibold text-[#F5F5F5] hover:text-white transition-colors"
        >
          MedPYQ
        </Link>
        <p className="text-[10px] text-[#555555] mt-0.5">NEET PG · INI-CET</p>
      </div>

      {/* Global nav links */}
      <div className="px-3 py-3 border-b border-[#1E1E1E] shrink-0">
        {[
          { href: "/search",   label: "Search",   icon: "⌕" },
          { href: "/progress", label: "Progress", icon: "◎" },
          { href: "/revision", label: "Revision", icon: "⚡" },
        ].map((tab) => {
          const active = pathname === tab.href || pathname.startsWith(`${tab.href}/`);
          return (
            <Link
              key={tab.href}
              href={tab.href}
              className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm transition-colors ${
                active
                  ? "bg-[#161616] text-[#F5F5F5]"
                  : "text-[#555555] hover:text-[#A0A0A0] hover:bg-[#161616]"
              }`}
            >
              <span className="text-base leading-none">{tab.icon}</span>
              {tab.label}
            </Link>
          );
        })}
      </div>

      {/* Subject list — scrollable */}
      <div className="flex-1 overflow-y-auto py-3">
        <p className="px-5 text-[10px] text-[#555555] uppercase tracking-widest mb-2">
          Subjects
        </p>

        {subjects.map(({ subject, topics }) => {
          const color      = getSubjectColor(subject);
          const isExpanded = expanded.has(subject);
          const isActive   = activeSubject === subject;

          return (
            <div key={subject}>
              {/* Subject row — clicking toggles expand */}
              <button
                onClick={() => toggle(subject)}
                className={`w-full flex items-center gap-2.5 px-5 py-2 text-left transition-colors hover:bg-[#161616] ${
                  isActive ? "text-[#F5F5F5]" : "text-[#A0A0A0]"
                }`}
              >
                <span
                  className="w-1.5 h-1.5 rounded-full shrink-0"
                  style={{ backgroundColor: color }}
                />
                <span className="text-sm flex-1 min-w-0 truncate">{subject}</span>
                <span
                  className={`text-[10px] text-[#555555] transition-transform duration-200 ${
                    isExpanded ? "rotate-90" : ""
                  }`}
                >
                  ›
                </span>
              </button>

              {/* Topic list — shown when expanded */}
              {isExpanded && (
                <div className="pl-9 pr-3 pb-1">
                  <Link
                    href={`/${encodeURIComponent(subject)}`}
                    className={`block py-1.5 px-3 text-xs rounded transition-colors ${
                      isActive && !activeTopic
                        ? "text-[#F5F5F5] bg-[#161616]"
                        : "text-[#555555] hover:text-[#A0A0A0] hover:bg-[#161616]"
                    }`}
                  >
                    All topics
                  </Link>
                  {topics.map((topic) => (
                    <Link
                      key={topic}
                      href={`/${encodeURIComponent(subject)}/${encodeURIComponent(topic)}`}
                      className={`block py-1.5 px-3 text-xs rounded transition-colors leading-tight ${
                        isActive && activeTopic === topic
                          ? "text-[#F5F5F5] bg-[#161616]"
                          : "text-[#555555] hover:text-[#A0A0A0] hover:bg-[#161616]"
                      }`}
                    >
                      {topic}
                    </Link>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </aside>
  );
}
