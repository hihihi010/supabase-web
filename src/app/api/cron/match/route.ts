import { NextResponse } from "next/server";

export async function GET() {
  // 보안: 외부에서 함부로 치지 못하게 토큰(옵션) 체크 추천
  // if (process.env.CRON_SECRET) {
  //   const auth = headers().get("authorization");
  //   if (auth !== `Bearer ${process.env.CRON_SECRET}`) {
  //     return NextResponse.json({ ok: false, error: "unauthorized" }, { status: 401 });
  //   }
  // }

  const baseUrl =
    process.env.NEXT_PUBLIC_BASE_URL ||
    (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : "http://localhost:3000");

  // 네가 이미 만들어둔 “매칭 실행” API가 있다면 그걸 호출하면 됨.
  // 예: /api/match (네가 PowerShell로 때리던 그거)
  const res = await fetch(`${baseUrl}/api/match`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: "{}",
    cache: "no-store",
  });

  const text = await res.text().catch(() => "");
  return NextResponse.json({
    ok: res.ok,
    status: res.status,
    body: text,
  });
}
