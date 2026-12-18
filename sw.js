// Main app service worker (registered only on the vercel.app address).
// Some networks block *.vercel.app. If a page of this site cannot be reached within 8 seconds,
// the same page opens on the GitHub Pages copy instead. Nothing is cached; all other requests
// go to the network as usual.
const MIRROR = 'https://githaiga2861.github.io/Nurse-Delegation-Management-System';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.mode !== 'navigate') return;
  const u = new URL(req.url);
  if (u.origin !== self.location.origin || !/vercel\.app$/.test(self.location.hostname)) return;
  e.respondWith(openOrMirror(req, u));
});
async function openOrMirror(req, u) {
  try {
    return await Promise.race([
      fetch(req),
      new Promise((_, rej) => setTimeout(() => rej(new Error('timeout')), 8000)),
    ]);
  } catch (err) {
    const target = MIRROR + u.pathname + u.search + (u.search ? '&' : '?') + 'from=vercel';
    const safe = target.replace(/[<>"']/g, encodeURIComponent);
    return new Response(
      '<!DOCTYPE html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">' +
      '<meta http-equiv="refresh" content="0;url=' + safe + '"><title>Opening…</title>' +
      '<p style="font-family:sans-serif;padding:24px">This network cannot reach the main address. Opening the backup copy… ' +
      '<a href="' + safe + '">Continue</a></p>',
      { headers: { 'Content-Type': 'text/html; charset=utf-8' } });
  }
}
