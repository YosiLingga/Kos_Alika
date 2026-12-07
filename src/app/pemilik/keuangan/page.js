"use client";

import { useState, useEffect } from "react";
import { Wallet, Plus, Trash2 } from "lucide-react";
import GlassCard from "@/components/ui/GlassCard";
import { supabase } from "@/lib/supabase";

const KATEGORI_LIST = ["Listrik", "Air", "Internet", "Kebersihan", "Perbaikan", "Lainnya"];

export default function KeuanganPengeluaranPage() {
  const [list, setList] = useState([]);
  const [kategori, setKategori] = useState("Listrik");
  const [deskripsi, setDeskripsi] = useState("");
  const [nominal, setNominal] = useState("");
  const [tanggal, setTanggal] = useState("2026-12-06");
  const [saving, setSaving] = useState(false);

  async function muatPengeluaran() {
    if (!supabase) return;
    const { data } = await supabase
      .from("pengeluaran")
      .select("*")
      .order("tanggal_pengeluaran", { ascending: false });
    if (data) setList(data);
  }

  useEffect(() => {
    muatPengeluaran();
  }, []);

  const handleTambah = async (e) => {
    e.preventDefault();
    if (!supabase) return;
    setSaving(true);

    await supabase.from("pengeluaran").insert([
      {
        kategori,
        deskripsi: deskripsi.trim(),
        nominal: Number(nominal),
        tanggal_pengeluaran: tanggal,
      },
    ]);

    await supabase.from("log_aktivitas").insert([
      {
        aksi: "Catat Pengeluaran",
        entitas: "pengeluaran",
        detail: `${kategori}: ${deskripsi.trim()} (Rp${Number(nominal).toLocaleString("id-ID")})`,
      },
    ]);

    setDeskripsi("");
    setNominal("");
    setSaving(false);
    muatPengeluaran();
  };

  const handleHapus = async (id) => {
    if (!supabase) return;
    await supabase.from("pengeluaran").delete().eq("id", id);
    muatPengeluaran();
  };

  const totalPengeluaran = list.reduce((acc, item) => acc + Number(item.nominal || 0), 0);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-extrabold text-gray-900">
            Keuangan & Pengeluaran Kos
          </h1>
          <p className="text-xs text-gray-600">
            Catat biaya operasional listrik, air, internet, kebersihan, dan perbaikan
          </p>
        </div>

        <GlassCard strong className="px-4 py-2.5">
          <p className="text-[11px] font-bold text-gray-500">Total Pengeluaran Tercatat</p>
          <p className="text-lg font-extrabold text-rose-600">
            Rp{totalPengeluaran.toLocaleString("id-ID")}
          </p>
        </GlassCard>
      </div>

      {/* Form Catat Pengeluaran */}
      <GlassCard strong>
        <h2 className="text-sm font-extrabold text-gray-900">
          + Catat Pengeluaran Operasional
        </h2>
        <form
          onSubmit={handleTambah}
          className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5"
        >
          <select
            value={kategori}
            onChange={(e) => setKategori(e.target.value)}
            className="h-11 rounded-2xl border border-gray-200 bg-white/95 px-3.5 text-sm outline-none focus:border-blue-600"
          >
            {KATEGORI_LIST.map((k) => (
              <option key={k} value={k}>
                {k}
              </option>
            ))}
          </select>

          <input
            type="text"
            required
            value={deskripsi}
            onChange={(e) => setDeskripsi(e.target.value)}
            placeholder="Keterangan (cth: Token Listrik)"
            className="h-11 rounded-2xl border border-gray-200 bg-white/95 px-3.5 text-sm outline-none focus:border-blue-600"
          />

          <input
            type="number"
            required
            value={nominal}
            onChange={(e) => setNominal(e.target.value)}
            placeholder="Nominal (Rp)"
            className="h-11 rounded-2xl border border-gray-200 bg-white/95 px-3.5 text-sm outline-none focus:border-blue-600"
          />

          <input
            type="date"
            required
            value={tanggal}
            onChange={(e) => setTanggal(e.target.value)}
            className="h-11 rounded-2xl border border-gray-200 bg-white/95 px-3.5 text-sm outline-none focus:border-blue-600"
          />

          <button
            type="submit"
            disabled={saving}
            className="flex h-11 items-center justify-center gap-1.5 rounded-2xl bg-gray-900 px-4 text-xs font-bold text-white transition hover:bg-gray-800 disabled:opacity-60"
          >
            <Plus className="h-4 w-4" />
            <span>{saving ? "Menyimpan..." : "Simpan Biaya"}</span>
          </button>
        </form>
      </GlassCard>

      {/* Daftar Pengeluaran */}
      <div className="space-y-2.5">
        {list.map((item) => (
          <GlassCard key={item.id} className="p-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-gray-900 text-white">
                  <Wallet className="h-4 w-4" />
                </div>
                <div>
                  <span className="rounded-full bg-blue-100 px-2.5 py-0.5 text-[10px] font-extrabold text-blue-800">
                    {item.kategori}
                  </span>
                  <h3 className="mt-1 text-sm font-extrabold text-gray-900">
                    {item.deskripsi}
                  </h3>
                  <p className="text-xs text-gray-500">
                    Tanggal: {item.tanggal_pengeluaran}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <p className="text-base font-extrabold text-rose-600">
                  -Rp{Number(item.nominal).toLocaleString("id-ID")}
                </p>
                <button
                  type="button"
                  onClick={() => handleHapus(item.id)}
                  aria-label="Hapus pengeluaran"
                  className="flex h-9 w-9 items-center justify-center rounded-full bg-rose-50 text-rose-600 hover:bg-rose-100"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          </GlassCard>
        ))}
      </div>
    </div>
  );
}