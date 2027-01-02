// Menjalankan aplikasi yang sama persis tanpa server: aturan aslinya dipakai, hanya penyimpanan dan
// pembaca fotonya yang diganti. Pemainnya rekaan. Kalori foto contoh adalah hasil Claude yang direkam sebelumnya.
import { Gudang } from './gudang.js';
import { Layanan, Salah } from './layanan.js';
import { AKSI } from './aksi.js';
import { CONTOH } from './contoh.js';

const tunggu = (ms) => new Promise((r) => setTimeout(r, ms));
let geser = 0;                                   // hari yang sudah dilompati pengunjung
let simulasi = null;                             // jam selama riwayat dibuat
const jam = () => { if (simulasi) return simulasi; const d = new Date(); d.setDate(d.getDate() + geser); return d; };

const it = (nama, porsi, kkal, protein, karbo, lemak) => ({ nama, porsi, gram: 0, kkal, kkal_min: Math.round(kkal * 0.8), kkal_max: Math.round(kkal * 1.25), protein, karbo, lemak });
const TULISAN = {
  'Bubur ayam': [it('Bubur', '1 mangkuk', 230, 5, 46, 3), it('Ayam suwir dan kerupuk', '1 genggam', 170, 14, 8, 9)],
  'Telur, tempe, dan nasi': [it('Nasi putih', '1 centong', 200, 4, 44, 0), it('Telur dadar', '2 butir', 210, 14, 2, 16), it('Tempe goreng', '3 potong', 190, 14, 9, 11)],
  'Ayam bakar dan lalapan': [it('Nasi putih', '1,5 centong', 290, 5, 64, 1), it('Ayam bakar', '1 potong dada', 290, 42, 6, 10), it('Lalapan dan sambal', '1 porsi', 60, 2, 7, 3)],
  'Pisang dan susu': [it('Pisang', '1 buah', 105, 1, 27, 0), it('Susu', '1 gelas', 145, 8, 12, 8)],
};
const PERBANDINGAN = {
  foto_layak: true, bisa_dibandingkan: true, kendala: '',
  bagian: [
    { nama: 'Bahu', status: 'sama', keterangan: 'Garis bahunya belum berbeda.' },
    { nama: 'Perut', status: 'berubah', keterangan: 'Sisi pinggang sedikit lebih masuk dibanding foto pertama.' },
    { nama: 'Kaki', status: 'sama', keterangan: 'Belum ada beda yang jelas.' },
  ],
  ringkasan: 'Dibanding minggu lalu hampir sama, dan itu wajar. Dibanding foto pertama, pinggangnya mulai mengecil, sejalan dengan berat yang turun perlahan.',
  saran: 'Pertahankan jadwalnya, dan ambil foto berikutnya dengan jarak yang sama.',
};
const mata = {
  async makanan({ foto, keterangan }) {
    if (!simulasi) await tunggu(2200);
    if (foto) return CONTOH[foto.split('/').pop()];
    return { ada_makanan: true, judul: keterangan, item: TULISAN[keterangan], keyakinan: 'sedang', catatan: 'Porsinya ditebak dari tulisan.' };
  },
  async tubuh() { if (!simulasi) await tunggu(2600); return PERBANDINGAN; },
};

/** Sosok ilustrasi. w = setengah lebar pinggang, jadi perubahannya bisa terlihat di pembanding foto. */
function sosok(nama) {
  const w = Number(nama.split('-')[2]), samping = nama.startsWith('samping');
  const badan = samping
    ? `<ellipse cx="152" cy="62" rx="22" ry="27"/><path d="M140 86h22l4 16q20 26 12 62q${w - 30} 24 0 52q6 26 2 52l-8 112h-26l-6-112q-10-24-4-50q-12-30-6-66q0-34 10-50z"/>`
    : `<ellipse cx="150" cy="62" rx="22" ry="27"/><path d="M139 86h22v14q34 4 48 16q12 14 14 52l8 66h-15l-14-58l-5-28q-2 34 ${w - 47} 62q${50 - w} 24 ${49 - w} 52l-8 122h-27l-13-112l-13 112h-27l-8-122q0-28 ${49 - w}-52q${w - 45}-28 ${w - 47}-62l-5 28l-14 58h-15l8-66q2-38 14-52q14-12 48-16z"/>`;
  return `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 400"><defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8fc3ff"/><stop offset="1" stop-color="#1a3f8f"/></linearGradient></defs><rect width="300" height="400" fill="#0a1222"/><path d="M0 392h300" stroke="#1b2945" stroke-width="2"/><g fill="url(#g)">${badan}</g></svg>`)}`;
}
const pinggang = (hari) => Math.max(30, Math.round(44 - hari * 0.11));

globalThis.BANGKIT_DEMO = {
  foto: (f) => (f.endsWith('.jpg') ? `foto/${f}` : sosok(f)),
  fotoTubuh: (sisi) => `${sisi}-w-${pinggang(LAMA + geser)}`,
  pilihanMakan: () => `<p class="redup" style="margin-bottom:14px">Di aplikasi aslinya kamu memotret makananmu sendiri. Kalori di demo ini hasil Claude yang sudah direkam untuk foto-foto ini.</p>
    <ul class="daftar">${Object.entries(CONTOH).map(([k, c]) => `<li><button class="baris" data-a="foto-contoh" data-k="${k}"><img src="foto/${k}" alt=""><span>${c.judul}</span></button></li>`).join('')}</ul>
    <p class="kecil redup" style="margin-top:14px">Foto dari Wikimedia Commons, diperkecil: nasi kuning oleh Alpha (<a href="https://creativecommons.org/licenses/by-sa/2.0/" target="_blank" rel="noopener">CC BY-SA 2.0</a>), nasi Padang oleh Pinerineks (<a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noopener">CC BY-SA 4.0</a>), nasi goreng oleh Gunawan Kartapranata (<a href="https://creativecommons.org/licenses/by-sa/3.0/" target="_blank" rel="noopener">CC BY-SA 3.0</a>).</p>`,
};

