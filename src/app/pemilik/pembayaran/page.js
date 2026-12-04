"use client";

import { useState, useEffect } from "react";
import { Plus, CreditCard, Wallet } from "lucide-react";
import GlassCard from "@/components/ui/GlassCard";
import StatusBadge from "@/components/ui/StatusBadge";
import { supabase } from "@/lib/supabase";

export default function KelolaPembayaranPage() {
  const [rekening, setRekening] = useState([]);
  const [jenis, setJenis] = useState("Bank");
  const [penyedia, setPenyedia] = useState("");
  const [nomorAkun, setNomorAkun] = useState("");
  const [atasNama, setAtasNama] = useState("");
  const [saving, setSaving] = useState(false);

  async function muatRekening() {
    if (!supabase) return;
    const { data } = await supabase
      .from("metode_pembayaran")
      .select("*")
      .order("created_at", { ascending: true });
    if (data) setRekening(data);
  }

  useEffect(() => {
    muatRekening();
  }, []);

  const handleTambahRekening = async (e) => {
    e.preventDefault();
    if (!supabase) return;
    setSaving(true);

    await supabase.from("metode_pembayaran").insert([
      {
        jenis_saluran: jenis,
        nama_penyedia: penyedia.trim(),
        nomor_akun: nomorAkun.trim(),
        atas_nama: atasNama.trim(),
        status_aktif: true,
      },
    ]);

    setPenyedia("");
    setNomorAkun("");
    setAtasNama("");
    setSaving(false);
    muatRekening();
  };

  const toggleStatus = async (id, statusSekarang) => {
    if (!supabase) return;
    await supabase
      .from("metode_pembayaran")
      .update({ status_aktif: !statusSekarang })
      .eq("id", id);
    muatRekening();
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-extrabold text-gray-900">
          Pembayaran & Rekening Tujuan
        </h1>
        <p className="text-xs text-gray-600">
          Tambah atau nonaktifkan rekening bank dan e-wallet yang tampil di layar penghuni
        </p>
      </div>

      <GlassCard strong>
        <h2 className="text-sm font-extrabold text-gray-900">
          + Tambah Rekening Bank / E-Wallet
        </h2>
        <form
          onSubmit={handleTambahRekening}
          className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5"
        >
          <select
            value={jenis}
            onChange={(e) => setJenis(e.target.value)}
            className="h-11 rounded-2xl border border-gray-200 bg-white/95 px-3 text-sm outline-none"
          >
            <option value="Bank">Bank</option>
            <option value="E-Wallet">E-Wallet</option>
            <option value="QRIS">QRIS</option>
          </select>

          <input
            type="text"
            required
            value={penyedia}
            onChange={(e) => setPenyedia(e.target.value)}
            placeholder="Bank BCA / DANA / BRI"
            className="h-11 rounded-2xl border border-gray-200 bg-white/95 px-3.5 text-sm outline-none focus:border-blue-600"
          />

          <input
            type="text"
            required
            value={nomorAkun}
            onChange={(e) => setNomorAkun(e.target.value)}
            placeholder="Nomor Rekening / HP"
            className="h-11 rounded-2xl border border-gray-200 bg-white/95 px-3.5 text-sm outline-none focus:border-blue-600"
          />

          <input
            type="text"
            required
            value={atasNama}
            onChange={(e) => setAtasNama(e.target.value)}
            placeholder="Atas Nama Pemilik"
            className="h-11 rounded-2xl border border-gray-200 bg-white/95 px-3.5 text-sm outline-none focus:border-blue-600"
          />

          <button
            type="submit"
            disabled={saving}
            className="flex h-11 items-center justify-center gap-1.5 rounded-2xl bg-gray-900 px-4 text-xs font-bold text-white transition hover:bg-gray-800 disabled:opacity-60"
          >
            <Plus className="h-4 w-4" />
            <span>{saving ? "Menyimpan..." : "Simpan"}</span>
          </button>
        </form>
      </GlassCard>

      <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2">
        {rekening.map((rek) => (
          <GlassCard key={rek.id} strong className="p-4">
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
                  <p className="text-xs font-bold text-gray-500">{rek.nama_penyedia}</p>
                  <p className="break-all text-base font-extrabold text-gray-900">
                    {rek.nomor_akun}
                  </p>
                  <p className="truncate text-xs text-gray-600">a.n. {rek.atas_nama}</p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <StatusBadge status={rek.status_aktif ? "Aktif" : "Nonaktif"} />
                <button
                  type="button"
                  onClick={() => toggleStatus(rek.id, rek.status_aktif)}
                  className="h-9 rounded-full border border-gray-300 bg-white px-3 text-xs font-bold text-gray-800 hover:bg-gray-100"
                >
                  {rek.status_aktif ? "Nonaktifkan" : "Aktifkan"}
                </button>
              </div>
            </div>
          </GlassCard>
        ))}
      </div>
    </div>
  );
}