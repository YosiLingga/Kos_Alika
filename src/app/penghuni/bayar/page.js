"use client";

import { useState, useEffect } from "react";
import {
  Copy,
  Check,
  Upload,
  CheckCircle2,
  CreditCard,
  Wallet,
  Receipt,
  Printer,
} from "lucide-react";
import GlassCard from "@/components/ui/GlassCard";
import StatusBadge from "@/components/ui/StatusBadge";
import { supabase } from "@/lib/supabase";

export default function BayarDanKuitansiPenghuniPage() {
  const [rekeningList, setRekeningList] = useState([]);
  const [tagihan, setTagihan] = useState(null);
  const [copiedId, setCopiedId] = useState(null);
  const [tujuanId, setTujuanId] = useState("");
  const [fileBukti, setFileBukti] = useState(null);
  const [uploading, setUploading] = useState(false);

  async function muatData() {
    if (!supabase) return;
    const [{ data: rek }, { data: tgh }] = await Promise.all([
      supabase
        .from("metode_pembayaran")
        .select("*")
        .eq("status_aktif", true)
        .order("created_at", { ascending: true }),
      supabase
        .from("tagihan_pembayaran")
        .select(`
          id, periode_bulan, nominal_tagihan, tanggal_jatuh_tempo, status, alasan_tolak,
          penghuni ( nama_lengkap ),
          penyewaan ( kamar ( nomor_kamar ) ),
          kuitansi ( nomor_kuitansi, tanggal_terbit )
        `)
        .order("created_at", { ascending: false })
        .limit(1)
        .maybeSingle(),
    ]);

    if (rek && rek.length > 0) {
      setRekeningList(rek);
      setTujuanId(rek[0].id);
    }
    if (tgh) setTagihan(tgh);
  }

  useEffect(() => {
    muatData();
  }, []);

  const handleCopy = (id, nomor) => {
    navigator.clipboard.writeText(nomor);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleUploadSubmit = async (e) => {
    e.preventDefault();
    if (!supabase || !tagihan || !fileBukti) return;
    setUploading(true);

    const ext = fileBukti.name.split(".").pop();
    const path = `bukti-bayar/${tagihan.id}-${Date.now()}.${ext}`;

    const { error: uploadErr } = await supabase.storage
      .from("kos-alika-media")
      .upload(path, fileBukti, { upsert: true });

    let publicUrl = "";
    if (!uploadErr) {
      const { data: urlData } = supabase.storage
        .from("kos-alika-media")
        .getPublicUrl(path);
      publicUrl = urlData?.publicUrl || "";
    }

    await supabase
      .from("tagihan_pembayaran")
      .update({
        metode_tujuan_id: tujuanId || null,
        bukti_url: publicUrl,
        status: "menunggu_verifikasi",
        tanggal_bayar: new Date().toISOString(),
      })
      .eq("id", tagihan.id);

    setUploading(false);
    muatData();
  };

  const labelStatus = (s) => {
    if (s === "terverifikasi") return "Terverifikasi";
    if (s === "menunggu_verifikasi") return "Menunggu verifikasi";
    if (s === "ditolak") return "Ditolak";
    if (s === "terlambat") return "Terlambat";
    return "Belum dibayar";
  };

  const kuitansiObj = Array.isArray(tagihan?.kuitansi)
    ? tagihan.kuitansi[0]
    : tagihan?.kuitansi;

  return (
    <div className="space-y-4 px-4 pt-6">
      <div>
        <h1 className="text-xl font-extrabold text-gray-900">Pembayaran Sewa</h1>
        <p className="text-xs text-gray-600">
          Salin rekening pemilik, unggah bukti transfer, atau cetak e-kuitansi lunas
        </p>
      </div>

      {/* Ringkasan Tagihan Aktif */}
      <GlassCard strong>
        <div className="flex items-center justify-between gap-2">
          <div>
            <p className="text-xs font-semibold text-gray-500">
              {tagihan?.periode_bulan || "Desember 2026"} •{" "}
              {tagihan?.penyewaan?.kamar?.nomor_kamar || "Kamar 03"}
            </p>
            <p className="mt-0.5 text-2xl font-extrabold text-gray-900">
              Rp{Number(tagihan?.nominal_tagihan || 800000).toLocaleString("id-ID")}
            </p>
          </div>
          <StatusBadge status={labelStatus(tagihan?.status)} />
        </div>

        {tagihan?.status === "ditolak" && tagihan?.alasan_tolak && (
          <p className="mt-3 rounded-xl bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700">
            Alasan penolakan: {tagihan.alasan_tolak}. Silakan unggah ulang bukti yang valid.
          </p>
        )}
      </GlassCard>

      {/* Kartu E-Kuitansi Digital (Muncul Otomatis Setelah Diverifikasi Pemilik) */}
      {tagihan?.status === "terverifikasi" && (
        <GlassCard strong className="border-emerald-300 bg-emerald-50/90">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-emerald-600 text-white">
                <Receipt className="h-5 w-5" />
              </div>
              <div>
                <p className="text-xs font-extrabold text-emerald-900">
                  E-Kuitansi Digital Resmi
                </p>
                <p className="text-sm font-extrabold text-gray-900">
                  {kuitansiObj?.nomor_kuitansi || "KWT-LUNAS-KOSALIKA"}
                </p>
                <p className="text-[11px] text-emerald-800">
                  Diterima dari {tagihan.penghuni?.nama_lengkap} • LUNAS
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex h-10 items-center gap-1.5 rounded-full bg-gray-900 px-4 text-xs font-bold text-white shadow-xs hover:bg-gray-800"
            >
              <Printer className="h-3.5 w-3.5" />
              <span>Cetak PDF</span>
            </button>
          </div>
        </GlassCard>
      )}

      {/* Daftar Rekening Bank & E-Wallet Pemilik */}
      <div className="space-y-2.5">
        <h2 className="text-xs font-extrabold tracking-wide text-gray-700 uppercase">
          Tujuan Transfer Resmi Kos Alika
        </h2>

        {rekeningList.map((rek) => (
          <GlassCard key={rek.id} className="p-4">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-blue-600/15 text-blue-700">
                  {rek.jenis_saluran === "Bank" ? (
                    <CreditCard className="h-5 w-5" />
                  ) : (
                    <Wallet className="h-5 w-5" />
                  )}
                </div>
                <div>
                  <p className="text-xs font-bold text-gray-500">{rek.nama_penyedia}</p>
                  <p className="text-base font-extrabold tracking-wide text-gray-900">
                    {rek.nomor_akun}
                  </p>
                  <p className="text-[11px] font-medium text-gray-600">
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
          </GlassCard>
        ))}
      </div>

      {/* Formulir Unggah Bukti Pembayaran */}
      {tagihan?.status !== "terverifikasi" && (
        <GlassCard strong>
          <h2 className="text-sm font-extrabold text-gray-900">Unggah Bukti Transfer</h2>

          {tagihan?.status === "menunggu_verifikasi" ? (
            <div className="mt-3 rounded-2xl bg-amber-50 p-4 text-center">
              <CheckCircle2 className="mx-auto mb-1.5 h-7 w-7 text-amber-600" />
              <p className="text-xs font-bold text-amber-900">
                Bukti Transfer Sedang Diverifikasi Pemilik
              </p>
              <p className="mt-1 text-[11px] text-amber-800">
                E-Kuitansi otomatis muncul di halaman ini setelah pembayaran diverifikasi.
              </p>
            </div>
          ) : (
            <form onSubmit={handleUploadSubmit} className="mt-3 space-y-3">
              <div>
                <label className="mb-1 block text-xs font-bold text-gray-700">
                  Rekening / E-Wallet Tujuan Transfer
                </label>
                <select
                  value={tujuanId}
                  onChange={(e) => setTujuanId(e.target.value)}
                  className="h-11 w-full rounded-2xl border border-gray-200 bg-white/90 px-3.5 text-xs font-semibold text-gray-900 outline-none"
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
                <label className="flex h-24 cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-blue-300 bg-white/60 px-4 text-center transition hover:bg-white/90">
                  <Upload className="mb-1 h-5 w-5 text-blue-600" />
                  <span className="text-xs font-bold text-gray-800">
                    {fileBukti?.name || "Ketuk untuk memilih foto bukti bayar"}
                  </span>
                  <span className="text-[10px] text-gray-500">JPG, PNG, atau PDF</span>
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
      )}
    </div>
  );
}