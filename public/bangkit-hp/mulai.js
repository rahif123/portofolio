// Menjalankan Bangkit sepenuhnya di HP: aturan yang sama dengan versi laptop, penyimpanan di HP,
// dan foto dibaca lewat aplikasi Claude (pertanyaannya dibagikan, jawabannya ditempel kembali).
import { Gudang, CadanganSalah } from './gudang.js';
import { Layanan, Salah } from './layanan.js';
import { AKSI } from './aksi.js';
import { SKEMA_MAKAN, SKEMA_TUBUH, WATAK_MAKAN, WATAK_TUBUH, mintaMakan, mintaTubuh, pesanLengkap } from './tanya.js';

let tawaran = null;
addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); tawaran = e; document.dispatchEvent(new Event('bangkit-pasang')); });
addEventListener('appinstalled', () => { tawaran = null; document.dispatchEvent(new Event('bangkit-pasang')); });

const g = new Gudang();
let l;
/** Satu per satu, juga antarjendela, supaya catatan tidak saling menimpa. */
const kerja = (isi) => navigator.locks.request('bangkit-hp', async () => {
  await g.muat();
  try { const hasil = await isi(); await g.tulis(); return hasil; } catch (e) { g.buang(); throw e; }
});

const dariUrl = async (blob) => {
  const url = URL.createObjectURL(blob);
  try { const i = new Image(); i.src = url; await i.decode(); return i; } finally { URL.revokeObjectURL(url); }
};
const keJpeg = (c, mutu) => new Promise((ok, gagal) => c.toBlob((b) => (b ? ok(b) : gagal(new Error('Fotonya gagal disiapkan.'))), 'image/jpeg', mutu));

/** Sesudah kalorinya didapat, foto makanan cukup kecil saja supaya memori HP tidak cepat penuh. */
async function kecilkan(nama) {
  const b = nama && await g.bacaFoto(nama);
  if (!b || b.size < 110_000) return;
  const i = await dariUrl(b), k = 800 / Math.max(i.naturalWidth, i.naturalHeight);
  if (k >= 1) return;
  const c = document.createElement('canvas');
  c.width = Math.round(i.naturalWidth * k); c.height = Math.round(i.naturalHeight * k);
  c.getContext('2d').drawImage(i, 0, 0, c.width, c.height);
  g.gantiFoto(nama, await keJpeg(c, 0.8));
}

/** Semua foto tubuh dijadikan satu gambar berlabel, karena tidak semua aplikasi menerima banyak foto sekaligus. */
async function gabung(foto) {
  const isi = [];
  for (const f of foto) isi.push({ label: f.label, g: await dariUrl(await g.bacaFoto(f.berkas.split('/').pop())) });
  const L = 640, T = 860, A = 46, kolom = isi.length > 3 ? Math.ceil(isi.length / 2) : isi.length, baris = Math.ceil(isi.length / kolom);
  const c = document.createElement('canvas'), x = c.getContext('2d');
  c.width = L * kolom; c.height = (T + A) * baris;
  x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height);
  x.fillStyle = '#000'; x.font = '26px sans-serif';
  isi.forEach(({ label, g: i }, n) => {
    const kx = (n % kolom) * L, ky = Math.floor(n / kolom) * (T + A), k = Math.min(L / i.naturalWidth, T / i.naturalHeight);
    x.fillText(label.replace(/:$/, ''), kx + 10, ky + 32, L - 20);
    x.drawImage(i, kx + (L - i.naturalWidth * k) / 2, ky + A, i.naturalWidth * k, i.naturalHeight * k);
  });
  return keJpeg(c, 0.88);
}

const unduh = (blob, nama) => {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob); a.download = nama;
  document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 60_000);
};

