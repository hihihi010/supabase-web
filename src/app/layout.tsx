import type { Metadata } from "next";
import "./globals.css";
import NotificationBell from "./components/NotificationBell";

export const metadata: Metadata = {
  title: "App",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  // 지금은 MVP라 user_id를 URL에서 뽑기 어렵기 때문에:
  // ✅ notifications 페이지에서만 user_id 쓰고, 여기서는 "빈 벨"로 둠.
  // 나중에 supabase auth 붙이면 여기서 session user.id 넘기면 됨.
  const userId = null;

  return (
    <html lang="ko">
      <body>
        <div style={{ position: "fixed", top: 14, left: 14, zIndex: 50 }}>
          <NotificationBell userId={userId} />
        </div>
        {children}
      </body>
    </html>
  );
}
