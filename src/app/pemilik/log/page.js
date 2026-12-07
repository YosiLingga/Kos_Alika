"use client";

import { useState, useEffect } from "react";
import { History } from "lucide-react";
import GlassCard from "@/components/ui/GlassCard";
import { supabase } from "@/lib/supabase";

export default function LogAktivitasPage() {
  const [logs, setLogs] = useState([]);

  useEffect(() => {
    async function muatLog() {
      if (!supabase) return;
      const { data } = await supabase
        .from("log_aktivitas")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(50);
      if (data) setLogs(data);
    }
    muatLog();
  }, []);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-extrabold text-gray-900">
          Log Aktivitas Sistem
        </h1>
        <p className="text-xs text-gray-600">
          Riwayat perubahan penting pada akun, kontrak sewa, pembayaran, dan fasilitas kos
        </p>
      </div>

      <div className="space-y-2.5">
        {logs.map((item) => (
          <GlassCard key={item.id} className="p-4">
            <div className="flex items-start gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-2xl bg-blue-600/15 text-blue-700">
                <History className="h-4 w-4" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-xs font-extrabold text-gray-900 sm:text-sm">
                    {item.aksi}
                  </p>
                  <span className="rounded-full bg-white px-2.5 py-0.5 text-[10px] font-bold text-gray-500">
                    {item.entitas}
                  </span>
                </div>
                <p className="mt-1 text-xs text-gray-600">{item.detail}</p>
              </div>
            </div>
          </GlassCard>
        ))}
      </div>
    </div>
  );
}