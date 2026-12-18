// Messages service worker: push notifications + notification click.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));

// Some networks block *.vercel.app. On the vercel.app address only: if a Messages page cannot be
// reached within 8 seconds, open the same page on the GitHub Pages copy. Nothing is cached.
const MIRROR = 'https://githaiga2861.github.io/Nurse-Delegation-Management-System';
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.mode !== 'navigate') return;
  const u = new URL(req.url);
  if (u.origin !== self.location.origin || !/vercel\.app$/.test(self.location.hostname)) return;
  e.respondWith((async () => {
    try {
      return await Promise.race([fetch(req), new Promise((_, rej) => setTimeout(() => rej(new Error('timeout')), 8000))]);
    } catch (err) {
      const target = (MIRROR + u.pathname + u.search + (u.search ? '&' : '?') + 'from=vercel').replace(/[<>"']/g, encodeURIComponent);
      return new Response('<!DOCTYPE html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">' +
        '<meta http-equiv="refresh" content="0;url=' + target + '"><title>Opening…</title>' +
        '<p style="font-family:sans-serif;padding:24px">This network cannot reach the main address. Opening the backup copy… <a href="' + target + '">Continue</a></p>',
        { headers: { 'Content-Type': 'text/html; charset=utf-8' } });
    }
  })());
});

self.addEventListener('push', (event) => {
  let d = {};
  try { d = event.data ? event.data.json() : {}; } catch (e) { d = { body: event.data && event.data.text() }; }
  event.waitUntil((async () => {
    const wins = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    // Skip the banner if the chat is open and visible on this device
    if (wins.some((w) => w.visibilityState === 'visible' && w.url.startsWith(self.registration.scope))) return;
    const prev = await self.registration.getNotifications({ tag: 'chat' });
    const count = prev.reduce((n, p) => n + ((p.data && p.data.count) || 1), 0) + 1;
    if ('setAppBadge' in self.navigator) { try { await self.navigator.setAppBadge(count); } catch (e) {} }
    await self.registration.showNotification(d.title || 'New message', {
      body: count > 1 ? `${d.body || ''}\n(${count} new messages)` : (d.body || 'New message'),
      tag: 'chat',
      renotify: true,
      icon: 'icon-192.png',
      badge: 'icon-192.png',
      data: { url: d.url || self.registration.scope, count },
    });
  })());
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const url = (event.notification.data && event.notification.data.url) || self.registration.scope;
  event.waitUntil((async () => {
    const wins = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    for (const w of wins) {
      if (w.url.startsWith(self.registration.scope)) { await w.focus(); return; }
    }
    await self.clients.openWindow(url);
  })());
});
