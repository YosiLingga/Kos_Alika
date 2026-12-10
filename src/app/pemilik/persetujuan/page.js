"use client";

import { useState, useEffect } from "react";
import { UserCheck, Check, X, Phone, Mail } from "lucide-react";
import GlassCard from "@/components/ui/GlassCard";
import StatusBadge from "@/components/ui/StatusBadge";
import { supabase } from "@/lib/supabase";

export default function PersetujuanAkunPage() {
  const [pendaftar, setPendaftar] = useState([]);
  const [kamarTersedia, setKamarTersedia] = useState([]);
  const [kamarPilihan, setKamarPilihan] = useState({});
  const [tanggalMulai, setTanggalMulai] = useState({});
  const [alasanTolak, setAlasanTolak] = useState({});
  const [notif, setNotif] = useState("");

  async function muatData() {
    if (!supabase) return;
    const [{ data: usersPending }, { data: kamarFree }] = await Promise.all([
      supabase
        .from("users")
        .select(`
          id, email, nomor_hp, status_akun, created_at,
          penghuni ( id, nama_lengkap, nama_panggilan, nomor_whatsapp, catatan )
        `)
        .in("status_akun", ["menunggu_persetujuan", "menunggu_verifikasi"])
        .eq("role", "penghuni")
        .order("created_at", { ascending: false }),
      supabase
        .from("kamar")
        .select("id, nomor_kamar, tipe_kamar, harga_bulanan")
        .eq("status", "tersedia")
        .order("nomor_kamar", { ascending: true }),
    ]);

    if (usersPending) setPendaftar(usersPending);
    if (kamarFree) setKamarTersedia(kamarFree);
  }

  useEffect(() => {
    muatData();
  }, []);

  const handleSetujui = async (u) => {
    if (!supabase) return;
    const profil = Array.isArray(u.penghuni) ? u.penghuni[0] : u.penghuni;
    const kamarId = kamarPilihan[u.id] || kamarTersedia[0]?.id;
    const tglMulai = tanggalMulai[u.id] || new Date().toISOString().split("T")[0];

    if (!kamarId) {
      setNotif("Pilih kamar tersedia terlebih dahulu sebelum menyetujui akun.");
      return;
    }

    const kamarObj = kamarTersedia.find((k) => k.id === kamarId);
    const tempo = new Date(tglMulai);
    tempo.setMonth(tempo.getMonth() + 1);
    const tglTempo = tempo.toISOString().split("T")[0];

    await supabase
      .from("users")
      .update({ status_akun: "aktif" })
      .eq("id", u.id);

    if (profil?.id) {
      const { data: sewaBaru } = await supabase
        .from("penyewaan")
        .insert([
          {
            penghuni_id: profil.id,
            kamar_id: kamarId,
            tanggal_mulai: tglMulai,
            tanggal_jatuh_tempo_berikutnya: tglTempo,
            nominal_sewa_aktif: kamarObj?.harga_bulanan || 800000,
            status_sewa: "aktif",
          },
        ])
        .select()
        .single();

      await supabase.from("kamar").update({ status: "terisi" }).eq("id", kamarId);

      if (sewaBaru) {
        await supabase.from("tagihan_pembayaran").insert([
          {
            penyewaan_id: sewaBaru.id,
            penghuni_id: profil.id,
            periode_bulan: "Bulan Pertama",
            nominal_tagihan: kamarObj?.harga_bulanan || 800000,
            tanggal_jatuh_tempo: tglTempo,
            status: "belum_dibayar",
          },
        ]);
      }
    }

    // Kirim email otomatis ke calon penghuni
    await fetch("/api/kirim-email", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        tujuan: u.email,
        subjek: "Akun Kos Alika Anda Telah Disetujui",
        isiHtml: `<p>Halo <b>${profil?.nama_lengkap || "Penghuni"}</b>,</p><p>Akun Anda telah disetujui oleh pemilik Kos Alika untuk menempati <b>${kamarObj?.nomor_kamar}</b> mulai tanggal <b>${tglMulai}</b>. Silakan masuk (login) ke website Kos Alika menggunakan email atau nomor WhatsApp Anda.</p>`,
      }),
    });

    setNotif(`Akun ${profil?.nama_lengkap || u.email} berhasil disetujui.`);
    muatData();
  };

  const handleTolak = async (u) => {
    if (!supabase) return;
    const profil = Array.isArray(u.penghuni) ? u.penghuni[0] : u.penghuni;
    const alasan = alasanTolak[u.id] || "Data pendaftaran belum sesuai ketentuan kos.";

    await supabase
      .from("users")
      .update({ status_akun: "ditolak", alasan_tolak: alasan })
      .eq("id", u.id);

    await fetch("/api/kirim-email", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        tujuan: u.email,
        subjek: "Status Pendaftaran Akun Kos Alika",
        isiHtml: `<p>Halo <b>${profil?.nama_lengkap || "Calon Penghuni"}</b>,</p><p>Mohon maaf, pendaftaran akun Anda belum dapat disetujui dengan alasan: <i>${alasan}</i>. Anda dipersilakan mendaftar ulang dengan data yang benar.</p>`,
      }),
    });

    setNotif(`Pendaftaran ${profil?.nama_lengkap || u.email} ditolak.`);
    muatData();
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-extrabold text-gray-900">
          Persetujuan Akun Pendaftar Baru
        </h1>
        <p className="text-xs text-gray-600">
          Cocokkan data calon penghuni, tetapkan kamar serta tanggal mulai sewa, lalu setujui
        </p>
      </div>

      {notif && (
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-bold text-emerald-800">
          {notif}
        </div>
      )}

      {pendaftar.length === 0 ? (
        <GlassCard strong className="p-6 text-center text-xs text-gray-500">
          Tidak ada pendaftar baru yang menunggu persetujuan saat ini.
        </GlassCard>
      ) : (
        <div className="space-y-4">
          {pendaftar.map((u) => {
            const profil = Array.isArray(u.penghuni) ? u.penghuni[0] : u.penghuni;
            return (
              <GlassCard key={u.id} strong className="p-5">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-amber-500/15 text-amber-700">
                      <UserCheck className="h-5 w-5" />
                    </div>
                    <div>
                      <h3 className="text-base font-extrabold text-gray-900">
                        {profil?.nama_lengkap || "Pendaftar Baru"}
                      </h3>
                      <div className="mt-0.5 flex flex-wrap gap-3 text-xs text-gray-600">
                        <span className="flex items-center gap-1">
                          <Mail className="h-3.5 w-3.5" /> {u.email}
                        </span>
                        <span className="flex items-center gap-1">
                          <Phone className="h-3.5 w-3.5" /> {u.nomor_hp}
                        </span>
                      </div>
                      {profil?.catatan && (
                        <p className="mt-1 text-xs font-semibold text-blue-700">
                          Catatan pendaftar: {profil.catatan}
                        </p>
                      )}
                    </div>
                  </div>
                  <StatusBadge status="Menunggu persetujuan" />
                </div>

                <div className="mt-4 grid grid-cols-1 gap-3 border-t border-white/80 pt-4 sm:grid-cols-3">
                  <div>
                    <label className="mb-1 block text-[11px] font-bold text-gray-600">
                      Alokasi Kamar Tersedia
                    </label>
                    <select
                      value={kamarPilihan[u.id] || kamarTersedia[0]?.id || ""}
                      onChange={(e) =>
                        setKamarPilihan({ ...kamarPilihan, [u.id]: e.target.value })
                      }
                      className="h-10 w-full rounded-2xl border border-gray-200 bg-white px-3 text-xs font-semibold"
                    >
                      {kamarTersedia.map((k) => (
                        <option key={k.id} value={k.id}>
                          {k.nomor_kamar} — Rp{Number(k.harga_bulanan).toLocaleString("id-ID")}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="mb-1 block text-[11px] font-bold text-gray-600">
                      Tanggal Mulai Sewa
                    </label>
                    <input
                      type="date"
                      value={tanggalMulai[u.id] || "2026-12-07"}
                      onChange={(e) =>
                        setTanggalMulai({ ...tanggalMulai, [u.id]: e.target.value })
                      }
                      className="h-10 w-full rounded-2xl border border-gray-200 bg-white px-3 text-xs font-semibold"
                    />
                  </div>

                  <div>
                    <label className="mb-1 block text-[11px] font-bold text-gray-600">
                      Alasan (Jika Ditolak)
                    </label>
                    <input
                      type="text"
                      value={alasanTolak[u.id] || ""}
                      onChange={(e) =>
                        setAlasanTolak({ ...alasanTolak, [u.id]: e.target.value })
                      }
                      placeholder="Isi jika menolak pendaftaran..."
                      className="h-10 w-full rounded-2xl border border-gray-200 bg-white px-3 text-xs"
                    />
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => handleTolak(u)}
                    className="inline-flex h-10 items-center gap-1.5 rounded-full border border-rose-200 bg-rose-50 px-4 text-xs font-bold text-rose-700 hover:bg-rose-100"
                  >
                    <X className="h-4 w-4" />
                    <span>Tolak</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSetujui(u)}
                    className="inline-flex h-10 items-center gap-1.5 rounded-full bg-emerald-600 px-5 text-xs font-bold text-white shadow-sm hover:bg-emerald-700"
                  >
                    <Check className="h-4 w-4" />
                    <span>Setujui & Aktifkan</span>
                  </button>
                </div>
              </GlassCard>
            );
          })}
        </div>
      )}
    </div>
  );
}