globalThis.BANGKIT_HP = {
  /** Disiapkan sebelum tombol ditekan: Chrome hanya mengizinkan berbagi sesaat sesudah ketukan. */
  async bahan(jenis, id) {
    if (jenis === 'cek') {
      const { foto, data } = l.bahanCek(id);
      return { teks: pesanLengkap(WATAK_TUBUH, SKEMA_TUBUH, `${foto.length > 1 ? 'Gambar ini gabungan beberapa foto, dan tiap foto diberi label di atasnya.\n' : ''}${mintaTubuh(data)}`), berkas: new File([await gabung(foto)], 'bangkit.jpg', { type: 'image/jpeg' }) };
    }
    const m = g.makan(id), b = m.foto && await g.bacaFoto(m.foto);
    return { teks: pesanLengkap(WATAK_MAKAN, SKEMA_MAKAN, mintaMakan({ foto: b, keterangan: m.keterangan })), berkas: b ? new File([b], 'bangkit.jpg', { type: 'image/jpeg' }) : null };
  },
  async bagikan({ teks, berkas }) {
    await navigator.clipboard?.writeText(teks).catch(() => {});
    const isi = berkas ? { files: [berkas], text: teks } : { text: teks };
    if (!navigator.share || !(navigator.canShare?.(isi) ?? !berkas)) return false;
    try { await navigator.share(isi); } catch (e) { if (e.name !== 'AbortError') return false; }
    return true;
  },
  async salin(teks) { try { await navigator.clipboard.writeText(teks); return true; } catch { return false; } },
  async tempel() { try { return await navigator.clipboard.readText(); } catch { return null; } },
  unduhFoto: (b) => unduh(b, `bangkit-${Date.now()}.jpg`),
  async cadangkan() {
    const blob = await kerja(async () => { g.simpan('cadangan', l.hari); return g.cadangkan(); });
    unduh(blob, `bangkit-cadangan-${l.hari}.json`);
  },
  async pulihkan(berkas) {
    await navigator.locks.request('bangkit-hp', async () => { await g.muat(); try { await g.pulihkan(berkas); } catch (e) { g.buang(); throw e instanceof CadanganSalah ? e : new Error('Cadangannya gagal dipulihkan. Mungkin memori HP penuh.'); } });
    for (const k of Object.keys(localStorage)) if (k.startsWith('bangkit-hp-')) localStorage.removeItem(k);
    location.reload();
  },
  get bisaDipasang() { return !!tawaran && !matchMedia('(display-mode: standalone)').matches; },
  get terpasang() { return matchMedia('(display-mode: standalone)').matches; },
  async pasang() { const t = tawaran; tawaran = null; await t?.prompt(); },
};

const TAMBAHAN = {
  'makan/jawab': async (b) => { l.jawabMakan(b); await kecilkan(g.makan(b.id).foto); },
  'makan/sendiri': async (b) => { l.isiSendiri(b); await kecilkan(g.makan(b.id).foto); },
  'cek/jawab': (b) => l.jawabCek(b),
};

const asli = globalThis.fetch.bind(globalThis);
const jawab = (kode, isi) => ({ ok: kode === 200, status: kode, json: async () => structuredClone(isi) });
globalThis.fetch = async (alamat, opsi = {}) => {
  if (typeof alamat !== 'string' || !alamat.startsWith('api/')) return asli(alamat, opsi);
  const nama = alamat.slice(4);
  try {
    return jawab(200, await kerja(async () => {
      if (nama !== 'keadaan') { const b = JSON.parse(opsi.body); await (TAMBAHAN[nama] ? TAMBAHAN[nama](b) : AKSI[nama](l, b)); }
      if (nama === 'profil') navigator.storage?.persist?.();
      const k = l.keadaan();
      return { ...k, cadangan: g.ambil('cadangan') };
    }));
  } catch (e) {
    if (e instanceof Salah) return jawab(400, { galat: e.message, rincian: e.rincian });
    console.error(e);
    return jawab(500, { galat: 'Catatan itu belum tersimpan. Periksa sisa memori HP, lalu coba lagi.' });
  }
};

// Service worker membuat aplikasinya terbuka tanpa internet dan menyajikan foto dari penyimpanan HP.
async function pekerja() {
  if (!navigator.serviceWorker) return;
  await navigator.serviceWorker.register('sw.js');
  if (navigator.serviceWorker.controller) return;
  await Promise.race([new Promise((ok) => navigator.serviceWorker.addEventListener('controllerchange', ok, { once: true })), new Promise((ok) => setTimeout(ok, 5000))]);
}

try {
  await Promise.all([g.buka(), pekerja().catch((e) => console.error(e))]);
  await kerja(() => { l = new Layanan({ gudang: g, mata: { manual: true } }); });
  await import('./app.js');
} catch (e) {
  console.error(e);
  document.getElementById('isi').innerHTML = '<section class="jendela"><h1>Bangkit tidak bisa dibuka</h1><p>Browser ini tidak mengizinkan penyimpanan. Buka lewat Chrome biasa, bukan mode samaran atau browser di dalam aplikasi lain.</p></section>';
}
