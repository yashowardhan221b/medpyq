"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const tabs = [
  { href: "/", label: "Home", icon: "⊞" },
  { href: "/search", label: "Search", icon: "⌕" },
  { href: "/progress", label: "Progress", icon: "◎" },
];

export default function BottomNav() {
  const pathname = usePathname();
  if (pathname.startsWith("/revision")) return null;
  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-[#111111] border-t border-[#1E1E1E] flex z-50 md:hidden">
      {tabs.map((tab) => {
        const active = pathname === tab.href;
        return (
          <Link
            key={tab.href}
            href={tab.href}
            className={`flex-1 flex flex-col items-center gap-1 py-3 text-xs min-h-[44px] justify-center transition-colors ${
              active ? "text-[#3B82F6]" : "text-[#555555]"
            }`}
          >
            <span className="text-lg leading-none">{tab.icon}</span>
            <span>{tab.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
