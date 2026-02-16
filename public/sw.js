self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (event) => event.waitUntil(self.clients.claim()));
self.addEventListener("push", (event) => {
  const data = event.data ? event.data.json() : {};
  const title = data.title || "새 알림";
  const options = {
    body: data.body || "알림이 도착했어요",
    data: data.data || {},
  };
  event.waitUntil(self.registration.showNotification(title, options));
});
