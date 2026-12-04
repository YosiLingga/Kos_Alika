import { NextResponse } from "next/server";
import nodemailer from "nodemailer";

export async function POST(request) {
  try {
    const { tujuan, subjek, isiHtml } = await request.json();

    if (!process.env.GMAIL_USER || !process.env.GMAIL_APP_PASSWORD) {
      return NextResponse.json(
        { ok: false, pesan: "GMAIL_USER atau GMAIL_APP_PASSWORD belum diisi di .env.local" },
        { status: 400 }
      );
    }

    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: process.env.GMAIL_USER,
        pass: process.env.GMAIL_APP_PASSWORD,
      },
    });

    await transporter.sendMail({
      from: `"Kos Alika" <${process.env.GMAIL_USER}>`,
      to: tujuan,
      subject: subjek,
      html: isiHtml,
    });

    return NextResponse.json({ ok: true, pesan: "Email berhasil dikirim" });
  } catch (error) {
    return NextResponse.json(
      { ok: false, pesan: error.message || "Gagal mengirim email" },
      { status: 500 }
    );
  }
}