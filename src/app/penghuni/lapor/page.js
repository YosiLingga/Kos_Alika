"use client";

import { useState } from "react";
import { Wrench, Upload, CheckCircle2 } from "lucide-react";
import GlassCard from "@/components/ui/GlassCard";
import StatusBadge from "@/components/ui/StatusBadge";

export default function LaporKerusakanPage() {
  const [lokasi, setLokasi] = useState("");
  const [deskripsi, setDeskripsi] = useState("");
  const [namaFoto, setNamaFoto] = useState("");
  const [riwayat, setRiwayat] = useState([
    {
      id: 1,
      lokasi: "Kamar Mandi Luar Lt. 1",
      deskripsi: "Keran air menetes terus saat ditutup rapat",
      status: "Diproses",
      tanggal: "1 Desember 2026",
    },
  ]);

  const handleKirim = (e) => {
    e.preventDefault();
    setRiwayat([
      {
        id: Date.now(),
        lokasi,
        deskripsi,
        status: "Dilaporkan",
        tanggal: "Hari ini",
      },
      ...riwayat,
    ]);
    setLokasi("");
    setDeskripsi("");
    setNamaFoto("");
  };

  return (
    <div className="space-y-5 px-4 pt-5 sm:px-6 md:pt-7">
      <div>
        <h1 className="text-xl font-extrabold text-gray-900 md:text-2xl">
          Laporan Kerusakan
        </h1>
        <p className="text-xs text-gray-600 md:text-sm">
          Laporkan kendala fasilitas kamar atau area bersama kos
        </p>
      </div>

      {/* Grid Responsif: 1 kolom di HP, 2 kolom (5:7) di Laptop */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 lg:gap-6">
        <div className="lg:col-span-5">
          <GlassCard strong>
            <h2 className="text-base font-extrabold text-gray-900">
              Buat Laporan Baru
            </h2>
            <form onSubmit={handleKirim} className="mt-3.5 space-y-3.5">
              <div>
                <label className="mb-1 block text-xs font-bold text-gray-700">
                  Lokasi Kerusakan *
                </label>
                <input
                  type="text"
                  required
                  value={lokasi}
                  onChange={(e) => setLokasi(e.target.value)}
                  placeholder="Contoh: Lampu Kamar 03 / WiFi Lantai 2"
                  className="h-11 w-full rounded-2xl border border-gray-200 bg-white/95 px-3.5 text-sm outline-none focus:border-blue-600"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-gray-700">
                  Keterangan Detail *
                </label>
                <textarea
                  rows={3}
                  required
                  value={deskripsi}
                  onChange={(e) => setDeskripsi(e.target.value)}
                  placeholder="Jelaskan kondisi kerusakan secara singkat..."
                  className="w-full rounded-2xl border border-gray-200 bg-white/95 p-3.5 text-sm outline-none focus:border-blue-600"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-gray-700">
                  Foto Kerusakan{" "}
                  <span className="font-normal text-gray-400">(Opsional)</span>
                </label>
                <label className="flex h-20 cursor-pointer items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-blue-300 bg-white/70 px-3 text-xs font-bold text-gray-700 hover:bg-white">
                  <Upload className="h-4 w-4 text-blue-600" />
                  <span className="truncate">
                    {namaFoto || "Pilih foto kerusakan"}
                  </span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => setNamaFoto(e.target.files?.[0]?.name || "")}
                    className="hidden"
                  />
                </label>
              </div>

              <button
                type="submit"
                className="flex h-12 w-full items-center justify-center gap-2 rounded-2xl bg-gray-900 text-sm font-bold text-white transition hover:bg-gray-800"
              >
                <Wrench className="h-4 w-4" />
                <span>Kirim Laporan</span>
              </button>
            </form>
          </GlassCard>
        </div>

        <div className="space-y-3 lg:col-span-7">
          <h2 className="text-xs font-extrabold tracking-wide text-gray-700 uppercase">
            Riwayat Laporan Anda
          </h2>
          {riwayat.map((item) => (
            <GlassCard key={item.id} className="p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-sm font-extrabold text-gray-900">
                  {item.lokasi}
                </p>
                <StatusBadge status={item.status} />
              </div>
              <p className="mt-1.5 text-xs text-gray-600 md:text-sm">
                {item.deskripsi}
              </p>
              <p className="mt-2.5 flex items-center gap-1 text-[11px] font-medium text-gray-400">
                <CheckCircle2 className="h-3.5 w-3.5" />
                <span>Dikirim: {item.tanggal}</span>
              </p>
            </GlassCard>
          ))}
        </div>
      </div>
    </div>
  );
}