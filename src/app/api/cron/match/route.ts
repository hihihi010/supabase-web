// src/app/api/cron/match/route.ts
import { NextResponse } from "next/server";

export async function GET() {
  // TODO: 여기서 매칭 돌리고 notifications insert
  return NextResponse.json({ ok: true });
}
