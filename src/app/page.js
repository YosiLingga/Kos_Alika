"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Building2, LogIn, UserPlus, User, ShieldCheck } from "lucide-react";
import GlassCard from "@/components/ui/GlassCard";
import { supabase } from "@/lib/supabase";

export default function LoginPage() {
  const router = useRouter();
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  const handleLogin = (e) => {
    e.preventDefault();
    setErrorMsg("");
    const idLower = identifier.toLowerCase();
    if (idLower.includes("pemilik") || idLower.includes("admin")) {
      router.push("/pemilik");
    } else {
      router.push("/penghuni");
    }
  };

  const handleGoogleLogin = async () => {
    setErrorMsg("");
    if (!supabase) {
      setErrorMsg("Koneksi Supabase belum terpasang di .env.local.");
      return;
    }
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${window.location.origin}/penghuni`,
      },
    });
    if (error) {
      setErrorMsg("Login Google belum diaktifkan: " + error.message);
    }
  };

  return (
    <div className="flex min-h-screen w-full items-center justify-center px-4 py-8 sm:px-6 lg:py-12">
      <div className="grid w-full max-w-md grid-cols-1 items-center gap-6 lg:max-w-4xl lg:grid-cols-12 lg:gap-8">
        {/* Kolom Branding & Pratinjau (Atas di HP, Kiri di Laptop) */}
        <div className="space-y-5 text-center lg:col-span-5 lg:text-left">
          <div>
            <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-3xl bg-blue-600 text-white shadow-lg lg:mx-0">
              <Building2 className="h-7 w-7" />
            </div>
            <h1 className="text-2xl font-extrabold tracking-tight text-gray-900 sm:text-3xl lg:text-4xl">
              Kos Alika
            </h1>
            <p className="mt-1.5 text-xs font-medium text-gray-600 sm:text-sm">
              Sistem Informasi Pengelolaan Sewa, Pembayaran Digital, & Layanan
              Penghuni Kos
            </p>
          </div>

          <GlassCard className="p-4">
            <p className="mb-2.5 text-center text-[11px] font-bold tracking-wide text-gray-500 uppercase lg:text-left">
              Pratinjau Cepat Tampilan Peran
            </p>
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              <Link
                href="/penghuni"
                className="flex h-11 items-center justify-center gap-1.5 rounded-xl bg-white/95 text-xs font-bold text-gray-900 shadow-xs transition hover:bg-blue-600 hover:text-white"
              >
                <User className="h-3.5 w-3.5" />
                <span>Layar Penghuni</span>
              </Link>
              <Link
                href="/pemilik"
                className="flex h-11 items-center justify-center gap-1.5 rounded-xl bg-white/95 text-xs font-bold text-gray-900 shadow-xs transition hover:bg-gray-900 hover:text-white"
              >
                <ShieldCheck className="h-3.5 w-3.5" />
                <span>Layar Pemilik</span>
              </Link>
            </div>
          </GlassCard>
        </div>

        {/* Kolom Form Login (Bawah di HP, Kanan di Laptop) */}
        <div className="lg:col-span-7">
          <GlassCard strong>
            <h2 className="text-lg font-extrabold text-gray-900 md:text-xl">
              Masuk ke Akun
            </h2>
            <p className="mt-0.5 text-xs text-gray-600">
              Gunakan email atau nomor HP/WhatsApp yang terdaftar
            </p>

            {errorMsg && (
              <div className="mt-3 rounded-2xl border border-rose-300 bg-rose-50 px-3.5 py-2.5 text-xs font-semibold text-rose-700">
                {errorMsg}
              </div>
            )}

            <form onSubmit={handleLogin} className="mt-5 space-y-3.5">
              <div>
                <label className="mb-1 block text-xs font-bold text-gray-700">
                  Email atau Nomor HP
                </label>
                <input
                  type="text"
                  required
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder="budi@email.com atau pemilik@kosalika.id"
                  className="h-11 w-full rounded-2xl border border-gray-200 bg-white/95 px-3.5 text-sm outline-none focus:border-blue-600"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-gray-700">
                  Kata Sandi
                </label>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Masukkan kata sandi"
                  className="h-11 w-full rounded-2xl border border-gray-200 bg-white/95 px-3.5 text-sm outline-none focus:border-blue-600"
                />
              </div>

              <button
                type="submit"
                className="mt-2 flex h-12 w-full items-center justify-center gap-2 rounded-2xl bg-gray-900 text-sm font-bold text-white shadow-md transition hover:bg-gray-800"
              >
                <LogIn className="h-4 w-4" />
                <span>Masuk Sekarang</span>
              </button>
            </form>

            <button
              type="button"
              onClick={handleGoogleLogin}
              className="mt-3 flex h-11 w-full items-center justify-center gap-2 rounded-2xl border border-gray-300 bg-white text-xs font-bold text-gray-800 shadow-2xs transition hover:bg-gray-50"
            >
              <span>Masuk dengan Akun Google</span>
            </button>

            <div className="mt-5 border-t border-gray-200/80 pt-4 text-center">
              <p className="text-xs text-gray-600">Belum punya akun penghuni?</p>
              <Link
                href="/daftar"
                className="mt-2 inline-flex h-11 w-full items-center justify-center gap-1.5 rounded-2xl border border-blue-200 bg-blue-50/90 text-xs font-bold text-blue-700 transition hover:bg-blue-100"
              >
                <UserPlus className="h-4 w-4" />
                <span>Daftar Sebagai Penghuni Baru</span>
              </Link>
            </div>
          </GlassCard>
        </div>
      </div>
    </div>
  );
}