import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import BottomNav from "@/components/BottomNav";
import Sidebar, { type SidebarSubject } from "@/components/Sidebar";
import { getSubjects, getTopics } from "@/lib/questions";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "MedPYQ",
  description: "Topic-wise NEET PG & INI-CET previous year questions",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const subjects = getSubjects();
  const sidebarSubjects: SidebarSubject[] = subjects.map((subject) => ({
    subject,
    topics: getTopics(subject),
  }));

  return (
    <html lang="en" className="overflow-x-hidden bg-[#0A0A0A]">
      <body
        className={`${inter.className} overflow-x-hidden bg-[#0A0A0A] text-[#F5F5F5] min-h-screen pb-16 md:pb-0`}
      >
        {/* Sidebar — hidden on mobile, fixed 260px on md+ */}
        <Sidebar subjects={sidebarSubjects} />

        {/* Main content — offset right of sidebar on md+ */}
        <div className="md:ml-[260px]">
          <main className="max-w-2xl mx-auto px-4 md:max-w-none md:mx-0 md:px-6 lg:px-8">
            {children}
          </main>
        </div>

        {/* Bottom nav — mobile only (hidden on md+) */}
        <BottomNav />
      </body>
    </html>
  );
}
