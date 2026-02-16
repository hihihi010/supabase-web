import { NextResponse } from "next/server";
import { Resend } from "resend";

const resend = new Resend(process.env.RESEND_API_KEY!);

export async function POST(req: Request) {
  const { to, subject, html } = await req.json();
  if (!to) return NextResponse.json({ error: "to required" }, { status: 400 });

  await resend.emails.send({
    from: process.env.EMAIL_FROM!,
    to,
    subject: subject || "새 알림",
    html: html || "<p>새 알림이 있어요.</p>",
  });

  return NextResponse.json({ ok: true });
}
