"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { ArrowLeft, CheckCircle2 } from "lucide-react";
import GlassCard from "@/components/ui/GlassCard";
import { supabase } from "@/lib/supabase";

const KAMAR_CADANGAN = [
  { id: "1", nomor_kamar: "Kamar 01", tipe_kamar: "Kipas Angin", harga_bulanan: 750000 },
  { id: "2", nomor_kamar: "Kamar 02", tipe_kamar: "Kipas Angin", harga_bulanan: 750000 },
  { id: "4", nomor_kamar: "Kamar 04", tipe_kamar: "AC + Kamar Mandi Dalam", harga_bulanan: 1100000 },
];

export default function DaftarPenghuniPage() {
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [daftarKamar, setDaftarKamar] = useState(KAMAR_CADANGAN);
  const [form, setForm] = useState({
    namaLengkap: "",
    namaPanggilan: "",
    kamarId: "",
    nomorHp: "",
    email: "",
    password: "",
    konfirmasiPassword: "",
  });
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    async function ambilKamarTersedia() {
      if (!supabase) return;
      const { data, error } = await supabase
        .from("kamar")
        .select("id, nomor_kamar, tipe_kamar, harga_bulanan")
        .eq("status", "tersedia")
        .order("nomor_kamar", { ascending: true });

      if (!error && data && data.length > 0) {
        setDaftarKamar(data);
      }
    }
    ambilKamarTersedia();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg("");

    if (form.namaLengkap.trim().length < 3) {
      setErrorMsg("Nama lengkap minimal 3 karakter.");
      return;
    }
    if (!/^(08|62)\d{8,13}$/.test(form.nomorHp)) {
      setErrorMsg("Nomor HP/WhatsApp harus diawali 08 atau 62 (10–15 digit).");
      return;
    }
    if (form.password.length < 8) {
      setErrorMsg("Kata sandi minimal 8 karakter.");
      return;
    }
    if (form.password !== form.konfirmasiPassword) {
      setErrorMsg("Konfirmasi kata sandi tidak cocok.");
      return;
    }

    setLoading(true);
    const nomorWa = form.nomorHp.startsWith("08")
      ? "62" + form.nomorHp.slice(1)
      : form.nomorHp;
    const panggilan =
      form.namaPanggilan.trim() || form.namaLengkap.trim().split(" ")[0];

    if (supabase) {
      const { data: userBaru, error: errUser } = await supabase
        .from("users")
        .insert([
          {
            email: form.email.trim().toLowerCase(),
            nomor_hp: nomorWa,
            password_hash: form.password,
            role: "penghuni",
            status_akun: "menunggu_persetujuan",
          },
        ])
        .select()
        .single();

      if (errUser) {
        setLoading(false);
        setErrorMsg(
          errUser.message.includes("duplicate")
            ? "Email atau nomor HP tersebut sudah terdaftar."
            : "Gagal menyimpan pendaftaran: " + errUser.message
        );
        return;
      }

      await supabase.from("penghuni").insert([
        {
          user_id: userBaru.id,
          nama_lengkap: form.namaLengkap.trim(),
          nama_panggilan: panggilan,
          nomor_whatsapp: nomorWa,
          catatan: `Memilih ID Kamar: ${form.kamarId}`,
        },
      ]);
    }

    setLoading(false);
    setSubmitted(true);
  };

  if (submitted) {
    return (
      <div className="flex min-h-screen w-full items-center justify-center px-4 py-8">
        <GlassCard strong className="w-full max-w-md text-center">
          <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
            <CheckCircle2 className="h-8 w-8" />
          </div>
          <h2 className="text-xl font-extrabold text-gray-900">
            Pendaftaran Terkirim
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-gray-600">
            Data pendaftaran untuk{" "}
            <span className="font-bold text-gray-900">{form.email}</span> berhasil
            disimpan ke database Kos Alika dan menunggu persetujuan pemilik kos.
          </p>
          <Link
            href="/"
            className="mt-6 flex h-12 w-full items-center justify-center rounded-2xl bg-gray-900 text-xs font-bold text-white"
          >
            Kembali ke Halaman Masuk
          </Link>
        </GlassCard>
      </div>
    );
  }

  return (
    <div className="mx-auto min-h-screen w-full max-w-2xl px-4 py-6 sm:px-6 sm:py-10">
      <Link
        href="/"
        className="mb-4 inline-flex min-h-[40px] items-center gap-2 text-xs font-bold text-gray-700 hover:text-gray-900"
      >
        <ArrowLeft className="h-4 w-4" />
        <span>Kembali ke Masuk</span>
      </Link>

      <GlassCard strong>
        <h1 className="text-xl font-extrabold text-gray-900 md:text-2xl">
          Pendaftaran Penghuni
        </h1>
        <p className="mt-1 text-xs text-gray-600 md:text-sm">
          Daftar satu kali. Pastikan nomor WhatsApp dan email aktif.
        </p>

        {errorMsg && (
          <div className="mt-4 rounded-2xl border border-rose-300 bg-rose-50 px-3.5 py-2.5 text-xs font-semibold text-rose-700">
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-bold text-gray-700">
                Nama Lengkap *
              </label>
              <input
                type="text"
                required
                value={form.namaLengkap}
                onChange={(e) =>
                  setForm({ ...form, namaLengkap: e.target.value })
                }
                placeholder="Sesuai KTP (minimal 3 karakter)"
                className="h-11 w-full rounded-2xl border border-gray-200 bg-white/95 px-3.5 text-sm outline-none focus:border-blue-600"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-gray-700">
                Nama Panggilan{" "}
                <span className="font-normal text-gray-400">(Opsional)</span>
              </label>
              <input
                type="text"
                value={form.namaPanggilan}
                onChange={(e) =>
                  setForm({ ...form, namaPanggilan: e.target.value })
                }
                placeholder="Otomatis dari kata pertama jika kosong"
                className="h-11 w-full rounded-2xl border border-gray-200 bg-white/95 px-3.5 text-sm outline-none focus:border-blue-600"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-bold text-gray-700">
              Pilih Nomor Kamar Tersedia *
            </label>
            <select
              required
              value={form.kamarId}
              onChange={(e) => setForm({ ...form, kamarId: e.target.value })}
              className="h-11 w-full rounded-2xl border border-gray-200 bg-white/95 px-3.5 text-sm outline-none focus:border-blue-600"
            >
              <option value="">-- Pilih kamar tersedia --</option>
              {daftarKamar.map((k) => (
                <option key={k.id} value={k.id}>
                  {k.nomor_kamar} — {k.tipe_kamar} (Rp
                  {Number(k.harga_bulanan).toLocaleString("id-ID")}/bln)
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-bold text-gray-700">
                Nomor HP / WhatsApp *
              </label>
              <input
                type="tel"
                required
                value={form.nomorHp}
                onChange={(e) => setForm({ ...form, nomorHp: e.target.value })}
                placeholder="0812xxxxxxxx"
                className="h-11 w-full rounded-2xl border border-gray-200 bg-white/95 px-3.5 text-sm outline-none focus:border-blue-600"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-gray-700">
                Email *
              </label>
              <input
                type="email"
                required
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="nama@email.com"
                className="h-11 w-full rounded-2xl border border-gray-200 bg-white/95 px-3.5 text-sm outline-none focus:border-blue-600"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-bold text-gray-700">
                Kata Sandi *
              </label>
              <input
                type="password"
                required
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                placeholder="Min. 8 karakter"
                className="h-11 w-full rounded-2xl border border-gray-200 bg-white/95 px-3.5 text-sm outline-none focus:border-blue-600"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold text-gray-700">
                Konfirmasi Sandi *
              </label>
              <input
                type="password"
                required
                value={form.konfirmasiPassword}
                onChange={(e) =>
                  setForm({ ...form, konfirmasiPassword: e.target.value })
                }
                placeholder="Ulangi sandi"
                className="h-11 w-full rounded-2xl border border-gray-200 bg-white/95 px-3.5 text-sm outline-none focus:border-blue-600"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="mt-2 h-12 w-full rounded-2xl bg-gray-900 text-sm font-bold text-white shadow-md transition hover:bg-gray-800 disabled:opacity-60"
          >
            {loading ? "Menyimpan..." : "Daftar Sekarang"}
          </button>
        </form>
      </GlassCard>
    </div>
  );
}