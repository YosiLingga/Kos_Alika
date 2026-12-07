"use client";

import { useState, useEffect } from "react";
import { Send, Mail, CheckCircle2 } from "lucide-react";
import GlassCard from "@/components/ui/GlassCard";
import StatusBadge from "@/components/ui/StatusBadge";
import { supabase } from "@/lib/supabase";
import { buatLinkWhatsApp } from "@/lib/whatsapp";

export default function PengingatJatuhTempoPage() {
  const [tagihanList, setTagihanList] = useState([]);
  const [terkirimId, setTerkirimId] = useState(null);
  const [pesanInfo, setPesanInfo] = useState("");

  useEffect(() => {
    async function muatTagihan() {
      if (!supabase) return;
      const { data } = await supabase
        .from("tagihan_pembayaran")
        .select(`
          id, periode_bulan, nominal_tagihan, tanggal_jatuh_tempo, status,
          penghuni ( nama_lengkap, nama_panggilan, nomor_whatsapp, users ( email ) ),
          penyewaan ( kamar ( nomor_kamar ) )
        `)
        .neq("status", "terverifikasi")
        .order("tanggal_jatuh_tempo", { ascending: true });

      if (data) setTagihanList(data);
    }
    muatTagihan();
  }, []);

  const handleKirimEmail = async (item) => {
    const emailTujuan = item.penghuni?.users?.email;
    if (!emailTujuan || emailTujuan.endsWith(".local")) {
      setPesanInfo("Penghuni ini tidak memiliki alamat email aktif.");
      return;
    }

    const res = await fetch("/api/kirim-email", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        tujuan: emailTujuan,
        subjek: `Pengingat Pembayaran Sewa ${item.penyewaan?.kamar?.nomor_kamar} — Kos Alika`,
        isiHtml: `
          <p>Halo <b>${item.penghuni?.nama_panggilan}</b>,</p>
          <p>Ini adalah pengingat pembayaran sewa <b>${item.penyewaan?.kamar?.nomor_kamar}</b> periode <b>${item.periode_bulan}</b> sebesar <b>Rp${Number(item.nominal_tagihan).toLocaleString("id-ID")}</b> yang jatuh tempo pada <b>${item.tanggal_jatuh_tempo}</b>.</p>
          <p>Silakan melakukan transfer dan mengunggah bukti pembayaran melalui portal Kos Alika. Terima kasih.</p>
        `,
      }),
    });

    const data = await res.json();
    setTerkirimId(item.id);
    setPesanInfo(
      data.ok
        ? `Email pengingat berhasil dikirim ke ${emailTujuan}`
        : `Info: ${data.pesan}`
    );
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-extrabold text-gray-900">
          Pengingat & Pantauan Jatuh Tempo
        </h1>
        <p className="text-xs text-gray-600">
          Kirim pengingat tagihan sewa lewat WhatsApp (wa.me) atau Email otomatis
        </p>
      </div>

      {pesanInfo && (
        <div className="rounded-2xl border border-blue-200 bg-blue-50/90 px-4 py-3 text-xs font-bold text-blue-800">
          {pesanInfo}
        </div>
      )}

      <div className="space-y-3">
        {tagihanList.map((item) => {
          const nomorKamar = item.penyewaan?.kamar?.nomor_kamar || "Kamar";
          const waUrl = buatLinkWhatsApp({
            namaPanggilan: item.penghuni?.nama_panggilan || "Penghuni",
            nomorHp: item.penghuni?.nomor_whatsapp || "",
            nomorKamar,
            tanggalJatuhTempo: item.tanggal_jatuh_tempo,
            nominal: item.nominal_tagihan,
          });

          return (
            <GlassCard key={item.id} strong className="p-4">
              <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-sm font-extrabold text-gray-900">
                      {item.penghuni?.nama_lengkap} • {nomorKamar}
                    </h3>
                    <StatusBadge
                      status={
                        item.status === "terlambat" ? "Terlambat" : "Belum dibayar"
                      }
                    />
                  </div>
                  <p className="mt-1 text-xs text-gray-600">
                    Tagihan: <b>Rp{Number(item.nominal_tagihan).toLocaleString("id-ID")}</b>{" "}
                    • Jatuh Tempo: <b>{item.tanggal_jatuh_tempo}</b>
                  </p>
                </div>

                <div className="flex flex-wrap gap-2">
                  <a
                    href={waUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-10 items-center gap-1.5 rounded-full bg-emerald-600 px-4 text-xs font-bold text-white hover:bg-emerald-700"
                  >
                    <Send className="h-3.5 w-3.5" />
                    <span>Kirim WA</span>
                  </a>

                  <button
                    type="button"
                    onClick={() => handleKirimEmail(item)}
                    className="inline-flex h-10 items-center gap-1.5 rounded-full bg-gray-900 px-4 text-xs font-bold text-white hover:bg-gray-800"
                  >
                    {terkirimId === item.id ? (
                      <>
                        <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                        <span>Terkirim</span>
                      </>
                    ) : (
                      <>
                        <Mail className="h-3.5 w-3.5" />
                        <span>Kirim Email</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </GlassCard>
          );
        })}
      </div>
    </div>
  );
}