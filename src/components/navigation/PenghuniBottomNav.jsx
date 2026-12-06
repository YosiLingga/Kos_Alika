"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Home,
  CreditCard,
  Sparkles,
  Wrench,
  MoreHorizontal,
  Building2,
  LogOut,
} from "lucide-react";

const MAIN_MENUS = [
  { name: "Beranda", href: "/penghuni", icon: Home },
  { name: "Bayar", href: "/penghuni/bayar", icon: CreditCard, badge: true },
  { name: "Upgrade", href: "/penghuni/upgrade", icon: Sparkles },
  { name: "Lapor", href: "/penghuni/lapor", icon: Wrench },
];

const DESKTOP_MENUS = [
  ...MAIN_MENUS,
  { name: "Info & Akun", href: "/penghuni/lainnya", icon: MoreHorizontal },
];

export default function PenghuniBottomNav() {
  const pathname = usePathname();

  return (
    <>
      {/* 1. TAMPILAN LAPTOP / DESKTOP (>= 768px): Top Glass Navigation Bar */}
      <header className="sticky top-0 z-40 hidden w-full px-6 pt-4 md:block">
        <div className="glass-card-strong mx-auto flex max-w-6xl items-center justify-between rounded-full px-5 py-2.5">
          <Link href="/penghuni" className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-blue-600 text-white shadow-xs">
              <Building2 className="h-4 w-4" />
            </div>
            <div>
              <p className="text-sm font-extrabold leading-none text-gray-900">
                Kos Alika
              </p>
              <p className="mt-0.5 text-[10px] font-semibold text-gray-500">
                Portal Penghuni
              </p>
            </div>
          </Link>

          <nav className="flex items-center gap-1.5">
            {DESKTOP_MENUS.map((item) => {
              const Icon = item.icon;
              const isActive = pathname === item.href;

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`relative flex items-center gap-2 rounded-full px-4 py-2 text-xs font-bold transition-all ${
                    isActive
                      ? "bg-gray-900 text-white shadow-sm"
                      : "text-gray-600 hover:bg-white/80 hover:text-gray-900"
                  }`}
                >
                  <Icon className="h-3.5 w-3.5 shrink-0" />
                  <span>{item.name}</span>
                  {!isActive && item.badge && (
                    <span className="h-2 w-2 rounded-full bg-rose-500" />
                  )}
                </Link>
              );
            })}
          </nav>

          <Link
            href="/"
            className="flex items-center gap-1.5 rounded-full border border-rose-200 bg-rose-50/90 px-3.5 py-2 text-xs font-bold text-rose-600 transition hover:bg-rose-100"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>Keluar</span>
          </Link>
        </div>
      </header>

      {/* 2. TAMPILAN HP / MOBILE (< 768px): Floating Pill Bottom Navigation */}
      <nav className="fixed right-0 bottom-4 left-0 z-50 mx-auto flex w-full max-w-lg items-center justify-center gap-2 px-3 md:hidden">
        <div className="glass-card-strong flex min-w-0 flex-1 items-center justify-between rounded-full p-1.5">
          {MAIN_MENUS.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;

            return (
              <Link
                key={item.href}
                href={item.href}
                className={`relative flex min-h-[40px] items-center justify-center gap-1.5 rounded-full px-3 py-2 text-xs font-bold transition-all ${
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
    </>
  );
}