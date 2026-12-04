export function buatLinkWhatsApp({
  namaPanggilan,
  nomorHp,
  nomorKamar,
  tanggalJatuhTempo,
  nominal,
}) {
  const bersih = String(nomorHp || "").replace(/\D/g, "");
  const nomorWa = bersih.startsWith("0") ? "62" + bersih.slice(1) : bersih;
  const nominalFormat = Number(nominal || 0).toLocaleString("id-ID");

  const pesan = `Halo ${namaPanggilan}, pengingat dari Kos Alika. Sewa ${nomorKamar} jatuh tempo pada ${tanggalJatuhTempo}, nominal Rp${nominalFormat}. Silakan lakukan pembayaran lalu unggah bukti transfer di website Kos Alika. Terima kasih.`;

  return `https://wa.me/${nomorWa}?text=${encodeURIComponent(pesan)}`;
}