"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import {
  Bell,
  Megaphone,
  Upload,
  DoorOpen,
  Sparkles,
  ArrowUpRight,
} from "lucide-react";
import GlassCard from "@/components/ui/GlassCard";
import StatusBadge from "@/components/ui/StatusBadge";
import { supabase } from "@/lib/supabase";

export default function BerandaPenghuniPage() {
  const [pengumuman, setPengumuman] = useState({
    judul: "Info Pemeliharaan Toren Air",
    isi: "Besok pukul 09.00–11.00 WIB mohon tampung air secukupnya.",
  });

  useEffect(() => {
    async function ambilPengumuman() {
      if (!supabase) return;
      const { data } = await supabase
        .from("pengumuman_aturan")
        .select("judul, isi")
        .eq("jenis", "pengumuman")
        .eq("aktif", true)
        .order("created_at", { ascending: false })
        .limit(1)
        .maybeSingle();

      if (data) setPengumuman(data);
    }
    ambilPengumuman();
  }, []);

  return (
    <div className="space-y-4 px-4 pt-5 sm:px-6 md:pt-7">
      {/* Header Sapaan */}
      <header className="flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-gray-900 text-sm font-bold text-white shadow-sm">
            BD
          </div>
          <div className="min-w-0">
            <h1 className="truncate text-lg font-extrabold text-gray-900 md:text-2xl">
              Halo, Budi
            </h1>
            <p className="truncate text-xs text-gray-600 md:text-sm">
              Kamar 03 • Kos Alika
            </p>
          </div>
        </div>

        <Link
          href="/penghuni/lainnya"
          aria-label="Notifikasi"
          className="glass-card relative flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-gray-900 transition hover:bg-white"
        >
          <Bell className="h-5 w-5" />
          <span className="absolute top-2.5 right-2.5 flex h-4 w-4 items-center justify-center rounded-full bg-rose-500 text-[10px] font-bold text-white">
            2
          </span>
        </Link>
      </header>

      {/* Grid Responsif: 1 kolom di HP, 2 kolom (7:5) di Laptop */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12 lg:gap-6">
        {/* Kolom Kiri (Utama): Kartu Tagihan Sewa */}
        <div className="lg:col-span-7">
          <GlassCard strong href="/penghuni/bayar" className="h-full">
            <div className="flex flex-wrap items-center gap-2 pr-10">
              <StatusBadge status="Belum dibayar" />
              <span className="text-xs font-bold text-amber-700">
                Jatuh tempo H-3
              </span>
            </div>

            <p className="mt-4 text-xs font-semibold text-gray-500 md:text-sm">
              Tagihan Sewa Bulan Desember 2026
            </p>
            <p className="mt-1 text-3xl font-extrabold tracking-tight text-gray-900 md:text-4xl">
              Rp800.000
            </p>
            <p className="mt-1.5 text-xs text-gray-600 md:text-sm">
              Batas pembayaran: <span className="font-bold">5 Desember 2026</span>
            </p>

            <div className="mt-5">
              <div className="mb-1.5 flex justify-between text-xs font-semibold text-gray-500">
                <span>Sisa waktu bayar</span>
                <span className="text-amber-700">3 hari lagi</span>
              </div>
              <div className="h-2.5 w-full overflow-hidden rounded-full bg-gray-200/80">
                <div className="h-full w-4/5 rounded-full bg-blue-600" />
              </div>
            </div>

            <Link
              href="/penghuni/bayar"
              className="mt-6 flex h-12 w-full items-center justify-center gap-2 rounded-2xl bg-gray-900 text-xs font-bold text-white shadow-md transition hover:bg-gray-800 sm:text-sm"
            >
              <Upload className="h-4 w-4 shrink-0" />
              <span>Lihat Rekening & Unggah Bukti</span>
            </Link>
          </GlassCard>
        </div>

        {/* Kolom Kanan (Pendukung): Pengumuman + Info Kamar & Upgrade */}
        <div className="space-y-4 lg:col-span-5">
          {/* Banner Pengumuman */}
          <div className="glass-card flex items-center justify-between gap-3 rounded-3xl py-3.5 pr-3.5 pl-4">
            <div className="flex min-w-0 items-center gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gray-900 text-white">
                <Megaphone className="h-4 w-4" />
              </div>
              <div className="min-w-0">
                <p className="truncate text-xs font-bold text-gray-900 md:text-sm">
                  {pengumuman.judul}
                </p>
                <p className="line-clamp-2 text-[11px] text-gray-600 md:text-xs">
                  {pengumuman.isi}
                </p>
              </div>
            </div>
            <Link
              href="/penghuni/lainnya"
              aria-label="Baca pengumuman"
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white text-gray-900 shadow-xs"
            >
              <ArrowUpRight className="h-4 w-4" />
            </Link>
          </div>

          {/* 2 Kartu Ringkas */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <GlassCard className="p-4">
              <div className="mb-2 flex h-9 w-9 items-center justify-center rounded-2xl bg-blue-600/15 text-blue-700">
                <DoorOpen className="h-5 w-5" />
              </div>
              <p className="text-xs font-semibold text-gray-500">Kamar Saya</p>
              <p className="mt-0.5 text-base font-extrabold text-gray-900">
                Kamar 03
              </p>
              <p className="mt-0.5 text-[11px] text-gray-600">
                Kipas Angin + Meja
              </p>
            </GlassCard>

            <GlassCard href="/penghuni/upgrade" className="p-4">
              <div className="mb-2 flex h-9 w-9 items-center justify-center rounded-2xl bg-emerald-600/15 text-emerald-700">
                <Sparkles className="h-5 w-5" />
              </div>
              <p className="text-xs font-semibold text-gray-500">
                Fasilitas Tambahan
              </p>
              <p className="mt-0.5 text-base font-extrabold text-gray-900">
                Upgrade
              </p>
              <p className="mt-0.5 text-[11px] font-semibold text-blue-600">
                Tambah AC / Meja
              </p>
            </GlassCard>
          </div>
        </div>
      </div>
    </div>
  );
}