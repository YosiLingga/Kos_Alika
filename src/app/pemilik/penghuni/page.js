"use client";

import { useState, useEffect } from "react";
import { Users, Search, UserPlus, Phone, Mail, Ban, CheckCircle2 } from "lucide-react";
import GlassCard from "@/components/ui/GlassCard";
import StatusBadge from "@/components/ui/StatusBadge";
import { supabase } from "@/lib/supabase";

export default function DataPenghuniPage() {
  const [penghuniList, setPenghuniList] = useState([]);
  const [kataKunci, setKataKunci] = useState("");
  const [namaLengkap, setNamaLengkap] = useState("");
  const [namaPanggilan, setNamaPanggilan] = useState("");
  const [nomorHp, setNomorHp] = useState("");
  const [email, setEmail] = useState("");
  const [catatan, setCatatan] = useState("");
  const [saving, setSaving] = useState(false);

  async function muatPenghuni() {
    if (!supabase) return;
    const { data } = await supabase
      .from("penghuni")
      .select(`
        id, nama_lengkap, nama_panggilan, nomor_whatsapp, catatan,
        users ( id, email, status_akun ),
        penyewaan ( status_sewa, kamar ( nomor_kamar ) )
      `)
      .order("created_at", { ascending: false });

    if (data) setPenghuniList(data);
  }

  useEffect(() => {
    muatPenghuni();
  }, []);

  const handleTambahPenghuni = async (e) => {
    e.preventDefault();
    if (!supabase) return;
    setSaving(true);

    const bersihHp = nomorHp.replace(/\D/g, "");
    const nomorWa = bersihHp.startsWith("08")
      ? "62" + bersihHp.slice(1)
      : bersihHp || `62800${Date.now().toString().slice(-7)}`;

    const emailFinal =
      email.trim().toLowerCase() || `penghuni.${Date.now()}@kosalika.local`;

    const { data: userBaru, error: errUser } = await supabase
      .from("users")
      .insert([
        {
          email: emailFinal,
          nomor_hp: nomorWa,
          password_hash: "12345678",
          role: "penghuni",
          status_akun: "aktif",
          tanggal_verifikasi_email: new Date().toISOString(),
        },
      ])
      .select()
      .single();

    if (!errUser && userBaru) {
      await supabase.from("penghuni").insert([
        {
          user_id: userBaru.id,
          nama_lengkap: namaLengkap.trim(),
          nama_panggilan:
            namaPanggilan.trim() || namaLengkap.trim().split(" ")[0],
          nomor_whatsapp: nomorWa,
          catatan: catatan.trim() || "Ditambahkan langsung oleh pemilik",
        },
      ]);

      await supabase.from("log_aktivitas").insert([
        {
          aksi: "Tambah Penghuni",
          entitas: "penghuni",
          detail: `Pemilik menambahkan penghuni ${namaLengkap.trim()}`,
        },
      ]);
    }

    setNamaLengkap("");
    setNamaPanggilan("");
    setNomorHp("");
    setEmail("");
    setCatatan("");
    setSaving(false);
    muatPenghuni();
  };

  const ubahStatusAkun = async (userId, statusBaru, nama) => {
    if (!supabase || !userId) return;
    await supabase
      .from("users")
      .update({ status_akun: statusBaru })
      .eq("id", userId);

    await supabase.from("log_aktivitas").insert([
      {
        aksi: statusBaru === "aktif" ? "Aktifkan Penghuni" : "Nonaktifkan Penghuni",
        entitas: "users",
        detail: `Status akun ${nama} diubah menjadi ${statusBaru}`,
      },
    ]);

    muatPenghuni();
  };

  const hasilFilter = penghuniList.filter((item) => {
    const q = kataKunci.toLowerCase();
    return (
      item.nama_lengkap?.toLowerCase().includes(q) ||
      item.nama_panggilan?.toLowerCase().includes(q) ||
      item.nomor_whatsapp?.includes(q)
    );
  });

  return (
    <div className="space-y-5">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-xl font-extrabold text-gray-900">
            Data Penghuni Kos
          </h1>
          <p className="text-xs text-gray-600">
            Kelola profil penghuni aktif, tambah penghuni lama, atau nonaktifkan akun
          </p>
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="pointer-events-none absolute top-3.5 left-3.5 h-4 w-4 text-gray-400" />
          <input
            type="text"
            value={kataKunci}
            onChange={(e) => setKataKunci(e.target.value)}
            placeholder="Cari nama atau nomor WA..."
            className="h-11 w-full rounded-full border border-white bg-white/90 pr-4 pl-10 text-xs font-medium outline-none focus:border-blue-600"
          />
        </div>
      </div>

      {/* Form Tambah Penghuni Manual */}
      <GlassCard strong>
        <h2 className="text-sm font-extrabold text-gray-900">
          + Tambah Data Penghuni Baru / Penghuni Lama
        </h2>
        <form
          onSubmit={handleTambahPenghuni}
          className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5"
        >
          <input
            type="text"
            required
            value={namaLengkap}
            onChange={(e) => setNamaLengkap(e.target.value)}
            placeholder="Nama Lengkap *"
            className="h-11 rounded-2xl border border-gray-200 bg-white/95 px-3.5 text-sm outline-none focus:border-blue-600"
          />
          <input
            type="text"
            value={namaPanggilan}
            onChange={(e) => setNamaPanggilan(e.target.value)}
            placeholder="Nama Panggilan"
            className="h-11 rounded-2xl border border-gray-200 bg-white/95 px-3.5 text-sm outline-none focus:border-blue-600"
          />
          <input
            type="tel"
            value={nomorHp}
            onChange={(e) => setNomorHp(e.target.value)}
            placeholder="No. WA (08xxxx)"
            className="h-11 rounded-2xl border border-gray-200 bg-white/95 px-3.5 text-sm outline-none focus:border-blue-600"
          />
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Email (opsional)"
            className="h-11 rounded-2xl border border-gray-200 bg-white/95 px-3.5 text-sm outline-none focus:border-blue-600"
          />
          <button
            type="submit"
            disabled={saving}
            className="flex h-11 items-center justify-center gap-1.5 rounded-2xl bg-gray-900 px-4 text-xs font-bold text-white transition hover:bg-gray-800 disabled:opacity-60"
          >
            <UserPlus className="h-4 w-4" />
            <span>{saving ? "Menyimpan..." : "Simpan Penghuni"}</span>
          </button>
        </form>
      </GlassCard>

      {/* Daftar Kartu Penghuni */}
      <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2">
        {hasilFilter.map((p) => {
          const statusAkun = p.users?.status_akun || "aktif";
          const sewaAktif = p.penyewaan?.find((s) => s.status_sewa !== "selesai");
          const labelStatus =
            statusAkun === "aktif"
              ? "Aktif"
              : statusAkun === "nonaktif"
              ? "Nonaktif"
              : "Menunggu persetujuan";

          return (
            <GlassCard key={p.id} strong className="p-4">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-blue-600/15 text-blue-700">
                    <Users className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="text-sm font-extrabold text-gray-900">
                      {p.nama_lengkap}
                    </h3>
                    <p className="text-xs font-semibold text-blue-700">
                      {sewaAktif?.kamar?.nomor_kamar
                        ? `Menempati ${sewaAktif.kamar.nomor_kamar}`
                        : "Belum dialokasikan kamar"}
                    </p>
                  </div>
                </div>
                <StatusBadge status={labelStatus} />
              </div>

              <div className="mt-3 space-y-1 text-xs text-gray-600">
                <p className="flex items-center gap-1.5">
                  <Phone className="h-3.5 w-3.5 text-gray-400" />
                  <span>{p.nomor_whatsapp}</span>
                </p>
                {p.users?.email && !p.users.email.endsWith(".local") && (
                  <p className="flex items-center gap-1.5">
                    <Mail className="h-3.5 w-3.5 text-gray-400" />
                    <span>{p.users.email}</span>
                  </p>
                )}
              </div>

              <div className="mt-3.5 flex justify-end border-t border-white/80 pt-3">
                {statusAkun === "aktif" ? (
                  <button
                    type="button"
                    onClick={() =>
                      ubahStatusAkun(p.users?.id, "nonaktif", p.nama_lengkap)
                    }
                    className="inline-flex h-9 items-center gap-1.5 rounded-full border border-rose-200 bg-rose-50 px-3.5 text-xs font-bold text-rose-700 hover:bg-rose-100"
                  >
                    <Ban className="h-3.5 w-3.5" />
                    <span>Nonaktifkan</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() =>
                      ubahStatusAkun(p.users?.id, "aktif", p.nama_lengkap)
                    }
                    className="inline-flex h-9 items-center gap-1.5 rounded-full bg-emerald-600 px-3.5 text-xs font-bold text-white hover:bg-emerald-700"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    <span>Aktifkan Akun</span>
                  </button>
                )}
              </div>
            </GlassCard>
          );
        })}
      </div>
    </div>
  );
}