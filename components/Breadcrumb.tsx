import Link from "next/link";

interface Crumb {
  label: string;
  href?: string;
}

export default function Breadcrumb({ crumbs }: { crumbs: Crumb[] }) {
  return (
    <nav className="text-xs text-[#A0A0A0] mb-4 flex flex-wrap gap-1 items-center">
      {crumbs.map((crumb, i) => (
        <span key={i} className="flex items-center gap-1">
          {i > 0 && <span className="text-[#555555]">&gt;</span>}
          {crumb.href ? (
            <Link href={crumb.href} className="hover:text-[#F5F5F5] transition-colors truncate max-w-[80px] md:max-w-none">
              {crumb.label}
            </Link>
          ) : (
            <span className="text-[#F5F5F5] truncate max-w-[80px] md:max-w-none">{crumb.label}</span>
          )}
        </span>
      ))}
    </nav>
  );
}
