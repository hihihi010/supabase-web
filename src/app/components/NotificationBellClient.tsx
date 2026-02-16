"use client";

import NotificationBell from "./NotificationBell";

type Props = {
  userId: string | null;
};

export default function NotificationBellClient({ userId }: Props) {
  return <NotificationBell userId={userId} />;
}
