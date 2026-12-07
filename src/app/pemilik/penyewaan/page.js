"use client";

import { useState, useEffect } from "react";
import { FileSignature, Calendar, RefreshCw, LogOut } from "lucide-react";
import GlassCard from "@/components/ui/GlassCard";
import StatusBadge from "@/components/ui/StatusBadge";
import { supabase } from "@/lib/supabase";

export default function KontrakPenyewaanPage() {
  const [sewaList, setSewaList] = useState([]);
  const [penghuniList, setPenghuniList] = useState([]);
  const [kamarTersedia, setKamarTersedia] = useState([]);
  const [penghuniId, setPenghuniId] = useState("");
  const [kamarId, setKamarId] = useState("");
  const [tanggalMulai, setTanggalMulai] = useState("2026-12-06");
  const [saving, setSaving] = useState(false);

  async function muatData() {
    if (!supabase) return;

    const [{ data: sewa }, { data: penghuni }, { data: kamar }] =
      await Promise.all([
        supabase
          .from("penyewaan")
          .select(`
            id, tanggal_mulai, tanggal_jatuh_tempo_berikutnya, nominal_sewa_aktif, status_sewa,
            penghuni ( id, nama_lengkap, nama_panggilan ),
            kamar ( id, nomor_kamar, tipe_kamar )
          `)
          .order("created_at", { ascending: false }),
        supabase
          .from("penghuni")
          .select("id, nama_lengkap")
          .order("nama_lengkap", { ascending: true }),
        supabase
          .from("kamar")
          .select("id, nomor_kamar, tipe_kamar, harga_bulanan")
          .eq("status", "tersedia")
          .order("nomor_kamar", { ascending: true }),
      ]);

    if (sewa) setSewaList(sewa);
    if (penghuni) setPenghuniList(penghuni);
    if (kamar) setKamarTersedia(kamar);
  }

  useEffect(() => {
    muatData();
  }, []);

  const hitungBulanDepan = (tglStr) => {
    const d = new Date(tglStr);
    d.setMonth(d.getMonth() + 1);
    return d.toISOString().split("T")[0];
  };

  const handleBuatKontrak = async (e) => {
    e.preventDefault();
    if (!supabase || !penghuniId || !kamarId) return;
    setSaving(true);

    const kamarDipilih = kamarTersedia.find((k) => k.id === kamarId);
    const jatuhTempo = hitungBulanDepan(tanggalMulai);

    const { data: sewaBaru, error } = await supabase
      .from("penyewaan")
      .insert([
        {
          penghuni_id: penghuniId,
          kamar_id: kamarId,
          tanggal_mulai: tanggalMulai,
          tanggal_jatuh_tempo_berikutnya: jatuhTempo,
          nominal_sewa_aktif: kamarDipilih?.harga_bulanan || 800000,
          status_sewa: "aktif",
        },
      ])
      .select()
      .single();

    if (!error && sewaBaru) {
      // Kunci kamar menjadi terisi dan buat tagihan bulan pertama
      await supabase
        .from("kamar")
        .update({ status: "terisi" })
        .eq("id", kamarId);

      await supabase.from("tagihan_pembayaran").insert([
        {
          penyewaan_id: sewaBaru.id,
          penghuni_id: penghuniId,
          periode_bulan: "Bulan Berjalan",
          nominal_tagihan: kamarDipilih?.harga_bulanan || 800000,
          tanggal_jatuh_tempo: jatuhTempo,
          status: "belum_dibayar",
        },
      ]);

      await supabase.from("log_aktivitas").insert([
        {
          aksi: "Buat Kontrak Sewa",
          entitas: "penyewaan",
          detail: `Alokasi ${kamarDipilih?.nomor_kamar} mulai ${tanggalMulai}`,
        },
      ]);
    }

    setPenghuniId("");
    setKamarId("");
    setSaving(false);
    muatData();
  };

  const handlePerpanjang = async (sewa) => {
    if (!supabase) return;
    const tempoBaru = hitungBulanDepan(sewa.tanggal_jatuh_tempo_berikutnya);
    await supabase
      .from("penyewaan")
      .update({
        status_sewa: "aktif",
        tanggal_jatuh_tempo_berikutnya: tempoBaru,
      })
      .eq("id", sewa.id);

    await supabase.from("log_aktivitas").insert([
      {
        aksi: "Perpanjang Sewa",
        entitas: "penyewaan",
        detail: `Perpanjangan ${sewa.kamar?.nomor_kamar} (${sewa.penghuni?.nama_lengkap}) s.d. ${tempoBaru}`,
      },
    ]);
    muatData();
  };

  const handleAkhiriSewa = async (sewa) => {
    if (!supabase) return;
    await supabase
      .from("penyewaan")
      .update({
        status_sewa: "selesai",
        tanggal_selesai: new Date().toISOString().split("T")[0],
      })
      .eq("id", sewa.id);

    // Otomatis kembalikan kamar menjadi tersedia
    if (sewa.kamar?.id) {
      await supabase
        .from("kamar")
        .update({ status: "tersedia" })
        .eq("id", sewa.kamar.id);
    }

    await supabase.from("log_aktivitas").insert([
      {
        aksi: "Check-out / Akhiri Sewa",
        entitas: "penyewaan",
        detail: `${sewa.penghuni?.nama_lengkap} selesai sewa di ${sewa.kamar?.nomor_kamar}`,
      },
    ]);
    muatData();
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-extrabold text-gray-900">
          Kontrak Penyewaan
        </h1>
        <p className="text-xs text-gray-600">
          Alokasikan kamar tersedia ke penghuni dan kelola perpanjangan atau check-out
        </p>
      </div>

      {/* Form Tambah Penyewaan Baru */}
      <GlassCard strong>
        <h2 className="text-sm font-extrabold text-gray-900">
          + Buat Kontrak Sewa Baru
        </h2>
        <form
          onSubmit={handleBuatKontrak}
          className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4"
        >
          <select
            required
            value={penghuniId}
            onChange={(e) => setPenghuniId(e.target.value)}
            className="h-11 rounded-2xl border border-gray-200 bg-white/95 px-3.5 text-sm outline-none focus:border-blue-600"
          >
            <option value="">-- Pilih Penghuni --</option>
            {penghuniList.map((p) => (
              <option key={p.id} value={p.id}>
                {p.nama_lengkap}
              </option>
            ))}
          </select>

          <select
            required
            value={kamarId}
            onChange={(e) => setKamarId(e.target.value)}
            className="h-11 rounded-2xl border border-gray-200 bg-white/95 px-3.5 text-sm outline-none focus:border-blue-600"
          >
            <option value="">-- Pilih Kamar Tersedia --</option>
            {kamarTersedia.map((k) => (
              <option key={k.id} value={k.id}>
                {k.nomor_kamar} — Rp{Number(k.harga_bulanan).toLocaleString("id-ID")}
              </option>
            ))}
          </select>

          <input
            type="date"
            required
            value={tanggalMulai}
            onChange={(e) => setTanggalMulai(e.target.value)}
            className="h-11 rounded-2xl border border-gray-200 bg-white/95 px-3.5 text-sm outline-none focus:border-blue-600"
          />

          <button
            type="submit"
            disabled={saving}
            className="flex h-11 items-center justify-center gap-1.5 rounded-2xl bg-gray-900 px-4 text-xs font-bold text-white transition hover:bg-gray-800 disabled:opacity-60"
          >
            <FileSignature className="h-4 w-4" />
            <span>{saving ? "Memproses..." : "Mulai Kontrak Sewa"}</span>
          </button>
        </form>
      </GlassCard>

      {/* Daftar Kontrak Sewa */}
      <div className="space-y-3">
        {sewaList.map((s) => (
          <GlassCard key={s.id} strong className="p-4">
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-sm font-extrabold text-gray-900">
                    {s.penghuni?.nama_lengkap} • {s.kamar?.nomor_kamar}
                  </h3>
                  <StatusBadge
                    status={
                      s.status_sewa === "selesai"
                        ? "Selesai"
                        : s.status_sewa === "pengajuan_perpanjangan"
                        ? "Diproses"
                        : "Aktif"
                    }
                  />
                </div>
                <p className="mt-1 flex items-center gap-1.5 text-xs text-gray-600">
                  <Calendar className="h-3.5 w-3.5 text-blue-600" />
                  <span>
                    Mulai: {s.tanggal_mulai} • Jatuh Tempo Berikutnya:{" "}
                    <b>{s.tanggal_jatuh_tempo_berikutnya}</b> • Tarif: Rp
                    {Number(s.nominal_sewa_aktif).toLocaleString("id-ID")}/bln
                  </span>
                </p>
              </div>

              {s.status_sewa !== "selesai" && (
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => handlePerpanjang(s)}
                    className="inline-flex h-9 items-center gap-1.5 rounded-full bg-blue-600 px-3.5 text-xs font-bold text-white hover:bg-blue-700"
                  >
                    <RefreshCw className="h-3.5 w-3.5" />
                    <span>Perpanjang +1 Bln</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleAkhiriSewa(s)}
                    className="inline-flex h-9 items-center gap-1.5 rounded-full border border-rose-200 bg-rose-50 px-3.5 text-xs font-bold text-rose-700 hover:bg-rose-100"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                    <span>Akhiri Sewa</span>
                  </button>
                </div>
              )}
            </div>
          </GlassCard>
        ))}
      </div>
    </div>
  );
}