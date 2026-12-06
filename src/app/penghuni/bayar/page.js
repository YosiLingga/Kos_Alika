"use client";

import { useState, useEffect } from "react";
import {
  Copy,
  Check,
  Upload,
  CheckCircle2,
  CreditCard,
  Wallet,
} from "lucide-react";
import GlassCard from "@/components/ui/GlassCard";
import StatusBadge from "@/components/ui/StatusBadge";
import { supabase } from "@/lib/supabase";

const REKENING_CADANGAN = [
  {
    id: "bca",
    jenis_saluran: "Bank",
    nama_penyedia: "Bank BCA",
    nomor_akun: "8420918273",
    atas_nama: "Siti Alika Rahma",
    catatan: "Tuliskan nomor kamar di berita transfer",
  },
  {
    id: "dana",
    jenis_saluran: "E-Wallet",
    nama_penyedia: "DANA / GoPay",
    nomor_akun: "081234567890",
    atas_nama: "Siti Alika Rahma",
    catatan: "Bebas biaya admin antar sesama DANA",
  },
];

export default function BayarPenghuniPage() {
  const [rekeningList, setRekeningList] = useState(REKENING_CADANGAN);
  const [copiedId, setCopiedId] = useState(null);
  const [tujuanTransfer, setTujuanTransfer] = useState("bca");
  const [fileBukti, setFileBukti] = useState(null);
  const [statusBayar, setStatusBayar] = useState("Belum dibayar");
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    async function ambilRekeningAktif() {
      if (!supabase) return;
      const { data, error } = await supabase
        .from("metode_pembayaran")
        .select("*")
        .eq("status_aktif", true);

      if (!error && data && data.length > 0) {
        setRekeningList(data);
        setTujuanTransfer(data[0].id);
      }
    }
    ambilRekeningAktif();
  }, []);

  const handleCopy = (id, nomor) => {
    navigator.clipboard.writeText(nomor);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleUploadSubmit = async (e) => {
    e.preventDefault();
    setUploading(true);

    if (supabase && fileBukti) {
      const namaUnik = `bukti-${Date.now()}-${fileBukti.name.replace(/\s+/g, "-")}`;
      await supabase.storage
        .from("kos-alika-media")
        .upload(`bukti-bayar/${namaUnik}`, fileBukti);
    }

    setUploading(false);
    setStatusBayar("Menunggu verifikasi");
  };

  return (
    <div className="space-y-5 px-4 pt-5 sm:px-6 md:pt-7">
      <div>
        <h1 className="text-xl font-extrabold text-gray-900 md:text-2xl">
          Pembayaran Sewa
        </h1>
        <p className="text-xs text-gray-600 md:text-sm">
          Salin rekening tujuan pemilik lalu unggah bukti transfer Anda
        </p>
      </div>

      {/* Grid Responsif: 1 kolom di HP, 2 kolom di Laptop */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 lg:gap-6">
        {/* Kolom Kiri: Tagihan & Daftar Rekening */}
        <div className="space-y-4 lg:col-span-6">
          <GlassCard strong>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="text-xs font-semibold text-gray-500">
                  Desember 2026 • Kamar 03
                </p>
                <p className="mt-0.5 text-2xl font-extrabold text-gray-900 md:text-3xl">
                  Rp800.000
                </p>
              </div>
              <StatusBadge status={statusBayar} />
            </div>
          </GlassCard>

          <div className="space-y-2.5">
            <h2 className="text-xs font-extrabold tracking-wide text-gray-700 uppercase">
              Tujuan Transfer Resmi Kos Alika
            </h2>

            {rekeningList.map((rek) => (
              <GlassCard key={rek.id} className="p-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-blue-600/15 text-blue-700">
                      {rek.jenis_saluran === "Bank" ? (
                        <CreditCard className="h-5 w-5" />
                      ) : (
                        <Wallet className="h-5 w-5" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-gray-500">
                        {rek.nama_penyedia}
                      </p>
                      <p className="break-all text-base font-extrabold tracking-wide text-gray-900">
                        {rek.nomor_akun}
                      </p>
                      <p className="truncate text-[11px] font-medium text-gray-600">
                        a.n. {rek.atas_nama}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleCopy(rek.id, rek.nomor_akun)}
                    className="flex h-10 shrink-0 items-center gap-1.5 rounded-full bg-gray-900 px-3.5 text-xs font-bold text-white transition active:scale-95"
                  >
                    {copiedId === rek.id ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-emerald-400" />
                        <span>Tersalin</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" />
                        <span>Salin</span>
                      </>
                    )}
                  </button>
                </div>
                {rek.catatan && (
                  <p className="mt-2.5 border-t border-white/80 pt-2 text-[11px] text-gray-500">
                    Catatan: {rek.catatan}
                  </p>
                )}
              </GlassCard>
            ))}
          </div>
        </div>

        {/* Kolom Kanan: Form Unggah Bukti Transfer */}
        <div className="lg:col-span-6">
          <GlassCard strong>
            <h2 className="text-base font-extrabold text-gray-900">
              Unggah Bukti Transfer
            </h2>
            <p className="mt-0.5 text-xs text-gray-500">
              Pastikan nominal dan tanggal transfer terlihat jelas pada gambar
            </p>

            {statusBayar === "Menunggu verifikasi" ? (
              <div className="mt-4 rounded-2xl bg-amber-50 p-5 text-center">
                <CheckCircle2 className="mx-auto mb-2 h-8 w-8 text-amber-600" />
                <p className="text-sm font-bold text-amber-900">
                  Bukti Transfer Berhasil Dikirim
                </p>
                <p className="mt-1 text-xs text-amber-800">
                  Pemilik kos telah menerima notifikasi dan akan segera memverifikasi
                  pembayaran Anda.
                </p>
              </div>
            ) : (
              <form onSubmit={handleUploadSubmit} className="mt-4 space-y-4">
                <div>
                  <label className="mb-1 block text-xs font-bold text-gray-700">
                    Rekening / E-Wallet Tujuan Transfer
                  </label>
                  <select
                    value={tujuanTransfer}
                    onChange={(e) => setTujuanTransfer(e.target.value)}
                    className="h-11 w-full rounded-2xl border border-gray-200 bg-white/95 px-3.5 text-xs font-semibold text-gray-900 outline-none focus:border-blue-600"
                  >
                    {rekeningList.map((r) => (
                      <option key={r.id} value={r.id}>
                        {r.nama_penyedia} — {r.nomor_akun} (a.n. {r.atas_nama})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-bold text-gray-700">
                    Foto / Tangkap Layar Struk Transfer
                  </label>
                  <label className="flex h-32 cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-blue-300 bg-white/70 px-4 text-center transition hover:bg-white/95">
                    <Upload className="mb-1.5 h-6 w-6 text-blue-600" />
                    <span className="max-w-full truncate text-xs font-bold text-gray-800">
                      {fileBukti?.name || "Ketuk untuk memilih foto bukti bayar"}
                    </span>
                    <span className="mt-0.5 text-[11px] text-gray-500">
                      JPG, PNG, atau PDF (Maks. 5MB)
                    </span>
                    <input
                      type="file"
                      accept="image/*,.pdf"
                      required
                      onChange={(e) => setFileBukti(e.target.files?.[0] || null)}
                      className="hidden"
                    />
                  </label>
                </div>

                <button
                  type="submit"
                  disabled={uploading}
                  className="h-12 w-full rounded-2xl bg-blue-600 text-sm font-bold text-white shadow-md transition hover:bg-blue-700 disabled:opacity-60"
                >
                  {uploading ? "Mengunggah Bukti..." : "Kirim Bukti Pembayaran"}
                </button>
              </form>
            )}
          </GlassCard>
        </div>
      </div>
    </div>
  );
}