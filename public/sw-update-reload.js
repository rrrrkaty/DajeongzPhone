// When a new service worker activates, reload pages still controlled by the
// previous worker so visitors see the new version on the same visit instead
// of the precached old desktop. On first install there is no controlled
// client yet (clientsClaim runs after this handler), so nothing reloads.
self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const clients = await self.clients.matchAll({ type: "window" });
      // Do not wait for the navigations to finish: their fetch events are
      // queued behind this activation, so awaiting them would deadlock.
      await Promise.race([
        Promise.all(
          clients
            .filter((client) => client.url.startsWith(self.registration.scope))
            .map((client) => client.navigate(client.url).catch(() => undefined)),
        ),
        new Promise((resolve) => setTimeout(resolve, 1000)),
      ]);
    })(),
  );
});
