"use client";

import { useState, useEffect } from "react";
import {
  Camera,
  Lock,
  Save,
  CheckCircle2,
  ShieldAlert,
  Megaphone,
  CalendarClock,
  LogOut,
  User,
} from "lucide-react";
import GlassCard from "@/components/ui/GlassCard";
import { supabase } from "@/lib/supabase";

export default function LainnyaDanProfilPenghuniPage() {
  const [profil, setProfil] = useState(null);
  const [namaPanggilan, setNamaPanggilan] = useState("");
  const [nomorWa, setNomorWa] = useState("");
  const [email, setEmail] = useState("");
  const [passwordBaru, setPasswordBaru] = useState("");
  const [fotoUrl, setFotoUrl] = useState("");
  const [uploadingFoto, setUploadingFoto] = useState(false);
  const [saving, setSaving] = useState(false);
  const [pesanSukses, setPesanSukses] = useState("");
  const [infoKos, setInfoKos] = useState([]);
  const [statusSewaMsg, setStatusSewaMsg] = useState("");

  useEffect(() => {
    async function muatDataPenghuni() {
      if (!supabase) return;

      // Ambil dari sesi login jika ada, atau pakai data contoh Budi saat mode pratinjau
      let userId = null;
      if (typeof window !== "undefined") {
        try {
          const raw = localStorage.getItem("kos_alika_session");
          if (raw) userId = JSON.parse(raw)?.id;
        } catch {}
      }

      let query = supabase.from("penghuni").select(`
        id, user_id, nama_lengkap, nama_panggilan, nomor_whatsapp, foto_profil_url,
        users ( id, email ),
        penyewaan ( id, status_sewa, tanggal_jatuh_tempo_berikutnya, nominal_sewa_aktif, kamar ( nomor_kamar, tipe_kamar ) )
      `);

      if (userId) {
        query = query.eq("user_id", userId);
      } else {
        query = query.order("created_at", { ascending: true }).limit(1);
      }

      const [{ data: dataPenghuni }, { data: dataInfo }] = await Promise.all([
        query.maybeSingle(),
        supabase
          .from("pengumuman_aturan")
          .select("*")
          .eq("aktif", true)
          .order("created_at", { ascending: false }),
      ]);

      if (dataPenghuni) {
        setProfil(dataPenghuni);
        setNamaPanggilan(dataPenghuni.nama_panggilan || "");
        setNomorWa(dataPenghuni.nomor_whatsapp || "");
        setEmail(dataPenghuni.users?.email || "");
        setFotoUrl(dataPenghuni.foto_profil_url || "");
      }
      if (dataInfo) setInfoKos(dataInfo);
    }

    muatDataPenghuni();
  }, []);

  const handleUploadFoto = async (e) => {
    const file = e.target.files?.[0];
    if (!file || !supabase || !profil) return;

    setUploadingFoto(true);
    const ext = file.name.split(".").pop();
    const path = `profil/${profil.id}-${Date.now()}.${ext}`;

    const { error: uploadErr } = await supabase.storage
      .from("kos-alika-media")
      .upload(path, file, { upsert: true });

    if (!uploadErr) {
      const { data: urlData } = supabase.storage
        .from("kos-alika-media")
        .getPublicUrl(path);

      if (urlData?.publicUrl) {
        setFotoUrl(urlData.publicUrl);
        await supabase
          .from("penghuni")
          .update({ foto_profil_url: urlData.publicUrl })
          .eq("id", profil.id);
        setPesanSukses("Foto profil berhasil diperbarui.");
      }
    }
    setUploadingFoto(false);
  };

  const handleSimpanProfil = async (e) => {
    e.preventDefault();
    if (!supabase || !profil) return;
    setSaving(true);
    setPesanSukses("");

    const bersihHp = nomorWa.replace(/\D/g, "");
    const waFormat = bersihHp.startsWith("08")
      ? "62" + bersihHp.slice(1)
      : bersihHp;

    await supabase
      .from("penghuni")
      .update({
        nama_panggilan: namaPanggilan.trim(),
        nomor_whatsapp: waFormat,
      })
      .eq("id", profil.id);

    if (profil.user_id) {
      const updateUser = {
        email: email.trim().toLowerCase(),
        nomor_hp: waFormat,
      };
      if (passwordBaru.trim().length >= 8) {
        updateUser.password_hash = passwordBaru.trim();
      }
      await supabase.from("users").update(updateUser).eq("id", profil.user_id);
    }

    setNomorWa(waFormat);
    setPasswordBaru("");
    setSaving(false);
    setPesanSukses("Perubahan profil berhasil disimpan.");
  };

  const handleAjukanSewa = async (jenisPengajuan) => {
    const sewaAktif = profil?.penyewaan?.find((s) => s.status_sewa !== "selesai");
    if (!supabase || !sewaAktif) return;

    await supabase
      .from("penyewaan")
      .update({ status_sewa: jenisPengajuan })
      .eq("id", sewaAktif.id);

    setStatusSewaMsg(
      jenisPengajuan === "pengajuan_perpanjangan"
        ? "Permintaan perpanjangan sewa telah dikirim ke pemilik kos."
        : "Pemberitahuan berhenti sewa (check-out) telah dikirim ke pemilik kos."
    );
  };

  const handleKeluar = () => {
    if (typeof window !== "undefined") {
      localStorage.removeItem("kos_alika_session");
      window.location.href = "/";
    }
  };

  const sewaAktif = profil?.penyewaan?.find((s) => s.status_sewa !== "selesai");

  return (
    <div className="space-y-5 px-4 pt-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-extrabold text-gray-900">
            Profil & Informasi Kos
          </h1>
          <p className="text-xs text-gray-600">
            Kelola data pribadi, kontrak hunian, dan tata tertib Kos Alika
          </p>
        </div>

        <button
          type="button"
          onClick={handleKeluar}
          className="inline-flex h-10 items-center gap-1.5 rounded-full bg-rose-50 px-4 text-xs font-bold text-rose-600 hover:bg-rose-100"
        >
          <LogOut className="h-4 w-4" />
          <span>Keluar</span>
        </button>
      </div>

      {pesanSukses && (
        <div className="flex items-center gap-2 rounded-2xl border border-emerald-200 bg-emerald-50/95 px-4 py-3 text-xs font-bold text-emerald-800">
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
          <span>{pesanSukses}</span>
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {/* Kolom 1: Edit Profil Penghuni */}
        <GlassCard strong>
          <div className="flex items-center gap-4 border-b border-white/80 pb-4">
            <div className="relative h-16 w-16 shrink-0">
              {fotoUrl ? (
                <img
                  src={fotoUrl}
                  alt="Foto Profil"
                  className="h-16 w-16 rounded-full border-2 border-white object-cover shadow-sm"
                />
              ) : (
                <div className="flex h-16 w-16 items-center justify-center rounded-full bg-blue-600/15 text-blue-700">
                  <User className="h-7 w-7" />
                </div>
              )}

              <label
                aria-label="Ganti Foto Profil"
                className="absolute -right-1 -bottom-1 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-gray-900 text-white shadow-md transition hover:bg-blue-600"
              >
                <Camera className="h-3.5 w-3.5" />
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleUploadFoto}
                  className="hidden"
                />
              </label>
            </div>

            <div>
              <h2 className="text-base font-extrabold text-gray-900">
                {profil?.nama_lengkap || "Penghuni Kos"}
              </h2>
              <p className="text-xs font-semibold text-blue-700">
                {sewaAktif?.kamar?.nomor_kamar || "Kamar Belum Diatur"} •{" "}
                {uploadingFoto ? "Mengunggah foto..." : "Ketuk ikon kamera untuk ganti foto"}
              </p>
            </div>
          </div>

          <form onSubmit={handleSimpanProfil} className="mt-4 space-y-3">
            {/* Field Terkunci (Hanya Pemilik yang Bisa Ubah) */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 flex items-center gap-1 text-[11px] font-bold text-gray-500">
                  <Lock className="h-3 w-3" />
                  <span>Nama Lengkap (Terkunci)</span>
                </label>
                <input
                  type="text"
                  disabled
                  value={profil?.nama_lengkap || ""}
                  className="h-10 w-full cursor-not-allowed rounded-2xl border border-gray-200 bg-gray-100/80 px-3.5 text-xs font-semibold text-gray-500"
                />
              </div>
              <div>
                <label className="mb-1 flex items-center gap-1 text-[11px] font-bold text-gray-500">
                  <Lock className="h-3 w-3" />
                  <span>Kamar & Tarif (Terkunci)</span>
                </label>
                <input
                  type="text"
                  disabled
                  value={
                    sewaAktif
                      ? `${sewaAktif.kamar?.nomor_kamar} • Rp${Number(
                          sewaAktif.nominal_sewa_aktif
                        ).toLocaleString("id-ID")}`
                      : "-"
                  }
                  className="h-10 w-full cursor-not-allowed rounded-2xl border border-gray-200 bg-gray-100/80 px-3.5 text-xs font-semibold text-gray-500"
                />
              </div>
            </div>

            {/* Field yang Diperbolehkan Diubah Penghuni */}
            <div>
              <label className="mb-1 block text-xs font-bold text-gray-700">
                Nama Panggilan
              </label>
              <input
                type="text"
                required
                value={namaPanggilan}
                onChange={(e) => setNamaPanggilan(e.target.value)}
                className="h-11 w-full rounded-2xl border border-gray-200 bg-white/95 px-3.5 text-sm outline-none focus:border-blue-600"
              />
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-bold text-gray-700">
                  Nomor WhatsApp
                </label>
                <input
                  type="tel"
                  required
                  value={nomorWa}
                  onChange={(e) => setNomorWa(e.target.value)}
                  className="h-11 w-full rounded-2xl border border-gray-200 bg-white/95 px-3.5 text-sm outline-none focus:border-blue-600"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-gray-700">
                  Alamat Email
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="h-11 w-full rounded-2xl border border-gray-200 bg-white/95 px-3.5 text-sm outline-none focus:border-blue-600"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-gray-700">
                Kata Sandi Baru (Kosongkan jika tidak ingin mengganti)
              </label>
              <input
                type="password"
                minLength={8}
                value={passwordBaru}
                onChange={(e) => setPasswordBaru(e.target.value)}
                placeholder="Minimal 8 karakter"
                className="h-11 w-full rounded-2xl border border-gray-200 bg-white/95 px-3.5 text-sm outline-none focus:border-blue-600"
              />
            </div>

            <button
              type="submit"
              disabled={saving}
              className="flex h-11 w-full items-center justify-center gap-2 rounded-2xl bg-gray-900 text-xs font-bold text-white shadow-sm transition hover:bg-gray-800 disabled:opacity-60"
            >
              <Save className="h-4 w-4" />
              <span>{saving ? "Menyimpan..." : "Simpan Perubahan Profil"}</span>
            </button>
          </form>
        </GlassCard>

        {/* Kolom 2: Konfirmasi Masa Sewa & Aturan Kos */}
        <div className="space-y-4">
          <GlassCard strong>
            <div className="flex items-center gap-2.5">
              <CalendarClock className="h-5 w-5 text-blue-600" />
              <h2 className="text-sm font-extrabold text-gray-900">
                Konfirmasi Masa Sewa Kamar
              </h2>
            </div>
            <p className="mt-1 text-xs text-gray-600">
              Jatuh tempo berikutnya:{" "}
              <b>{sewaAktif?.tanggal_jatuh_tempo_berikutnya || "-"}</b>
            </p>

            {statusSewaMsg && (
              <p className="mt-2.5 rounded-xl bg-blue-50 px-3 py-2 text-xs font-bold text-blue-800">
                {statusSewaMsg}
              </p>
            )}

            <div className="mt-3 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => handleAjukanSewa("pengajuan_perpanjangan")}
                className="h-10 flex-1 rounded-full bg-blue-600 px-4 text-xs font-bold text-white hover:bg-blue-700"
              >
                Ajukan Perpanjangan
              </button>
              <button
                type="button"
                onClick={() => handleAjukanSewa("pengajuan_berhenti")}
                className="h-10 flex-1 rounded-full border border-rose-200 bg-rose-50 px-4 text-xs font-bold text-rose-700 hover:bg-rose-100"
              >
                Ajukan Berhenti Sewa
              </button>
            </div>
          </GlassCard>

          <GlassCard strong>
            <h2 className="text-sm font-extrabold text-gray-900">
              Pengumuman & Tata Tertib Kos Alika
            </h2>
            <div className="mt-3 space-y-2.5">
              {infoKos.map((info) => (
                <div
                  key={info.id}
                  className="rounded-2xl border border-white bg-white/80 p-3.5"
                >
                  <div className="flex items-center gap-1.5">
                    {info.jenis === "pengumuman" ? (
                      <Megaphone className="h-3.5 w-3.5 text-blue-600" />
                    ) : (
                      <ShieldAlert className="h-3.5 w-3.5 text-amber-600" />
                    )}
                    <span className="text-[10px] font-extrabold tracking-wider text-gray-500 uppercase">
                      {info.jenis}
                    </span>
                  </div>
                  <p className="mt-1 text-xs font-extrabold text-gray-900">
                    {info.judul}
                  </p>
                  <p className="mt-0.5 text-xs leading-relaxed text-gray-600">
                    {info.isi}
                  </p>
                </div>
              ))}
            </div>
          </GlassCard>
        </div>
      </div>
    </div>
  );
}