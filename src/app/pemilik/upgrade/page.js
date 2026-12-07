"use client";

import { useState, useEffect } from "react";
import { Sparkles, Plus, Check, X, Wrench } from "lucide-react";
import GlassCard from "@/components/ui/GlassCard";
import StatusBadge from "@/components/ui/StatusBadge";
import { supabase } from "@/lib/supabase";

export default function KelolaUpgradePage() {
  const [permintaan, setPermintaan] = useState([]);
  const [katalog, setKatalog] = useState([]);
  const [namaItem, setNamaItem] = useState("");
  const [tipeBiaya, setTipeBiaya] = useState("bulanan");
  const [harga, setHarga] = useState("");
  const [deskripsi, setDeskripsi] = useState("");

  async function muatData() {
    if (!supabase) return;
    const [{ data: req }, { data: kat }] = await Promise.all([
      supabase
        .from("permintaan_upgrade")
        .select(`
          id, status,
          penghuni ( nama_lengkap ),
          penyewaan ( kamar ( nomor_kamar ) ),
          katalog_upgrade ( nama_item, harga, tipe_biaya )
        `)
        .order("created_at", { ascending: false }),
      supabase
        .from("katalog_upgrade")
        .select("*")
        .order("created_at", { ascending: false }),
    ]);

    if (req) setPermintaan(req);
    if (kat) setKatalog(kat);
  }

  useEffect(() => {
    muatData();
  }, []);

  const ubahStatusPermintaan = async (id, statusBaru, info) => {
    if (!supabase) return;
    await supabase
      .from("permintaan_upgrade")
      .update({ status: statusBaru })
      .eq("id", id);

    await supabase.from("log_aktivitas").insert([
      {
        aksi: `Upgrade ${statusBaru}`,
        entitas: "permintaan_upgrade",
        detail: `Permintaan ${info} diubah menjadi ${statusBaru}`,
      },
    ]);
    muatData();
  };

  const handleTambahKatalog = async (e) => {
    e.preventDefault();
    if (!supabase) return;
    await supabase.from("katalog_upgrade").insert([
      {
        nama_item: namaItem.trim(),
        deskripsi: deskripsi.trim(),
        tipe_biaya: tipeBiaya,
        harga: Number(harga),
        status_aktif: true,
      },
    ]);
    setNamaItem("");
    setHarga("");
    setDeskripsi("");
    muatData();
  };

  const labelStatus = (s) => {
    const map = {
      diajukan: "Diajukan",
      disetujui: "Disetujui",
      dipasang: "Dipasang",
      selesai: "Selesai",
      ditolak: "Ditolak",
    };
    return map[s] || "Diajukan";
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-extrabold text-gray-900">
          Upgrade Kamar & Katalog Fasilitas
        </h1>
        <p className="text-xs text-gray-600">
          Tindak lanjuti permintaan upgrade penghuni dan atur tarif fasilitas tambahan
        </p>
      </div>

      {/* Permintaan Masuk dari Penghuni */}
      <div className="space-y-3">
        <h2 className="text-xs font-extrabold tracking-wide text-gray-700 uppercase">
          Permintaan Upgrade Penghuni
        </h2>
        {permintaan.length === 0 ? (
          <GlassCard className="p-4 text-xs text-gray-500">
            Belum ada permintaan upgrade dari penghuni.
          </GlassCard>
        ) : (
          permintaan.map((item) => (
            <GlassCard key={item.id} strong className="p-4">
              <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-sm font-extrabold text-gray-900">
                      {item.katalog_upgrade?.nama_item}
                    </h3>
                    <StatusBadge status={labelStatus(item.status)} />
                  </div>
                  <p className="mt-1 text-xs text-gray-600">
                    Pemohon: <b>{item.penghuni?.nama_lengkap}</b> (
                    {item.penyewaan?.kamar?.nomor_kamar}) • +Rp
                    {Number(item.katalog_upgrade?.harga || 0).toLocaleString("id-ID")}
                  </p>
                </div>

                <div className="flex flex-wrap gap-2">
                  {item.status === "diajukan" && (
                    <>
                      <button
                        type="button"
                        onClick={() =>
                          ubahStatusPermintaan(
                            item.id,
                            "disetujui",
                            item.katalog_upgrade?.nama_item
                          )
                        }
                        className="inline-flex h-9 items-center gap-1 rounded-full bg-blue-600 px-3.5 text-xs font-bold text-white"
                      >
                        <Check className="h-3.5 w-3.5" />
                        <span>Setujui</span>
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          ubahStatusPermintaan(
                            item.id,
                            "ditolak",
                            item.katalog_upgrade?.nama_item
                          )
                        }
                        className="inline-flex h-9 items-center gap-1 rounded-full bg-rose-50 px-3.5 text-xs font-bold text-rose-700"
                      >
                        <X className="h-3.5 w-3.5" />
                        <span>Tolak</span>
                      </button>
                    </>
                  )}
                  {item.status === "disetujui" && (
                    <button
                      type="button"
                      onClick={() =>
                        ubahStatusPermintaan(
                          item.id,
                          "dipasang",
                          item.katalog_upgrade?.nama_item
                        )
                      }
                      className="inline-flex h-9 items-center gap-1 rounded-full bg-amber-600 px-3.5 text-xs font-bold text-white"
                    >
                      <Wrench className="h-3.5 w-3.5" />
                      <span>Tandai Dipasang</span>
                    </button>
                  )}
                  {item.status === "dipasang" && (
                    <button
                      type="button"
                      onClick={() =>
                        ubahStatusPermintaan(
                          item.id,
                          "selesai",
                          item.katalog_upgrade?.nama_item
                        )
                      }
                      className="inline-flex h-9 items-center gap-1 rounded-full bg-emerald-600 px-3.5 text-xs font-bold text-white"
                    >
                      <Check className="h-3.5 w-3.5" />
                      <span>Selesai</span>
                    </button>
                  )}
                </div>
              </div>
            </GlassCard>
          ))
        )}
      </div>

      {/* Kelola Katalog Upgrade */}
      <GlassCard strong>
        <h2 className="text-sm font-extrabold text-gray-900">
          + Tambah Item Katalog Upgrade
        </h2>
        <form
          onSubmit={handleTambahKatalog}
          className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5"
        >
          <input
            type="text"
            required
            value={namaItem}
            onChange={(e) => setNamaItem(e.target.value)}
            placeholder="Nama Fasilitas (cth: Kulkas Mini)"
            className="h-11 rounded-2xl border border-gray-200 bg-white/95 px-3.5 text-sm outline-none focus:border-blue-600"
          />
          <select
            value={tipeBiaya}
            onChange={(e) => setTipeBiaya(e.target.value)}
            className="h-11 rounded-2xl border border-gray-200 bg-white/95 px-3.5 text-sm outline-none focus:border-blue-600"
          >
            <option value="bulanan">Tarif Bulanan</option>
            <option value="sekali_bayar">Sekali Bayar</option>
          </select>
          <input
            type="number"
            required
            value={harga}
            onChange={(e) => setHarga(e.target.value)}
            placeholder="Harga (Rp)"
            className="h-11 rounded-2xl border border-gray-200 bg-white/95 px-3.5 text-sm outline-none focus:border-blue-600"
          />
          <input
            type="text"
            value={deskripsi}
            onChange={(e) => setDeskripsi(e.target.value)}
            placeholder="Deskripsi singkat"
            className="h-11 rounded-2xl border border-gray-200 bg-white/95 px-3.5 text-sm outline-none focus:border-blue-600"
          />
          <button
            type="submit"
            className="flex h-11 items-center justify-center gap-1.5 rounded-2xl bg-gray-900 px-4 text-xs font-bold text-white hover:bg-gray-800"
          >
            <Plus className="h-4 w-4" />
            <span>Tambah Katalog</span>
          </button>
        </form>

        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
          {katalog.map((k) => (
            <div
              key={k.id}
              className="flex items-center justify-between rounded-2xl border border-white bg-white/80 p-3.5"
            >
              <div className="flex items-center gap-2.5">
                <Sparkles className="h-4 w-4 text-blue-600" />
                <div>
                  <p className="text-xs font-extrabold text-gray-900">{k.nama_item}</p>
                  <p className="text-[11px] text-gray-500">{k.deskripsi}</p>
                </div>
              </div>
              <p className="text-xs font-extrabold text-blue-700">
                Rp{Number(k.harga).toLocaleString("id-ID")}
                {k.tipe_biaya === "bulanan" ? "/bln" : " (1x)"}
              </p>
            </div>
          ))}
        </div>
      </GlassCard>
    </div>
  );
}