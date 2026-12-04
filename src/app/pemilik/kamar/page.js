"use client";

import { useState, useEffect } from "react";
import { Plus, DoorOpen } from "lucide-react";
import GlassCard from "@/components/ui/GlassCard";
import StatusBadge from "@/components/ui/StatusBadge";
import { supabase } from "@/lib/supabase";

export default function KelolaKamarPage() {
  const [kamarList, setKamarList] = useState([]);
  const [nomorKamar, setNomorKamar] = useState("");
  const [tipeKamar, setTipeKamar] = useState("");
  const [harga, setHarga] = useState("");
  const [fasilitas, setFasilitas] = useState("");
  const [saving, setSaving] = useState(false);

  async function muatKamar() {
    if (!supabase) return;
    const { data } = await supabase
      .from("kamar")
      .select("*")
      .order("nomor_kamar", { ascending: true });
    if (data) setKamarList(data);
  }

  useEffect(() => {
    muatKamar();
  }, []);

  const handleTambahKamar = async (e) => {
    e.preventDefault();
    if (!supabase) return;
    setSaving(true);

    await supabase.from("kamar").insert([
      {
        nomor_kamar: nomorKamar.trim(),
        tipe_kamar: tipeKamar.trim(),
        harga_bulanan: Number(harga),
        fasilitas: fasilitas.trim(),
        status: "tersedia",
      },
    ]);

    setNomorKamar("");
    setTipeKamar("");
    setHarga("");
    setFasilitas("");
    setSaving(false);
    muatKamar();
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-extrabold text-gray-900">Data Kamar Kos</h1>
        <p className="text-xs text-gray-600">
          Kelola nomor kamar, tarif sewa bulanan, dan ketersediaan hunian
        </p>
      </div>

      <GlassCard strong>
        <h2 className="text-sm font-extrabold text-gray-900">+ Tambah Kamar Baru</h2>
        <form
          onSubmit={handleTambahKamar}
          className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4"
        >
          <input
            type="text"
            required
            value={nomorKamar}
            onChange={(e) => setNomorKamar(e.target.value)}
            placeholder="Nomor (cth: Kamar 05)"
            className="h-11 rounded-2xl border border-gray-200 bg-white/95 px-3.5 text-sm outline-none focus:border-blue-600"
          />
          <input
            type="text"
            required
            value={tipeKamar}
            onChange={(e) => setTipeKamar(e.target.value)}
            placeholder="Tipe (cth: AC + KM Dalam)"
            className="h-11 rounded-2xl border border-gray-200 bg-white/95 px-3.5 text-sm outline-none focus:border-blue-600"
          />
          <input
            type="number"
            required
            value={harga}
            onChange={(e) => setHarga(e.target.value)}
            placeholder="Harga/bln (cth: 1100000)"
            className="h-11 rounded-2xl border border-gray-200 bg-white/95 px-3.5 text-sm outline-none focus:border-blue-600"
          />
          <button
            type="submit"
            disabled={saving}
            className="flex h-11 items-center justify-center gap-1.5 rounded-2xl bg-gray-900 px-4 text-xs font-bold text-white transition hover:bg-gray-800 disabled:opacity-60"
          >
            <Plus className="h-4 w-4" />
            <span>{saving ? "Menyimpan..." : "Simpan Kamar"}</span>
          </button>
        </form>
      </GlassCard>

      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
        {kamarList.map((k) => (
          <GlassCard key={k.id} strong className="p-4">
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-2xl bg-blue-600/15 text-blue-700">
                  <DoorOpen className="h-4 w-4" />
                </div>
                <div>
                  <h3 className="text-sm font-extrabold text-gray-900">
                    {k.nomor_kamar}
                  </h3>
                  <p className="text-xs text-gray-500">{k.tipe_kamar}</p>
                </div>
              </div>
              <StatusBadge
                status={k.status === "tersedia" ? "Tersedia" : "Terisi"}
              />
            </div>

            <p className="mt-3 text-lg font-extrabold text-gray-900">
              Rp{Number(k.harga_bulanan).toLocaleString("id-ID")}
              <span className="text-xs font-normal text-gray-500">/bulan</span>
            </p>
            {k.fasilitas && (
              <p className="mt-1.5 text-xs text-gray-600">{k.fasilitas}</p>
            )}
          </GlassCard>
        ))}
      </div>
    </div>
  );
}