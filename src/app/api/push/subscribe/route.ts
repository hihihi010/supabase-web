import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabaseAdmin";

export async function POST(req: Request) {
  const { user_id, subscription } = await req.json();
  if (!user_id || !subscription?.endpoint) {
    return NextResponse.json({ error: "bad request" }, { status: 400 });
  }

  const { endpoint, keys } = subscription;
  const { p256dh, auth } = keys || {};

  const { error } = await supabaseAdmin.from("push_subscriptions").upsert(
    { user_id, endpoint, p256dh, auth },
    { onConflict: "endpoint" }
  );

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true });
}
