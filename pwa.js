/* Web and phone build only: offline support and "Save for offline use". */
(() => {
  if (!('serviceWorker' in navigator) || !/^https?:/.test(location.protocol)) return;
  // a new release installs in the background; once it takes over, offer a reload so the new version shows now
  const hadController = !!navigator.serviceWorker.controller;
  navigator.serviceWorker.register('sw.js').then(reg => { reg.update().catch(() => {}); setInterval(() => reg.update().catch(() => {}), 30 * 60 * 1000); });
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (!hadController || document.getElementById('update-bar')) return;
    const bar = document.createElement('div'); bar.id = 'update-bar';
    bar.innerHTML = '<span>A new version of the app is ready.</span> <button class="btn small primary" type="button">Reload</button>';
    bar.querySelector('button').onclick = () => location.reload();
    document.body.appendChild(bar);
  });
  const all = () => {
    const files = [];
    for (let p = 1; p <= (window.BOOK ? window.BOOK.totalPages : 118); p++) files.push(`pages/${String(p).padStart(3, '0')}.jpg`);
    files.push('anthem/choir.ogg', 'anthem/inst.ogg');
    return files;
  };
  window.PWA = {
    // voice: folder name under audio/ ('cosy' or 'qm'); both voices if omitted
    async saveOffline(voices, onProgress, signal) {
      const ids = [...new Set(Object.values(window.AUDIO || {}))];
      const files = all().concat(...voices.map(v => ids.map(id => `audio/${v}/${id}.ogg`)));
      const c = await caches.open('media-v1');
      const have = new Set((await c.keys()).map(r => new URL(r.url).pathname.replace(/^.*?\/(pages|audio)\//, '$1/')));
      const todo = files.filter(f => !have.has(f));
      let done = files.length - todo.length, failed = 0;
      onProgress(done, files.length);
      const base = new URL('.', location.href);
      const worker = async () => {
        while (todo.length && !(signal && signal.aborted)) {
          const f = todo.shift(), url = new URL(f, base).href;
          try { const r = await fetch(url); if (r.ok) await c.put(url, r); else failed++; } catch { failed++; }
          onProgress(++done, files.length);
        }
      };
      await Promise.all(Array.from({ length: 6 }, worker));
      if (navigator.storage && navigator.storage.persist) navigator.storage.persist();
      return { total: files.length, failed };
    },
    async savedCount() {
      const c = await caches.open('media-v1'); return (await c.keys()).length;
    }
  };
})();
