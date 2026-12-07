"use client";

import { useState, useEffect } from "react";
import { Printer, TrendingUp, TrendingDown, Calculator } from "lucide-react";
import GlassCard from "@/components/ui/GlassCard";
import StatusBadge from "@/components/ui/StatusBadge";
import { supabase } from "@/lib/supabase";

export default function RekapKeuanganPage() {
  const [tagihanList, setTagihanList] = useState([]);
  const [totalKeluar, setTotalKeluar] = useState(0);
  const [filterStatus, setFilterStatus] = useState("semua");

  useEffect(() => {
    async function muatRekap() {
      if (!supabase) return;
      const [{ data: tagihan }, { data: keluar }] = await Promise.all([
        supabase
          .from("tagihan_pembayaran")
          .select(`
            id, periode_bulan, nominal_tagihan, tanggal_jatuh_tempo, status,
            penghuni ( nama_lengkap ),
            penyewaan ( kamar ( nomor_kamar ) )
          `)
          .order("tanggal_jatuh_tempo", { ascending: false }),
        supabase.from("pengeluaran").select("nominal"),
      ]);

      if (tagihan) setTagihanList(tagihan);
      if (keluar) {
        setTotalKeluar(
          keluar.reduce((acc, item) => acc + Number(item.nominal || 0), 0)
        );
      }
    }
    muatRekap();
  }, []);

  const totalMasuk = tagihanList
    .filter((t) => t.status === "terverifikasi")
    .reduce((acc, t) => acc + Number(t.nominal_tagihan || 0), 0);

  const saldoBersih = totalMasuk - totalKeluar;

  const listTampil = tagihanList.filter((t) => {
    if (filterStatus === "lunas") return t.status === "terverifikasi";
    if (filterStatus === "belum") return t.status !== "terverifikasi";
    return true;
  });

  const labelStatus = (s) => {
    if (s === "terverifikasi") return "Terverifikasi";
    if (s === "menunggu_verifikasi") return "Menunggu verifikasi";
    if (s === "terlambat") return "Terlambat";
    return "Belum dibayar";
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-extrabold text-gray-900">
            Rekap & Riwayat Keuangan
          </h1>
          <p className="text-xs text-gray-600">
            Ringkasan pemasukan sewa, biaya pengeluaran, dan status tagihan penghuni
          </p>
        </div>

        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex h-10 items-center gap-2 rounded-full bg-gray-900 px-4 text-xs font-bold text-white shadow-sm hover:bg-gray-800"
        >
          <Printer className="h-4 w-4" />
          <span>Cetak Laporan</span>
        </button>
      </div>

      {/* 3 Kartu Ringkasan Keuangan */}
      <div className="grid grid-cols-1 gap-3.5 md:grid-cols-3">
        <GlassCard strong>
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-emerald-600 text-white">
              <TrendingUp className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs font-bold text-gray-500">Pemasukan Lunas</p>
              <p className="text-xl font-extrabold text-gray-900">
                Rp{totalMasuk.toLocaleString("id-ID")}
              </p>
            </div>
          </div>
        </GlassCard>

        <GlassCard strong>
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-rose-600 text-white">
              <TrendingDown className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs font-bold text-gray-500">Total Pengeluaran</p>
              <p className="text-xl font-extrabold text-gray-900">
                Rp{totalKeluar.toLocaleString("id-ID")}
              </p>
            </div>
          </div>
        </GlassCard>

        <GlassCard strong>
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-blue-600 text-white">
              <Calculator className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs font-bold text-gray-500">Selisih Bersih</p>
              <p className="text-xl font-extrabold text-blue-700">
                Rp{saldoBersih.toLocaleString("id-ID")}
              </p>
            </div>
          </div>
        </GlassCard>
      </div>

      {/* Filter Kapsul */}
      <div className="flex gap-2">
        {[
          { id: "semua", label: "Semua Tagihan" },
          { id: "lunas", label: "Sudah Lunas" },
          { id: "belum", label: "Belum Lunas" },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setFilterStatus(tab.id)}
            className={`h-10 rounded-full px-4 text-xs font-bold transition ${
              filterStatus === tab.id
                ? "bg-gray-900 text-white"
                : "glass-card text-gray-700 hover:bg-white"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Daftar Tagihan */}
      <div className="space-y-2.5">
        {listTampil.map((t) => (
          <GlassCard key={t.id} className="p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-sm font-extrabold text-gray-900">
                  {t.penghuni?.nama_lengkap} •{" "}
                  {t.penyewaan?.kamar?.nomor_kamar || "Kamar"}
                </h3>
                <p className="text-xs text-gray-500">
                  Periode {t.periode_bulan} • Jatuh tempo: {t.tanggal_jatuh_tempo}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <p className="text-sm font-extrabold text-gray-900">
                  Rp{Number(t.nominal_tagihan).toLocaleString("id-ID")}
                </p>
                <StatusBadge status={labelStatus(t.status)} />
              </div>
            </div>
          </GlassCard>
        ))}
      </div>
    </div>
  );
}