"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, CreditCard, Sparkles, Wrench, MoreHorizontal } from "lucide-react";

const MAIN_MENUS = [
  { name: "Beranda", href: "/penghuni", icon: Home },
  { name: "Bayar", href: "/penghuni/bayar", icon: CreditCard, badge: true },
  { name: "Upgrade", href: "/penghuni/upgrade", icon: Sparkles },
  { name: "Lapor", href: "/penghuni/lapor", icon: Wrench },
];

export default function PenghuniBottomNav() {
  const pathname = usePathname();

  return (
    <nav className="fixed right-0 bottom-4 left-0 z-50 mx-auto flex w-full max-w-lg items-center justify-center gap-2 px-3 sm:bottom-5 sm:gap-2.5 sm:px-4">
      <div className="glass-card-strong flex min-w-0 flex-1 items-center justify-between rounded-full p-1.5">
        {MAIN_MENUS.map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.href;

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`relative flex min-h-[40px] items-center justify-center gap-1.5 rounded-full px-3 py-2 text-xs font-bold transition-all sm:px-4 ${
                isActive
                  ? "bg-gray-900 text-white shadow-md"
                  : "text-gray-600 hover:bg-white/70 hover:text-gray-900"
              }`}
            >
              <Icon className="h-4 w-4 shrink-0" />
              {isActive && <span className="truncate">{item.name}</span>}
              {!isActive && item.badge && (
                <span className="absolute top-2 right-2 h-2 w-2 rounded-full bg-rose-500" />
              )}
            </Link>
          );
        })}
      </div>

      <Link
        href="/penghuni/lainnya"
        aria-label="Menu Lainnya"
        className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full shadow-lg transition-transform active:scale-95 ${
          pathname === "/penghuni/lainnya"
            ? "bg-blue-600 text-white"
            : "bg-gray-900 text-white hover:bg-gray-800"
        }`}
      >
        <MoreHorizontal className="h-5 w-5" />
      </Link>
    </nav>
  );
}