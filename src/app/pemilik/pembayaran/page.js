"use client";

import { useState, useEffect } from "react";
import {
  CheckCircle2,
  XCircle,
  CreditCard,
  Plus,
  ExternalLink,
  Receipt,
} from "lucide-react";
import GlassCard from "@/components/ui/GlassCard";
import StatusBadge from "@/components/ui/StatusBadge";
import { supabase } from "@/lib/supabase";

export default function PembayaranDanRekeningPemilikPage() {
  const [tagihanList, setTagihanList] = useState([]);
  const [rekeningList, setRekeningList] = useState([]);
  const [alasanMap, setAlasanMap] = useState({});
  const [infoPesan, setInfoPesan] = useState("");

  // Form tambah rekening tujuan
  const [jenisSaluran, setJenisSaluran] = useState("Bank");
  const [namaPenyedia, setNamaPenyedia] = useState("");
  const [nomorAkun, setNomorAkun] = useState("");
  const [atasNama, setAtasNama] = useState("");

  async function muatSemua() {
    if (!supabase) return;
    const [{ data: tagihan }, { data: rek }] = await Promise.all([
      supabase
        .from("tagihan_pembayaran")
        .select(`
          id, periode_bulan, nominal_tagihan, tanggal_jatuh_tempo, metode_bayar, bukti_url, status,
          penghuni ( nama_lengkap, users ( email ) ),
          penyewaan ( kamar ( nomor_kamar ) ),
          kuitansi ( nomor_kuitansi )
        `)
        .order("created_at", { ascending: false }),
      supabase
        .from("metode_pembayaran")
        .select("*")
        .order("created_at", { ascending: true }),
    ]);

    if (tagihan) setTagihanList(tagihan);
    if (rek) setRekeningList(rek);
  }

  useEffect(() => {
    muatSemua();
  }, []);

  const handleVerifikasi = async (t) => {
    if (!supabase) return;
    const nomorKuitansi = `KWT-${new Date().getFullYear()}-${Date.now()
      .toString()
      .slice(-5)}`;
    const nomorKamar = t.penyewaan?.kamar?.nomor_kamar || "Kamar";

    await supabase
      .from("tagihan_pembayaran")
      .update({
        status: "terverifikasi",
        tanggal_verifikasi: new Date().toISOString(),
      })
      .eq("id", t.id);

    await supabase.from("kuitansi").insert([
      {
        pembayaran_id: t.id,
        nomor_kuitansi: nomorKuitansi,
        nominal: t.nominal_tagihan,
        penerima_nama: t.penghuni?.nama_lengkap || "Penghuni",
        kamar_nomor: nomorKamar,
      },
    ]);

    await supabase.from("log_aktivitas").insert([
      {
        aksi: "Verifikasi Pembayaran",
        entitas: "tagihan_pembayaran",
        detail: `Lunas ${t.penghuni?.nama_lengkap} (${nomorKamar}) • E-Kuitansi ${nomorKuitansi}`,
      },
    ]);

    const emailPenghuni = t.penghuni?.users?.email;
    if (emailPenghuni && !emailPenghuni.endsWith(".local")) {
      await fetch("/api/kirim-email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          tujuan: emailPenghuni,
          subjek: `E-Kuitansi Lunas ${nomorKuitansi} — Kos Alika`,
          isiHtml: `<p>Halo <b>${t.penghuni?.nama_lengkap}</b>,</p><p>Pembayaran sewa <b>${nomorKamar}</b> sebesar <b>Rp${Number(t.nominal_tagihan).toLocaleString("id-ID")}</b> telah terverifikasi. Nomor E-Kuitansi Anda: <b>${nomorKuitansi}</b>.</p>`,
        }),
      });
    }

    setInfoPesan(`Pembayaran terverifikasi. E-Kuitansi ${nomorKuitansi} otomatis diterbitkan.`);
    muatSemua();
  };

  const handleTolak = async (t) => {
    if (!supabase) return;
    const alasan = alasanMap[t.id] || "Nominal atau foto bukti transfer tidak jelas.";
    await supabase
      .from("tagihan_pembayaran")
      .update({ status: "ditolak", alasan_tolak: alasan })
      .eq("id", t.id);

    setInfoPesan(`Bukti transfer ${t.penghuni?.nama_lengkap} ditolak.`);
    muatSemua();
  };

  const handleTambahRekening = async (e) => {
    e.preventDefault();
    if (!supabase) return;
    await supabase.from("metode_pembayaran").insert([
      {
        jenis_saluran: jenisSaluran,
        nama_penyedia: namaPenyedia.trim(),
        nomor_akun: nomorAkun.trim(),
        atas_nama: atasNama.trim(),
        status_aktif: true,
      },
    ]);
    setNamaPenyedia("");
    setNomorAkun("");
    setAtasNama("");
    muatSemua();
  };

  const labelStatus = (s) => {
    if (s === "terverifikasi") return "Terverifikasi";
    if (s === "menunggu_verifikasi") return "Menunggu verifikasi";
    if (s === "ditolak") return "Ditolak";
    if (s === "terlambat") return "Terlambat";
    return "Belum dibayar";
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-extrabold text-gray-900">
          Verifikasi Pembayaran & Rekening Kos
        </h1>
        <p className="text-xs text-gray-600">
          Periksa bukti transfer penghuni, terbitkan e-kuitansi otomatis, dan kelola rekening tujuan
        </p>
      </div>

      {infoPesan && (
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-bold text-emerald-800">
          {infoPesan}
        </div>
      )}

      {/* Daftar Tagihan & Bukti Pembayaran */}
      <div className="space-y-3">
        <h2 className="text-xs font-extrabold tracking-wide text-gray-700 uppercase">
          Daftar Transaksi & Verifikasi Bukti
        </h2>

        {tagihanList.map((t) => {
          const kuitansiObj = Array.isArray(t.kuitansi) ? t.kuitansi[0] : t.kuitansi;
          return (
            <GlassCard key={t.id} strong className="p-4">
              <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-sm font-extrabold text-gray-900">
                      {t.penghuni?.nama_lengkap} •{" "}
                      {t.penyewaan?.kamar?.nomor_kamar || "Kamar"}
                    </h3>
                    <StatusBadge status={labelStatus(t.status)} />
                  </div>
                  <p className="mt-1 text-xs text-gray-600">
                    Periode: {t.periode_bulan} • Nominal:{" "}
                    <b>Rp{Number(t.nominal_tagihan).toLocaleString("id-ID")}</b>
                  </p>
                  {t.bukti_url && (
                    <a
                      href={t.bukti_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-1.5 inline-flex items-center gap-1 text-xs font-bold text-blue-600 hover:underline"
                    >
                      <ExternalLink className="h-3.5 w-3.5" />
                      <span>Lihat Foto Bukti Transfer</span>
                    </a>
                  )}
                  {kuitansiObj?.nomor_kuitansi && (
                    <p className="mt-1.5 inline-flex items-center gap-1 rounded-full bg-emerald-100 px-3 py-0.5 text-[11px] font-bold text-emerald-800">
                      <Receipt className="h-3.5 w-3.5" />
                      <span>E-Kuitansi: {kuitansiObj.nomor_kuitansi}</span>
                    </p>
                  )}
                </div>

                {t.status !== "terverifikasi" && (
                  <div className="flex flex-col gap-2 sm:items-end">
                    <input
                      type="text"
                      value={alasanMap[t.id] || ""}
                      onChange={(e) =>
                        setAlasanMap({ ...alasanMap, [t.id]: e.target.value })
                      }
                      placeholder="Alasan jika ditolak..."
                      className="h-9 w-full rounded-xl border border-gray-200 bg-white px-3 text-xs sm:w-56"
                    />
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => handleTolak(t)}
                        className="inline-flex h-9 items-center gap-1 rounded-full bg-rose-50 px-3.5 text-xs font-bold text-rose-700 hover:bg-rose-100"
                      >
                        <XCircle className="h-3.5 w-3.5" />
                        <span>Tolak</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleVerifikasi(t)}
                        className="inline-flex h-9 items-center gap-1 rounded-full bg-emerald-600 px-4 text-xs font-bold text-white hover:bg-emerald-700"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        <span>Verifikasi & Terbitkan Kuitansi</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </GlassCard>
          );
        })}
      </div>

      {/* Kelola Rekening & E-Wallet Tujuan Bayar */}
      <GlassCard strong>
        <h2 className="text-sm font-extrabold text-gray-900">
          + Tambah Rekening Bank / E-Wallet Tujuan Pembayaran
        </h2>
        <form
          onSubmit={handleTambahRekening}
          className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5"
        >
          <select
            value={jenisSaluran}
            onChange={(e) => setJenisSaluran(e.target.value)}
            className="h-11 rounded-2xl border border-gray-200 bg-white px-3.5 text-sm"
          >
            <option value="Bank">Bank</option>
            <option value="E-Wallet">E-Wallet</option>
            <option value="QRIS">QRIS</option>
          </select>
          <input
            type="text"
            required
            value={namaPenyedia}
            onChange={(e) => setNamaPenyedia(e.target.value)}
            placeholder="Nama Bank/App (cth: BRI)"
            className="h-11 rounded-2xl border border-gray-200 bg-white px-3.5 text-sm"
          />
          <input
            type="text"
            required
            value={nomorAkun}
            onChange={(e) => setNomorAkun(e.target.value)}
            placeholder="Nomor Rekening / HP"
            className="h-11 rounded-2xl border border-gray-200 bg-white px-3.5 text-sm"
          />
          <input
            type="text"
            required
            value={atasNama}
            onChange={(e) => setAtasNama(e.target.value)}
            placeholder="Atas Nama Pemilik"
            className="h-11 rounded-2xl border border-gray-200 bg-white px-3.5 text-sm"
          />
          <button
            type="submit"
            className="flex h-11 items-center justify-center gap-1.5 rounded-2xl bg-gray-900 px-4 text-xs font-bold text-white hover:bg-gray-800"
          >
            <Plus className="h-4 w-4" />
            <span>Simpan Rekening</span>
          </button>
        </form>

        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
          {rekeningList.map((r) => (
            <div
              key={r.id}
              className="flex items-center gap-3 rounded-2xl border border-white bg-white/80 p-3.5"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-blue-600/15 text-blue-700">
                <CreditCard className="h-5 w-5" />
              </div>
              <div>
                <p className="text-xs font-extrabold text-gray-900">
                  {r.nama_penyedia} • {r.nomor_akun}
                </p>
                <p className="text-[11px] text-gray-500">a.n. {r.atas_nama}</p>
              </div>
            </div>
          ))}
        </div>
      </GlassCard>
    </div>
  );
}