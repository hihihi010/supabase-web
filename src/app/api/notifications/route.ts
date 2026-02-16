import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/app/lib/supabaseAdmin";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const userId = searchParams.get("user_id");
  if (!userId) return NextResponse.json({ error: "user_id required" }, { status: 400 });

  // notifications + listings + saved_searches JOIN
  const { data, error } = await supabaseAdmin
    .from("notifications")
    .select(
      `
      id,
      created_at,
      user_id,
      is_read,
      listing_id,
      search_id,
      listings:listing_id (
        id,
        title,
        price,
        region
      ),
      saved_searches:search_id (
        id,
        title,
        model,
        min_price,
        max_price,
        region
      )
    `
    )
    .eq("user_id", userId)
    .order("created_at", { ascending: false })
    .limit(50);

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  // 프론트가 쓰기 쉬운 평탄화
  const items =
    data?.map((n: any) => ({
      id: n.id,
      created_at: n.created_at,
      user_id: n.user_id,
      is_read: n.is_read ?? false,

      listing_id: n.listing_id,
      listing_title: n.listings?.title ?? null,
      listing_price: n.listings?.price ?? null,
      listing_region: n.listings?.region ?? null,

      search_id: n.search_id,
      search_title: n.saved_searches?.title ?? null,
      model: n.saved_searches?.model ?? null,
      min_price: n.saved_searches?.min_price ?? null,
      max_price: n.saved_searches?.max_price ?? null,
      region: n.saved_searches?.region ?? null,
    })) ?? [];

  return NextResponse.json(items);
}
