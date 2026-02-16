import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabaseAdmin";

export async function POST() {
  const { data: searches, error: sErr } = await supabaseAdmin
    .from("saved_searches")
    .select("id, user_id, model, min_price, max_price");

  if (sErr) return NextResponse.json({ ok: false, error: sErr.message }, { status: 500 });

  const { data: listings, error: lErr } = await supabaseAdmin
    .from("listings")
    .select("id, title, price");

  if (lErr) return NextResponse.json({ ok: false, error: lErr.message }, { status: 500 });

  const toInsert: { user_id: string; listing_id: string; search_id: string }[] = [];

  for (const search of searches ?? []) {
    const model = (search.model ?? "").trim().toLowerCase();
    const min = search.min_price ?? null;
    const max = search.max_price ?? null;

    for (const listing of listings ?? []) {
      const title = (listing.title ?? "").toLowerCase();
      const price = listing.price ?? null;

      if (model && !title.includes(model)) continue;
      if (price === null) continue;
      if (min !== null && price < min) continue;
      if (max !== null && price > max) continue;

      toInsert.push({
        user_id: search.user_id,
        listing_id: listing.id,
        search_id: search.id,
      });
    }
  }

  if (toInsert.length > 0) {
    const { error: nErr } = await supabaseAdmin
      .from("notifications")
      .upsert(toInsert, { onConflict: "user_id,listing_id,search_id" });

    if (nErr) return NextResponse.json({ ok: false, error: nErr.message }, { status: 500 });
  }

  return NextResponse.json({ ok: true, inserted: toInsert.length });
}
