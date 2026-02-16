self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (event) => event.waitUntil(self.clients.claim()));

// (나중에 web-push 붙일 때 여기서 push 이벤트 처리함)
self.addEventListener("push", (event) => {
  // MVP: 일단 빈 구현
});
