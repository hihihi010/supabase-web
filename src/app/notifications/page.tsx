"use client";

import { useEffect, useState } from "react";

type Notif = {
  id: string;
  created_at: string;
  user_id: string;
  listing_id: string | null;
  search_id: string | null;
  is_read: boolean;

  // 표시용 (조인/뷰로 내려오는 값)
  listing_title?: string | null;
  listing_price?: number | null;

  search_title?: string | null;
  model?: string | null;
  min_price?: number | null;
  max_price?: number | null;
  region?: string | null;
};

export default function NotificationsPage() {
  const [items, setItems] = useState<Notif[]>([]);
  const [loading, setLoading] = useState(false);
  const [userId, setUserId] = useState<string | null>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const id = new URLSearchParams(window.location.search).get("user_id");
    setUserId(id);
  }, []);

  async function load() {
    if (!userId) return;
    setLoading(true);
    try {
      const res = await fetch(`/api/notifications?user_id=${userId}`, {
        cache: "no-store",
      });
      const data = await res.json();
      setItems(Array.isArray(data) ? data : []);
      window.dispatchEvent(new Event("notifications:updated"));
    } finally {
      setLoading(false);
    }
  }

  async function markRead(id: string) {
    await fetch(`/api/notifications/${id}/read`, { method: "POST" });

    // ✅ UI 즉시 반영 + 배지 갱신 트리거
    setItems((prev) =>
      prev.map((n) => (n.id === id ? { ...n, is_read: true } : n))
    );
    window.dispatchEvent(new Event("notifications:updated"));
  }

  useEffect(() => {
    if (userId) load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userId]);

  return (
    <main style={{ maxWidth: 760, margin: "40px auto", padding: 16 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
        <h1 style={{ margin: 0 }}>알림</h1>
        <button onClick={load} disabled={loading || !userId}>
          새로고침
        </button>
      </div>

      <div style={{ marginTop: 12, color: "#666" }}>
        user_id:{" "}
        <code>
          {!mounted
            ? "(로딩중...)"
            : userId || "(없음) ?user_id=... 붙여서 들어와"}
        </code>
      </div>

      <div style={{ marginTop: 16, display: "grid", gap: 12 }}>
        {!userId ? (
          <div style={{ color: "#666" }}>
            URL에 <code>?user_id=...</code> 붙여서 들어와.
          </div>
        ) : items.length === 0 ? (
          <div style={{ color: "#666" }}>알림이 없어.</div>
        ) : (
          items.map((n) => (
            <div
              key={n.id}
              style={{
                border: "1px solid #e5e5e5",
                borderRadius: 12,
                padding: 16,
                background: n.is_read ? "#fafafa" : "white",
                opacity: n.is_read ? 0.7 : 1,
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <div style={{ fontWeight: 800 }}>
                  {n.is_read ? "읽음" : "NEW"} 알림
                </div>
                <div style={{ color: "#666", fontSize: 13 }}>
                  {new Date(n.created_at).toLocaleString("ko-KR")}
                </div>
              </div>

              {/* ✅ 이거 어디야? 위치 */}
              <div style={{ marginTop: 10, fontSize: 15, lineHeight: 1.5 }}>
                <div>
                  <b>이거 어디야?</b>{" "}
                  <span style={{ color: "#333" }}>
                    {n.region || "-"} / {n.model || "-"}
                    {typeof n.listing_price === "number"
                      ? ` / ${n.listing_price.toLocaleString()}원`
                      : ""}
                  </span>
                </div>

                <div style={{ marginTop: 6, color: "#666" }}>
                  매물: <b>{n.listing_title || "-"}</b> / 조건:{" "}
                  <b>{n.search_title || "-"}</b>
                </div>

                <div style={{ marginTop: 10, color: "#666" }}>
                  listing: <code>{n.listing_id || "-"}</code>
                </div>
                <div style={{ color: "#666" }}>
                  search: <code>{n.search_id || "-"}</code>
                </div>
              </div>

              <div style={{ marginTop: 12, display: "flex", gap: 8 }}>
                {!n.is_read && (
                  <button onClick={() => markRead(n.id)}>읽음 처리</button>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </main>
  );
}
