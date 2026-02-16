import type { Metadata } from "next";
import "./globals.css";
import NotificationBell from "./components/NotificationBell";
import ServiceWorkerRegister from "./components/ServiceWorkerRegister";

export const metadata: Metadata = { title: "App" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const userId = null;

  return (
    <html lang="ko">
      <body>
        <ServiceWorkerRegister />
        <div style={{ position: "fixed", top: 14, left: 14, zIndex: 50 }}>
          <NotificationBell userId={userId} />
        </div>
        {children}
      </body>
    </html>
  );
}
