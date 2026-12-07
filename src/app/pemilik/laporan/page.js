"use client";

import { useState, useEffect } from "react";
import { Wrench, CheckCircle2, Clock } from "lucide-react";
import GlassCard from "@/components/ui/GlassCard";
import StatusBadge from "@/components/ui/StatusBadge";
import { supabase } from "@/lib/supabase";

export default function LaporanKerusakanPemilikPage() {
  const [laporanList, setLaporanList] = useState([]);
  const [catatanMap, setCatatanMap] = useState({});

  async function muatLaporan() {
    if (!supabase) return;
    const { data } = await supabase
      .from("laporan_kerusakan")
      .select(`
        id, lokasi, deskripsi, status, keterangan_pemilik, created_at,
        penghuni ( nama_lengkap ),
        kamar ( nomor_kamar )
      `)
      .order("created_at", { ascending: false });

    if (data) setLaporanList(data);
  }

  useEffect(() => {
    muatLaporan();
  }, []);

  const updateLaporan = async (id, statusBaru, lokasi) => {
    if (!supabase) return;
    const ket = catatanMap[id] || "Sedang ditindaklanjuti oleh pengelola kos.";
    await supabase
      .from("laporan_kerusakan")
      .update({
        status: statusBaru,
        keterangan_pemilik: ket,
      })
      .eq("id", id);

    await supabase.from("log_aktivitas").insert([
      {
        aksi: `Laporan ${statusBaru}`,
        entitas: "laporan_kerusakan",
        detail: `Laporan di ${lokasi} diubah ke status ${statusBaru}`,
      },
    ]);

    muatLaporan();
  };

  const labelStatus = (s) => {
    if (s === "diproses") return "Diproses";
    if (s === "selesai") return "Selesai";
    return "Dilaporkan";
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-extrabold text-gray-900">
          Tindak Lanjut Laporan Kerusakan
        </h1>
        <p className="text-xs text-gray-600">
          Perbarui status perbaikan fasilitas kamar dan area bersama kos
        </p>
      </div>

      <div className="space-y-3.5">
        {laporanList.map((item) => (
          <GlassCard key={item.id} strong className="p-4">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-amber-500/15 text-amber-700">
                  <Wrench className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-sm font-extrabold text-gray-900">
                    {item.lokasi}
                  </h3>
                  <p className="text-xs text-gray-500">
                    Pelapor: {item.penghuni?.nama_lengkap} ({item.kamar?.nomor_kamar})
                  </p>
                </div>
              </div>
              <StatusBadge status={labelStatus(item.status)} />
            </div>

            <p className="mt-3 text-xs leading-relaxed text-gray-700 sm:text-sm">
              {item.deskripsi}
            </p>

            {item.keterangan_pemilik && (
              <p className="mt-2 rounded-xl bg-blue-50/90 px-3 py-2 text-xs text-blue-800">
                <b>Catatan Pemilik:</b> {item.keterangan_pemilik}
              </p>
            )}

            {item.status !== "selesai" && (
              <div className="mt-3.5 flex flex-col gap-2 border-t border-white/80 pt-3 sm:flex-row">
                <input
                  type="text"
                  value={catatanMap[item.id] ?? item.keterangan_pemilik ?? ""}
                  onChange={(e) =>
                    setCatatanMap({ ...catatanMap, [item.id]: e.target.value })
                  }
                  placeholder="Tulis keterangan tindak lanjut / jadwal tukang..."
                  className="h-10 flex-1 rounded-2xl border border-gray-200 bg-white/95 px-3.5 text-xs outline-none focus:border-blue-600"
                />
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      updateLaporan(item.id, "diproses", item.lokasi)
                    }
                    className="inline-flex h-10 items-center gap-1.5 rounded-full bg-amber-600 px-4 text-xs font-bold text-white hover:bg-amber-700"
                  >
                    <Clock className="h-3.5 w-3.5" />
                    <span>Diproses</span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      updateLaporan(item.id, "selesai", item.lokasi)
                    }
                    className="inline-flex h-10 items-center gap-1.5 rounded-full bg-emerald-600 px-4 text-xs font-bold text-white hover:bg-emerald-700"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    <span>Selesai</span>
                  </button>
                </div>
              </div>
            )}
          </GlassCard>
        ))}
      </div>
    </div>
  );
}