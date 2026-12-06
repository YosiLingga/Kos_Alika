"use client";

import { useState, useEffect } from "react";
import { Sparkles, CheckCircle2 } from "lucide-react";
import GlassCard from "@/components/ui/GlassCard";
import StatusBadge from "@/components/ui/StatusBadge";
import { supabase } from "@/lib/supabase";

const KATALOG_CADANGAN = [
  {
    id: "u1",
    nama_item: "Upgrade Unit AC 1/2 PK",
    deskripsi: "Pemasangan unit AC baru termasuk perawatan rutin",
    tipe_biaya: "bulanan",
    harga: 250000,
  },
  {
    id: "u2",
    nama_item: "Meja Kerja & Kursi Ergonomis",
    deskripsi: "Penambahan set meja belajar kayu dan kursi",
    tipe_biaya: "sekali_bayar",
    harga: 150000,
  },
];

export default function UpgradePenghuniPage() {
  const [katalog, setKatalog] = useState(KATALOG_CADANGAN);
  const [diajukanId, setDiajukanId] = useState(null);
  const sewaSaatIni = 800000;

  useEffect(() => {
    async function ambilKatalog() {
      if (!supabase) return;
      const { data, error } = await supabase
        .from("katalog_upgrade")
        .select("*")
        .eq("status_aktif", true);

      if (!error && data && data.length > 0) {
        setKatalog(data);
      }
    }
    ambilKatalog();
  }, []);

  return (
    <div className="space-y-5 px-4 pt-5 sm:px-6 md:pt-7">
      <div>
        <h1 className="text-xl font-extrabold text-gray-900 md:text-2xl">
          Upgrade Kamar
        </h1>
        <p className="text-xs text-gray-600 md:text-sm">
          Tambahkan fasilitas ke Kamar 03 (sewa dasar Rp800.000/bln)
        </p>
      </div>

      {diajukanId && (
        <GlassCard strong className="border-emerald-300 bg-emerald-50/90">
          <div className="flex items-start gap-3">
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
            <div>
              <p className="text-xs font-extrabold text-emerald-900 md:text-sm">
                Pengajuan Upgrade Terkirim
              </p>
              <p className="mt-0.5 text-xs text-emerald-800">
                Pemilik kos akan meninjau permintaan dan menjadwalkan pemasangan.
              </p>
            </div>
          </div>
        </GlassCard>
      )}

      {/* Grid Responsif: 1 kolom di HP, 2 kolom di Laptop */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {katalog.map((item) => {
          const totalBaru =
            item.tipe_biaya === "bulanan" ? sewaSaatIni + item.harga : sewaSaatIni;

          return (
            <GlassCard key={item.id} strong className="flex flex-col justify-between">
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-blue-600/15 text-blue-700">
                      <Sparkles className="h-5 w-5" />
                    </div>
                    <div>
                      <h2 className="text-sm font-extrabold text-gray-900 md:text-base">
                        {item.nama_item}
                      </h2>
                      <p className="text-[11px] text-gray-500">
                        {item.tipe_biaya === "bulanan"
                          ? "Tarif tambahan bulanan"
                          : "Biaya sekali bayar"}
                      </p>
                    </div>
                  </div>
                  {diajukanId === item.id && <StatusBadge status="Diajukan" />}
                </div>

                <p className="mt-3 text-xs leading-relaxed text-gray-600 md:text-sm">
                  {item.deskripsi}
                </p>
              </div>

              <div className="mt-4">
                <div className="rounded-2xl bg-white/80 p-3.5 text-xs">
                  <div className="flex justify-between">
                    <span className="text-gray-500">Biaya Upgrade:</span>
                    <span className="font-extrabold text-blue-700">
                      +Rp{Number(item.harga).toLocaleString("id-ID")}
                      {item.tipe_biaya === "bulanan" ? "/bln" : " (1x)"}
                    </span>
                  </div>
                  <div className="mt-1.5 flex justify-between border-t border-gray-200/70 pt-1.5">
                    <span className="text-gray-500">Simulasi Sewa Bulan Depan:</span>
                    <span className="font-extrabold text-gray-900">
                      Rp{totalBaru.toLocaleString("id-ID")}/bln
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setDiajukanId(item.id)}
                  disabled={diajukanId === item.id}
                  className="mt-3.5 h-11 w-full rounded-2xl bg-gray-900 text-xs font-bold text-white transition hover:bg-gray-800 disabled:bg-emerald-600"
                >
                  {diajukanId === item.id ? "Sudah Diajukan" : "Ajukan Upgrade Ini"}
                </button>
              </div>
            </GlassCard>
          );
        })}
      </div>
    </div>
  );
}