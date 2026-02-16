"use client";

import { useEffect, useState } from "react";

export default function NotificationBell({
  userId,
}: {
  userId: string | null;
}) {
  const [count, setCount] = useState<number>(0);

  async function refresh() {
    if (!userId) return;
    try {
      const res = await fetch(`/api/notifications/unread-count?user_id=${userId}`, {
        cache: "no-store",
      });
      const data = await res.json();
      setCount(typeof data?.count === "number" ? data.count : 0);
    } catch {
      setCount(0);
    }
  }

  useEffect(() => {
    refresh();

    const onUpdate = () => refresh();
    window.addEventListener("notifications:updated", onUpdate);
    return () => window.removeEventListener("notifications:updated", onUpdate);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userId]);

  // userId 없으면 표시하지 않음 (MVP)
  if (!userId) return null;

  return (
    <a
      href={`/notifications?user_id=${userId}`}
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 8,
        textDecoration: "none",
        color: "inherit",
      }}
      title="알림"
    >
      <span style={{ fontSize: 22 }}>🔔</span>

      {count > 0 && (
        <span
          style={{
            minWidth: 18,
            height: 18,
            padding: "0 6px",
            borderRadius: 999,
            background: "crimson",
            color: "white",
            fontSize: 12,
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
            fontWeight: 800,
          }}
        >
          {count}
        </span>
      )}
    </a>
  );
}
