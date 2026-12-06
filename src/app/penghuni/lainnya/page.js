"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import {
  Megaphone,
  ShieldAlert,
  CalendarClock,
  LogOut,
  CheckCircle2,
} from "lucide-react";
import GlassCard from "@/components/ui/GlassCard";
import { supabase } from "@/lib/supabase";

export default function LainnyaPenghuniPage() {
  const [infoKos, setInfoKos] = useState([
    {
      id: "1",
      jenis: "pengumuman",
      judul: "Info Pemeliharaan Toren Air",
      isi: "Besok pukul 09.00–11.00 WIB akan dilakukan pengurasan toren air.",
    },
    {
      id: "2",
      jenis: "aturan",
      judul: "Jam Malam & Tamu",
      isi: "Tamu lawan jenis dilarang masuk ke dalam kamar. Gerbang utama dikunci pukul 22.30 WIB.",
    },
  ]);
  const [pengajuanSewa, setPengajuanSewa] = useState("");

  useEffect(() => {
    async function ambilInfo() {
      if (!supabase) return;
      const { data, error } = await supabase
        .from("pengumuman_aturan")
        .select("*")
        .eq("aktif", true)
        .order("created_at", { ascending: false });

      if (!error && data && data.length > 0) {
        setInfoKos(data);
      }
    }
    ambilInfo();
  }, []);

  return (
    <div className="space-y-5 px-4 pt-5 sm:px-6 md:pt-7">
      <div>
        <h1 className="text-xl font-extrabold text-gray-900 md:text-2xl">
          Informasi & Akun
        </h1>
        <p className="text-xs text-gray-600 md:text-sm">
          Pengumuman kos, tata tertib, dan konfirmasi kontrak sewa
        </p>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 lg:gap-6">
        <div className="space-y-4 lg:col-span-5">
          <GlassCard strong>
            <div className="flex items-center gap-2.5">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-blue-600/15 text-blue-700">
                <CalendarClock className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-sm font-extrabold text-gray-900">
                  Konfirmasi Masa Sewa
                </h2>
                <p className="text-[11px] text-gray-500">
                  Beritahu pemilik jika ingin perpanjang atau berhenti sewa
                </p>
              </div>
            </div>

            {pengajuanSewa ? (
              <div className="mt-4 flex items-center gap-2 rounded-2xl bg-emerald-50 p-3 text-xs font-bold text-emerald-800">
                <CheckCircle2 className="h-4 w-4 shrink-0" />
                <span>
                  Pengajuan “{pengajuanSewa}” telah dikirim ke
                  pemilik.
                </span>
              </div>
            ) : (
              <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => setPengajuanSewa("Perpanjang Sewa")}
                  className="h-11 rounded-2xl bg-gray-900 text-xs font-bold text-white hover:bg-gray-800"
                >
                  Ajukan Perpanjang
                </button>
                <button
                  type="button"
                  onClick={() => setPengajuanSewa("Berhenti Sewa (Check-out)")}
                  className="h-11 rounded-2xl border border-rose-200 bg-rose-50 text-xs font-bold text-rose-700 hover:bg-rose-100"
                >
                  Ajukan Berhenti Sewa
                </button>
              </div>
            )}
          </GlassCard>

          <Link
            href="/"
            className="flex h-12 w-full items-center justify-center gap-2 rounded-2xl border border-rose-200 bg-white/90 text-sm font-bold text-rose-600 shadow-xs transition hover:bg-rose-50"
          >
            <LogOut className="h-4 w-4" />
            <span>Keluar dari Akun</span>
          </Link>
        </div>

        <div className="space-y-3 lg:col-span-7">
          <h2 className="text-xs font-extrabold tracking-wide text-gray-700 uppercase">
            Pengumuman & Tata Tertib Kos Alika
          </h2>

          {infoKos.map((item) => (
            <GlassCard key={item.id} className="p-4">
              <div className="flex items-center gap-2">
                {item.jenis === "pengumuman" ? (
                  <Megaphone className="h-4 w-4 shrink-0 text-blue-600" />
                ) : (
                  <ShieldAlert className="h-4 w-4 shrink-0 text-amber-600" />
                )}
                <span className="text-[10px] font-extrabold tracking-wider text-gray-500 uppercase">
                  {item.jenis}
                </span>
              </div>
              <h3 className="mt-1 text-sm font-extrabold text-gray-900 md:text-base">
                {item.judul}
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-gray-600 md:text-sm">
                {item.isi}
              </p>
            </GlassCard>
          ))}
        </div>
      </div>
    </div>
  );
}