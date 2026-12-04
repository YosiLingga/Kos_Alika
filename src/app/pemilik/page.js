"use client";

import { useState } from "react";
import {
  TrendingUp,
  TrendingDown,
  AlertCircle,
  Clock,
  DoorOpen,
  Send,
  CheckCircle,
  UserCheck,
} from "lucide-react";
import GlassCard from "@/components/ui/GlassCard";
import { buatLinkWhatsApp } from "@/lib/whatsapp";

const FILTER_TABS = ["Semua", "Pemasukan", "Pengeluaran", "Belum Bayar"];

const TINDAKAN_HARI_INI = [
  {
    id: 1,
    judul: "Budi — Kamar 03 (Jatuh tempo besok • Rp800.000)",
    keterangan: "Email pengingat otomatis ke penghuni & pemilik sudah terkirim",
    tipe: "wa",
    waUrl: buatLinkWhatsApp({
      namaPanggilan: "Budi",
      nomorHp: "081234567890",
      nomorKamar: "Kamar 03",
      tanggalJatuhTempo: "5 Desember 2026",
      nominal: 800000,
    }),
  },
  {
    id: 2,
    judul: "Sari — Kamar 05 (Bukti transfer BCA masuk)",
    keterangan: "Menunggu verifikasi mutasi Rp800.000",
    tipe: "periksa",
    href: "/pemilik/pembayaran",
  },
  {
    id: 3,
    judul: "Pendaftar Baru (Menunggu persetujuan akun)",
    keterangan: "Tinjau data pendaftar lalu kirim email persetujuan otomatis",
    tipe: "tinjau",
    href: "/pemilik/persetujuan",
  },
];

export default function DashboardPemilikPage() {
  const [activeTab, setActiveTab] = useState("Semua");

  return (
    <div className="space-y-5 sm:space-y-6">
      <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
        {FILTER_TABS.map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`min-h-[40px] shrink-0 rounded-full px-4 py-2 text-xs font-bold transition-all sm:px-5 ${
              activeTab === tab
                ? "bg-gray-900 text-white shadow-md"
                : "glass-card text-gray-700 hover:bg-white/95"
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 xl:grid-cols-4">
        <GlassCard href="/pemilik/rekap" className="p-4">
          <div className="mb-2 flex h-9 w-9 items-center justify-center rounded-2xl bg-rose-500/15 text-rose-600">
            <AlertCircle className="h-5 w-5" />
          </div>
          <p className="text-2xl font-extrabold text-gray-900">4</p>
          <p className="text-xs font-semibold text-gray-600">Belum Bayar</p>
        </GlassCard>

        <GlassCard href="/pemilik/pembayaran" className="p-4">
          <div className="mb-2 flex h-9 w-9 items-center justify-center rounded-2xl bg-amber-500/15 text-amber-600">
            <Clock className="h-5 w-5" />
          </div>
          <p className="text-2xl font-extrabold text-gray-900">2</p>
          <p className="text-xs font-semibold text-gray-600">Menunggu Verifikasi</p>
        </GlassCard>

        <GlassCard href="/pemilik/pengingat" className="p-4">
          <div className="mb-2 flex h-9 w-9 items-center justify-center rounded-2xl bg-blue-600/15 text-blue-600">
            <Send className="h-5 w-5" />
          </div>
          <p className="text-2xl font-extrabold text-gray-900">3</p>
          <p className="text-xs font-semibold text-gray-600">Jatuh Tempo 3 Hari</p>
        </GlassCard>

        <GlassCard href="/pemilik/kamar" className="p-4">
          <div className="mb-2 flex h-9 w-9 items-center justify-center rounded-2xl bg-emerald-500/15 text-emerald-600">
            <DoorOpen className="h-5 w-5" />
          </div>
          <p className="text-2xl font-extrabold text-gray-900">11/14</p>
          <p className="text-xs font-semibold text-gray-600">Kamar Terisi</p>
        </GlassCard>
      </div>

      {(activeTab === "Semua" ||
        activeTab === "Pemasukan" ||
        activeTab === "Pengeluaran") && (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {activeTab !== "Pengeluaran" && (
            <GlassCard strong href="/pemilik/rekap">
              <div className="flex items-center gap-3 pr-9">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-blue-600 text-white shadow-xs">
                  <TrendingUp className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <p className="truncate text-xs font-bold text-gray-500">
                    Total Pemasukan (Bulan Ini)
                  </p>
                  <p className="truncate text-xl font-extrabold text-gray-900 sm:text-2xl">
                    Rp8.800.000
                  </p>
                </div>
              </div>
              <p className="mt-3 text-xs font-bold text-emerald-600">
                ↑ 12% dibanding bulan lalu (11 kamar lunas)
              </p>
            </GlassCard>
          )}

          {activeTab !== "Pemasukan" && (
            <GlassCard strong href="/pemilik/keuangan">
              <div className="flex items-center gap-3 pr-9">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-gray-900 text-white shadow-xs">
                  <TrendingDown className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <p className="truncate text-xs font-bold text-gray-500">
                    Total Pengeluaran (Listrik, Air, Perbaikan)
                  </p>
                  <p className="truncate text-xl font-extrabold text-gray-900 sm:text-2xl">
                    Rp1.450.000
                  </p>
                </div>
              </div>
              <p className="mt-3 text-xs font-bold text-blue-700">
                Saldo Bersih Sementara: Rp7.350.000
              </p>
            </GlassCard>
          )}
        </div>
      )}

      <GlassCard strong>
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-base font-extrabold text-gray-900">
              Perlu Tindakan Hari Ini
            </h3>
            <p className="text-xs text-gray-600">
              Peringatan jatuh tempo otomatis juga dikirim ke email pemilik
            </p>
          </div>
          <span className="rounded-full bg-gray-900 px-3 py-1 text-xs font-bold text-white">
            {TINDAKAN_HARI_INI.length} Tugas
          </span>
        </div>

        <div className="space-y-3">
          {TINDAKAN_HARI_INI.map((item) => (
            <div
              key={item.id}
              className="flex flex-col justify-between gap-3 rounded-2xl border border-white/95 bg-white/80 p-4 sm:flex-row sm:items-center"
            >
              <div className="min-w-0">
                <p className="text-sm font-bold text-gray-900">{item.judul}</p>
                <p className="mt-0.5 text-xs text-gray-600">{item.keterangan}</p>
              </div>

              {item.tipe === "wa" ? (
                <a
                  href={item.waUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-10 w-full shrink-0 items-center justify-center gap-1.5 rounded-full bg-emerald-600 px-4 text-xs font-bold text-white shadow-xs transition hover:bg-emerald-700 sm:w-auto"
                >
                  <Send className="h-3.5 w-3.5" />
                  <span>Kirim WA</span>
                </a>
              ) : (
                <a
                  href={item.href}
                  className="inline-flex h-10 w-full shrink-0 items-center justify-center gap-1.5 rounded-full bg-gray-900 px-4 text-xs font-bold text-white shadow-xs transition hover:bg-gray-800 sm:w-auto"
                >
                  {item.tipe === "periksa" ? (
                    <CheckCircle className="h-3.5 w-3.5" />
                  ) : (
                    <UserCheck className="h-3.5 w-3.5" />
                  )}
                  <span>{item.tipe === "periksa" ? "Periksa Bukti" : "Tinjau Akun"}</span>
                </a>
              )}
            </div>
          ))}
        </div>
      </GlassCard>
    </div>
  );
}