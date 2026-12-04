import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

export default function GlassCard({
  children,
  className = "",
  href = null,
  strong = false,
}) {
  return (
    <div
      className={`relative min-w-0 rounded-[22px] p-4 transition-all duration-200 sm:rounded-[24px] sm:p-5 ${
        strong ? "glass-card-strong" : "glass-card"
      } ${className}`}
    >
      {href && (
        <Link
          href={href}
          aria-label="Lihat rincian"
          className="absolute top-3.5 right-3.5 flex h-9 w-9 items-center justify-center rounded-full bg-white/95 text-gray-900 shadow-sm transition hover:scale-105 hover:bg-gray-900 hover:text-white sm:top-4 sm:right-4"
        >
          <ArrowUpRight className="h-4 w-4" />
        </Link>
      )}
      {children}
    </div>
  );
}