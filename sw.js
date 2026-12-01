/* Proud Korean Study: offline support.
   The app shell is cached at install. Book pages and audio are cached the first
   time they are used, or all at once from Settings > "Save for offline use". */
const VERSION = '3.8.0-202612011052';
const SHELL = `shell-${VERSION}`, MEDIA = 'media-v1';
const SHELL_FILES = ['./', 'index.html', 'styles.css', 'app.js', 'data.js', 'audio-index.js', 'en-fix.js', 'i18n.js', 'tl/uz.js', 'tl/vi.js', 'tl/zh.js', 'ui/uz.js', 'ui/vi.js', 'ui/zh.js', 'boxes.js', 'anthem/times.js', 'pwa.js',
  'fonts/PretendardVariable.woff2', 'fonts/GowunBatang-Regular.woff2', 'fonts/GowunBatang-Bold.woff2',
  'manifest.webmanifest', 'icons/icon-192.png', 'icons/icon-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(SHELL).then(c => c.addAll(SHELL_FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('shell-') && k !== SHELL).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  const media = /\/(pages|audio|anthem)\/.*\.(jpg|ogg)$/.test(u.pathname);
  if (media) {
    // cache first; audio elements send Range requests, so answer from the full cached file
    e.respondWith(caches.open(MEDIA).then(async c => {
      const key = u.origin + u.pathname;
      let r = await c.match(key);
      if (!r) {
        r = await fetch(key);
        if (r.ok) c.put(key, r.clone()); else return r;
      }
      const range = e.request.headers.get('range');
      if (!range) return r;
      // Safari needs a 206 answer for media
      const buf = await r.arrayBuffer(), m = /bytes=(\d*)-(\d*)/.exec(range) || [];
      const start = +m[1] || 0, end = m[2] ? Math.min(+m[2], buf.byteLength - 1) : buf.byteLength - 1;
      return new Response(buf.slice(start, end + 1), { status: 206, headers: {
        'Content-Type': r.headers.get('Content-Type') || 'application/octet-stream',
        'Content-Range': `bytes ${start}-${end}/${buf.byteLength}`, 'Content-Length': String(end - start + 1), 'Accept-Ranges': 'bytes' } });
    }));
    return;
  }
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(r => r || fetch(e.request)));
});
