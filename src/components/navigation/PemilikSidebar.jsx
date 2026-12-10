"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  UserCheck,
  Users,
  DoorOpen,
  FileSignature,
  CreditCard,
  Wallet,
  BarChart3,
  Sparkles,
  Wrench,
  BellRing,
  Megaphone,
  History,
  LogOut,
  Menu,
  X,
  Building2,
  Bell,
} from "lucide-react";

const PEMILIK_MENUS = [
  { name: "Dashboard", href: "/pemilik", icon: LayoutDashboard },
  { name: "Persetujuan Akun", href: "/pemilik/persetujuan", icon: UserCheck, badge: 1 },
  { name: "Data Kamar", href: "/pemilik/kamar", icon: DoorOpen },
  { name: "Pembayaran & Rekening", href: "/pemilik/pembayaran", icon: CreditCard, badge: 2 },
  { name: "Data Penghuni", href: "/pemilik/penghuni", icon: Users },
  { name: "Penyewaan", href: "/pemilik/penyewaan", icon: FileSignature },
  { name: "Keuangan & Pengeluaran", href: "/pemilik/keuangan", icon: Wallet },
  { name: "Rekap & Riwayat", href: "/pemilik/rekap", icon: BarChart3 },
  { name: "Upgrade Kamar", href: "/pemilik/upgrade", icon: Sparkles },
  { name: "Laporan Kerusakan", href: "/pemilik/laporan", icon: Wrench },
  { name: "Pengingat Jatuh Tempo", href: "/pemilik/pengingat", icon: BellRing },
  { name: "Pengumuman & Aturan", href: "/pemilik/pengumuman", icon: Megaphone },
  { name: "Log Aktivitas", href: "/pemilik/log", icon: History },
];

export default function PemilikSidebar({ children }) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleKeluar = () => {
    if (typeof window !== "undefined") {
      localStorage.removeItem("kos_alika_session");
      window.location.href = "/";
    }
  };

  const renderNavLinks = () => (
    <div className="flex flex-col gap-1">
      {PEMILIK_MENUS.map((menu) => {
        const Icon = menu.icon;
        const isActive = pathname === menu.href;

        return (
          <Link
            key={menu.href}
            href={menu.href}
            onClick={() => setMobileOpen(false)}
            className={`flex min-h-[42px] items-center justify-between rounded-2xl px-3.5 py-2.5 text-sm font-medium transition-all ${
              isActive
                ? "bg-gray-900 font-bold text-white shadow-sm"
                : "text-gray-700 hover:bg-white/75 hover:text-gray-900"
            }`}
          >
            <div className="flex min-w-0 items-center gap-3">
              <Icon className="h-4 w-4 shrink-0" />
              <span className="truncate">{menu.name}</span>
            </div>
            {menu.badge && (
              <span
                className={`ml-2 shrink-0 rounded-full px-2 py-0.5 text-xs font-bold ${
                  isActive ? "bg-blue-500 text-white" : "bg-amber-400/90 text-gray-950"
                }`}
              >
                {menu.badge}
              </span>
            )}
          </Link>
        );
      })}
    </div>
  );

  return (
    <div className="min-h-screen w-full lg:flex lg:items-start">
      {/* Sidebar Desktop: Menempel penuh dari atas sampai bawah layar */}
      <aside className="glass-card-strong hidden w-72 shrink-0 border-r border-white/80 p-5 lg:sticky lg:top-0 lg:flex lg:h-screen lg:flex-col lg:justify-between">
        {/* Header Brand */}
        <div className="mb-4 flex shrink-0 items-center gap-3 px-2">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-blue-600 text-white shadow-md">
            <Building2 className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-base font-extrabold tracking-tight text-gray-900">
              Kos Alika
            </h1>
            <p className="text-xs font-medium text-gray-500">Panel Pemilik Kos</p>
          </div>
        </div>

        {/* Daftar Menu (Scrollable jika layar pendek) */}
        <div className="min-h-0 flex-1 overflow-y-auto pr-1 no-scrollbar">
          {renderNavLinks()}
        </div>

        {/* Footer Tombol Keluar */}
        <div className="mt-3 shrink-0 border-t border-slate-200/80 pt-3">
          <button
            type="button"
            onClick={handleKeluar}
            className="flex min-h-[42px] w-full items-center gap-3 rounded-2xl px-3.5 py-2.5 text-sm font-bold text-rose-600 transition hover:bg-rose-50"
          >
            <LogOut className="h-4 w-4 shrink-0" />
            <span>Keluar</span>
          </button>
        </div>
      </aside>

      {/* Slide Drawer Mobile & Tablet (< 1024px) */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-gray-900/45 backdrop-blur-xs"
            onClick={() => setMobileOpen(false)}
          />
          <div className="glass-card-strong relative z-10 flex h-full w-72 max-w-[82vw] flex-col justify-between p-5">
            <div className="mb-4 flex shrink-0 items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-blue-600 text-white">
                  <Building2 className="h-4 w-4" />
                </div>
                <span className="text-base font-extrabold text-gray-900">Kos Alika</span>
              </div>
              <button
                onClick={() => setMobileOpen(false)}
                aria-label="Tutup Menu"
                className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-gray-700 shadow-xs"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="min-h-0 flex-1 overflow-y-auto no-scrollbar">
              {renderNavLinks()}
            </div>

            <div className="mt-3 shrink-0 border-t border-slate-200/80 pt-3">
              <button
                type="button"
                onClick={handleKeluar}
                className="flex min-h-[42px] w-full items-center gap-3 rounded-2xl px-3.5 py-2.5 text-sm font-bold text-rose-600 transition hover:bg-rose-50"
              >
                <LogOut className="h-4 w-4 shrink-0" />
                <span>Keluar</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Konten Utama */}
      <div className="min-w-0 flex-1">
        <header className="sticky top-0 z-30 flex items-center justify-between gap-3 px-4 py-3.5 sm:px-6 lg:px-8 lg:py-5">
          <div className="flex min-w-0 items-center gap-3">
            <button
              onClick={() => setMobileOpen(true)}
              aria-label="Buka Menu"
              className="glass-card flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-gray-900 lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="min-w-0">
              <h2 className="truncate text-base font-extrabold text-gray-900 sm:text-xl">
                Selamat Pagi, Pemilik Kos
              </h2>
              <p className="truncate text-xs text-gray-600">
                Pantau pembayaran, arus kas, dan hunian Kos Alika
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2 sm:gap-2.5">
            <Link
              href="/pemilik/pengingat"
              aria-label="Notifikasi"
              className="glass-card relative flex h-10 w-10 items-center justify-center rounded-full text-gray-800 transition hover:bg-white"
            >
              <Bell className="h-4 w-4" />
              <span className="absolute top-2 right-2.5 h-2 w-2 rounded-full bg-rose-500" />
            </Link>
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gray-900 text-xs font-bold text-white shadow-sm">
              PK
            </div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-7xl px-4 pb-12 sm:px-6 lg:px-8">
          {children}
        </main>
      </div>
    </div>
  );
}