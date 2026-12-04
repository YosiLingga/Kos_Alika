"use client";

import { use } from "react";
import Link from "next/link";
import { ArrowLeft, Layers } from "lucide-react";
import GlassCard from "@/components/ui/GlassCard";

const JUDUL_MODUL = {
  penghuni: "Data Penghuni Kos",
  penyewaan: "Kontrak Penyewaan",
  keuangan: "Keuangan & Pengeluaran Operasional",
  rekap: "Rekap & Riwayat Keuangan",
  upgrade: "Kelola Permintaan Upgrade Kamar",
  laporan: "Tindak Lanjut Laporan Kerusakan",
  pengingat: "Pengingat Jatuh Tempo & WhatsApp",
  pengumuman: "Pengumuman & Aturan Kos",
  log: "Log Aktivitas Sistem",
};

export default function ModulPemilikPlaceholderPage({ params }) {
  const { modul } = use(params);
  const judul = JUDUL_MODUL[modul] || `Modul ${modul}`;

  return (
    <div className="space-y-4">
      <Link
        href="/pemilik"
        className="inline-flex min-h-[40px] items-center gap-2 text-xs font-bold text-gray-700 hover:text-gray-900"
      >
        <ArrowLeft className="h-4 w-4" />
        <span>Kembali ke Dashboard</span>
      </Link>

      <GlassCard strong className="p-6">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-blue-600/15 text-blue-700">
            <Layers className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-lg font-extrabold text-gray-900 sm:text-xl">{judul}</h1>
            <p className="text-xs text-gray-600">
              Siap dikembangkan oleh anggota tim pada file{" "}
              <code className="rounded bg-white px-1.5 py-0.5 font-mono text-[11px] text-blue-700">
                src/app/pemilik/{modul}/page.js
              </code>
            </p>
          </div>
        </div>
      </GlassCard>
    </div>
  );
}