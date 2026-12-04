const STATUS_STYLES = {
  "Belum dibayar": "bg-slate-200/85 text-slate-700 border-slate-300",
  "Menunggu verifikasi": "bg-amber-100/95 text-amber-800 border-amber-300",
  "Terverifikasi": "bg-emerald-100/95 text-emerald-800 border-emerald-300",
  "Ditolak": "bg-rose-100/95 text-rose-800 border-rose-300",
  "Terlambat": "bg-rose-100/95 text-rose-800 border-rose-300",
  "Aktif": "bg-emerald-100/95 text-emerald-800 border-emerald-300",
  "Nonaktif": "bg-slate-200/85 text-slate-600 border-slate-300",
  "Menunggu persetujuan": "bg-amber-100/95 text-amber-800 border-amber-300",
  "Tersedia": "bg-emerald-100/95 text-emerald-800 border-emerald-300",
  "Terisi": "bg-blue-100/95 text-blue-800 border-blue-300",
  "Dilaporkan": "bg-slate-200/85 text-slate-700 border-slate-300",
  "Diproses": "bg-amber-100/95 text-amber-800 border-amber-300",
  "Dipasang": "bg-amber-100/95 text-amber-800 border-amber-300",
  "Selesai": "bg-emerald-100/95 text-emerald-800 border-emerald-300",
  "Disetujui": "bg-blue-100/95 text-blue-800 border-blue-300",
  "Diajukan": "bg-slate-200/85 text-slate-700 border-slate-300",
};

export default function StatusBadge({ status }) {
  const style =
    STATUS_STYLES[status] || "bg-slate-100 text-slate-700 border-slate-300";

  return (
    <span
      className={`inline-flex shrink-0 items-center rounded-full border px-2.5 py-1 text-[11px] font-bold tracking-tight sm:px-3 sm:text-xs ${style}`}
    >
      {status}
    </span>
  );
}