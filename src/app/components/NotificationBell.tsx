"use client";

import { useEffect, useState } from "react";

export default function NotificationBell({ userId }: { userId?: string | null }) {
  const [count, setCount] = useState<number>(0);

  async function load() {
    if (!userId) return setCount(0);
    const res = await fetch(`/api/notifications/unread-count?user_id=${userId}`, { cache: "no-store" });
    const data = await res.json();
    setCount(data.count ?? 0);
  }

  useEffect(() => {
    load();
    const handler = () => load();
    window.addEventListener("notifications:updated", handler);
    return () => window.removeEventListener("notifications:updated", handler);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userId]);

  return (
    <a
      href={userId ? `/notifications?user_id=${userId}` : "/notifications"}
      style={{ position: "relative", display: "inline-flex", alignItems: "center", gap: 8 }}
    >
      <span style={{ fontSize: 22 }}>🔔</span>
      {count > 0 && (
        <span
          style={{
            position: "absolute",
            top: -6,
            left: 14,
            minWidth: 18,
            height: 18,
            padding: "0 6px",
            borderRadius: 999,
            background: "red",
            color: "white",
            fontSize: 12,
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
            lineHeight: 1,
          }}
        >
          {count}
        </span>
      )}
    </a>
  );
}
