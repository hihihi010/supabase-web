import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/app/lib/supabaseAdmin";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const user_id = searchParams.get("user_id");
  if (!user_id) return NextResponse.json([]);

  // ✅ 너가 이미 조인된 결과를 쓰고 있으면 여기 select를 그에 맞춰 수정하면 됨.
  const { data, error } = await supabaseAdmin
    .from("notifications_view") // 뷰 없으면 "notifications" 로 바꾸고 필요한 필드만
    .select("*")
    .eq("user_id", user_id)
    .order("created_at", { ascending: false })
    .limit(50);

  if (error) {
    // fallback: notifications로 시도
    const fallback = await supabaseAdmin
      .from("notifications")
      .select("*")
      .eq("user_id", user_id)
      .order("created_at", { ascending: false })
      .limit(50);

    return NextResponse.json(fallback.data ?? []);
  }

  return NextResponse.json(data ?? []);
}
