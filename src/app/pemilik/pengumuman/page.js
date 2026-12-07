"use client";

import { useState, useEffect } from "react";
import { Megaphone, ShieldAlert, Plus, Trash2 } from "lucide-react";
import GlassCard from "@/components/ui/GlassCard";
import { supabase } from "@/lib/supabase";

export default function PengumumanAturanPage() {
  const [list, setList] = useState([]);
  const [jenis, setJenis] = useState("pengumuman");
  const [judul, setJudul] = useState("");
  const [isi, setIsi] = useState("");
  const [saving, setSaving] = useState(false);

  async function muatInfo() {
    if (!supabase) return;
    const { data } = await supabase
      .from("pengumuman_aturan")
      .select("*")
      .order("created_at", { ascending: false });
    if (data) setList(data);
  }

  useEffect(() => {
    muatInfo();
  }, []);

  const handleTambah = async (e) => {
    e.preventDefault();
    if (!supabase) return;
    setSaving(true);

    await supabase.from("pengumuman_aturan").insert([
      {
        jenis,
        judul: judul.trim(),
        isi: isi.trim(),
        aktif: true,
      },
    ]);

    setJudul("");
    setIsi("");
    setSaving(false);
    muatInfo();
  };

  const handleHapus = async (id) => {
    if (!supabase) return;
    await supabase.from("pengumuman_aturan").delete().eq("id", id);
    muatInfo();
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-extrabold text-gray-900">
          Pengumuman & Aturan Kos
        </h1>
        <p className="text-xs text-gray-600">
          Informasi yang ditambahkan di sini otomatis tampil di beranda seluruh penghuni
        </p>
      </div>

      {/* Form Tambah Pengumuman / Aturan */}
      <GlassCard strong>
        <h2 className="text-sm font-extrabold text-gray-900">
          + Buat Pengumuman / Tata Tertib Baru
        </h2>
        <form onSubmit={handleTambah} className="mt-3 space-y-3">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <select
              value={jenis}
              onChange={(e) => setJenis(e.target.value)}
              className="h-11 rounded-2xl border border-gray-200 bg-white/95 px-3.5 text-sm outline-none focus:border-blue-600"
            >
              <option value="pengumuman">Pengumuman Sementara</option>
              <option value="aturan">Aturan / Tata Tertib Kos</option>
            </select>

            <input
              type="text"
              required
              value={judul}
              onChange={(e) => setJudul(e.target.value)}
              placeholder="Judul Pengumuman / Aturan"
              className="h-11 rounded-2xl border border-gray-200 bg-white/95 px-3.5 text-sm outline-none focus:border-blue-600 sm:col-span-2"
            />
          </div>

          <textarea
            rows={2}
            required
            value={isi}
            onChange={(e) => setIsi(e.target.value)}
            placeholder="Isi pesan lengkap untuk penghuni..."
            className="w-full rounded-2xl border border-gray-200 bg-white/95 p-3.5 text-sm outline-none focus:border-blue-600"
          />

          <button
            type="submit"
            disabled={saving}
            className="inline-flex h-11 items-center gap-1.5 rounded-2xl bg-gray-900 px-5 text-xs font-bold text-white hover:bg-gray-800 disabled:opacity-60"
          >
            <Plus className="h-4 w-4" />
            <span>{saving ? "Menerbitkan..." : "Terbitkan Sekarang"}</span>
          </button>
        </form>
      </GlassCard>

      {/* Daftar Pengumuman & Aturan */}
      <div className="space-y-3">
        {list.map((item) => (
          <GlassCard key={item.id} className="p-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  {item.jenis === "pengumuman" ? (
                    <Megaphone className="h-4 w-4 text-blue-600" />
                  ) : (
                    <ShieldAlert className="h-4 w-4 text-amber-600" />
                  )}
                  <span className="text-[10px] font-extrabold tracking-wider text-gray-500 uppercase">
                    {item.jenis}
                  </span>
                </div>
                <h3 className="mt-1 text-sm font-extrabold text-gray-900">
                  {item.judul}
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-gray-600">
                  {item.isi}
                </p>
              </div>

              <button
                type="button"
                onClick={() => handleHapus(item.id)}
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-rose-50 text-rose-600 hover:bg-rose-100"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </GlassCard>
        ))}
      </div>
    </div>
  );
}