// ---------- riwayat pemain rekaan ----------

const LAMA = 44;
const l = new Layanan({ gudang: new Gudang(), mata, jam });
async function buatRiwayat() {
  const kini = new Date();
  const h = (n) => (kini.getDay() + n) % 7;
  let bolos = false;
  const jadwal = [h(0), h(2), h(3), h(5)];        // hari ini selalu hari latihan, supaya ada yang bisa dicoba
  for (let i = LAMA; i >= 0; i--) {
    const pada = (j, m = 0) => { const d = new Date(kini); d.setDate(kini.getDate() - i); d.setHours(j, m, 0, 0); return d; };
    const hari = LAMA - i;
    simulasi = pada(6, 40);
    const kg = Math.round((78 - hari * 0.075 + Math.sin(hari * 1.7) * 0.25) * 10) / 10;
    if (!hari) l.simpanProfil({ nama: 'Raka', kelamin: 'pria', umur: 21, tinggi: 170, berat: 78, tujuan: 'turun', target: 68, hari: jadwal, tes: { push: 11, situp: 13, squat: 18, lari: 3 } });
    l.catatTidur({ tidur: `${hari % 5 === 2 ? '23' : '22'}:${10 + (hari * 7) % 45}`, bangun: hari % 9 === 4 ? '04:40' : '05:50' });
    if (l.hari >= l.cekBerikut() && i) { const w = pinggang(hari); l.cekBaru({ kg, pinggang: Math.round((88 - hari * 0.09) * 10) / 10, depan: `depan-w-${w}`, samping: `samping-w-${w}` }); } else if (hari % 2) l.timbang({ kg });
    const menu = [[7, 'Bubur ayam'], [12, hari % 3 ? { foto: 'rendang.jpg' } : 'Ayam bakar dan lalapan'], [16, 'Pisang dan susu'], [19, hari % 2 ? 'Telur, tempe, dan nasi' : 'Ayam bakar dan lalapan']];
    for (const [j, apa] of i ? menu : menu.slice(0, 1)) {
      simulasi = pada(j, (hari * 13) % 50);
      l.makanBaru(typeof apa === 'string' ? { keterangan: apa } : apa);
      await l.tunggu();
    }
    if (!i) break;
    simulasi = pada(17);
    if (hari % 14 === 3) l.basket({ menit: 60 });
    const q = l.keadaan().quest;
    if (q.jenis === 'latihan' && hari === 23) { l.izin({ tanggal: l.hari, alasan: 'sakit' }); continue; }
    if (q.jenis === 'latihan' && hari >= 37 && !bolos) { bolos = true; continue; }     // satu kali bolos
    for (const g of q.gerak) if (g.id !== 'penalti' && g.id !== 'basket') g.set.forEach((s, ke) => l.tandai({ gerak: g.id, ke, hasil: s.target }));
    if (q.jenis === 'latihan') l.akhiri({ rasa: hari % 4 ? 'pas' : 'ringan' });
  }
  simulasi = null;
}

// ---------- pengganti server ----------

const asli = globalThis.fetch.bind(globalThis);
const jawab = (kode, isi) => ({ ok: kode === 200, status: kode, json: async () => structuredClone(isi) });
globalThis.fetch = async (alamat, opsi = {}) => {
  if (typeof alamat !== 'string' || !alamat.startsWith('api/')) return asli(alamat, opsi);
  const nama = alamat.slice(4);
  try {
    if (nama !== 'keadaan') AKSI[nama](l, JSON.parse(opsi.body));
    return jawab(200, l.keadaan());
  } catch (e) {
    if (e instanceof Salah) return jawab(400, { galat: e.message, rincian: e.rincian });
    throw e;
  }
};
for (const k of ['bangkit-level', 'bangkit-wujud', 'bangkit-wujud-dilihat']) try { localStorage.removeItem(k); } catch { /* bingkai tanpa penyimpanan */ }

await buatRiwayat();
await import('./app.js');
document.getElementById('lompat').addEventListener('click', () => {
  geser++;
  document.dispatchEvent(new Event('visibilitychange'));       // aplikasinya memuat ulang keadaan
});
