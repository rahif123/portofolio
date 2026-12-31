const SIMPANAN = 'bangkit-hp-bf470e2457c1', BERKAS = ["aksi.js","app.js","aturan.js","aura.js","bangkit.webmanifest","font/saira.woff2","gaya.css","gerakan.js","gudang-dasar.js","gudang.js","ikon-192.png","ikon-512.png","./","layanan.js","mulai.js","tanya.js"];
const akar = new URL('./', self.location).pathname;

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(SIMPANAN).then((c) => c.addAll(BERKAS.map((f) => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((x) => x.startsWith('bangkit-hp-') && x !== SIMPANAN).map((x) => caches.delete(x)))).then(() => self.clients.claim()));
});

const foto = (nama) => new Promise((ok) => {
  const r = indexedDB.open('bangkit-hp', 1);
  r.onupgradeneeded = () => { r.result.createObjectStore('isi'); r.result.createObjectStore('foto'); };
  r.onerror = () => ok(Response.error());
  r.onsuccess = () => {
    const a = r.result.transaction('foto').objectStore('foto').get(nama);
    a.onsuccess = () => { r.result.close(); ok(a.result ? new Response(a.result, { headers: { 'Content-Type': 'image/jpeg', 'Cache-Control': 'no-store' } }) : new Response('', { status: 404 })); };
    a.onerror = () => { r.result.close(); ok(Response.error()); };
  };
});

self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin || !u.pathname.startsWith(akar)) return;
  const f = u.pathname.slice(akar.length);
  if (f.startsWith('foto/')) return e.respondWith(foto(f.slice(5)));
  e.respondWith(caches.open(SIMPANAN).then((c) => c.match(e.request.mode === 'navigate' ? './' : e.request, { ignoreSearch: true })).then((r) => r ?? fetch(e.request)));
});
