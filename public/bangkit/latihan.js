// Panduan latihan layar penuh: satu set tiap layar, istirahat berjalan sendiri, layar HP tetap menyala.
// Yang dicatat sama persis dengan mengetuk kotak di halaman Quest, jadi boleh berhenti dan dilanjutkan kapan saja.
import { hidupkan } from './peraga.js';
import { bunyi, bunyiNyala, aturBunyi } from './bunyi.js';

const ISTIRAHAT = 60, ISTIRAHAT_UJIAN = 120, HANGAT = 300;
const LAMBANG = { nyala: '<path d="M4 9v6h4l5 4V5L8 9H4z"/><path d="M16.5 9a4 4 0 0 1 0 6M19 6.5a8 8 0 0 1 0 11"/>', mati: '<path d="M4 9v6h4l5 4V5L8 9H4z"/><path d="M17 9.5l5 5M22 9.5l-5 5"/>' };
const RASA = { ringan: 'Ringan', pas: 'Pas', berat: 'Berat', nyeri: 'Ada yang nyeri' };
const jam = (s) => (s >= 60 ? `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}` : String(s));

export function buatLatihan({ d, keadaan, lakukan, isiHasil, isiBasket, n, esc, jumlah, beres, berwaktu, kabari, selesai }) {
  const isi = d.querySelector('div');
  let L = null, detik = 0, kunci = null;
  const q = () => keadaan().quest;
  const satuan = (g) => (g.satuan === 'kali' ? 'kali' : g.satuan);
  const sisa = () => q().gerak.flatMap((g) => g.set.map((s, i) => ({ g, i, s }))).filter(({ g, s }) => s.hasil === null && !L.lewati.has(g.id));
  const kini = () => { const g = q().gerak.find((x) => x.id === L.g); return g && { g, i: L.i, s: g.set[L.i] }; };

  // ---------- layar tetap menyala ----------

  async function jaga(perlu) {
    try {
      if (!perlu) { await kunci?.release(); kunci = null; return; }
      if (!kunci || kunci.released) kunci = await navigator.wakeLock?.request('screen');
      if (!d.open) await jaga(false);
    } catch { /* tanpa izin, layarnya mengikuti setelan HP */ }
  }

  // ---------- hitung mundur ----------

  function hitung(lama, selesaiHitung) {
    L.habis = Date.now() + lama * 1000; L.lama = lama; L.sebut = null;
    clearInterval(detik);
    const detak = () => {
      const s = Math.ceil((L.habis - Date.now()) / 1000);
      if (s <= 0) { clearInterval(detik); selesaiHitung(); return; }
      const a = isi.querySelector('[data-jam]');
      if (a) a.textContent = jam(s);
      isi.querySelector('.sisa-waktu i')?.style.setProperty('width', `${Math.min(100, ((L.habis - Date.now()) / 1000 / L.lama) * 100)}%`);
      if (s <= 3 && s !== L.sebut) { L.sebut = s; bunyi('detak'); }
    };
    detak();
    detik = setInterval(detak, 200);
  }

  // ---------- urutan ----------

  function pindah(fase) {
    clearInterval(detik);
    // hari pemulihan tidak ditanya rasanya
    if (fase === 'akhir' && q().jenis !== 'latihan' && q().gerak.some((g) => jumlah(g) > 0)) fase = 'hasil';
    L.fase = fase;
    if (fase === 'hasil') document.querySelector('#sistem:popover-open')?.hidePopover();
    gambar();
    const g = kini()?.g;
    // jalan dan lari dikerjakan dengan HP di saku, jadi layarnya boleh mati
    jaga(!(fase === 'set' && g && !berwaktu(g) && g.satuan !== 'kali') && fase !== 'hasil');
    if (fase === 'hangat') hitung(HANGAT, () => { bunyi('mulai'); navigator.vibrate?.(200); maju(); });
    if (fase === 'istirahat') hitung(L.jeda, () => { bunyi('mulai'); navigator.vibrate?.([120, 80, 120]); pindah('set'); });
    if (fase === 'siap') hitung(3, () => { bunyi('mulai'); pindah('hitung'); });
    if (fase === 'hitung') {
      const { g: x, s } = kini();
      hitung(x.ujian ? keadaan().ujian.menit * 60 : s.target * (x.satuan === 'menit' ? 60 : 1), () => {
        navigator.vibrate?.(300);
        if (x.ujian) { bunyi('mulai'); pindah('isi'); tanya(); } else catat(s.target);
      });
    }
  }
  function maju() {
    const b = sisa()[0];
    if (!b) return pindah('akhir');
    L.g = b.g.id; L.i = b.i;
    pindah('set');
  }
  /** Dipanggil setiap kali satu set tersimpan. */
  function sesudahSet() {
    const lama = kini()?.g, b = sisa()[0];
    if (!b) return pindah('akhir');
    L.g = b.g.id; L.i = b.i;
    const capek = lama && (lama.satuan === 'kali' || berwaktu(lama) || lama.ujian);
    if (!capek) return pindah('set');
    L.jeda = lama.ujian ? ISTIRAHAT_UJIAN : ISTIRAHAT;
    pindah('istirahat');
  }
  async function catat(hasil) {
    if (await lakukan('quest/set', { gerak: L.g, ke: L.i, hasil })) { if (d.open) sesudahSet(); } else pindah('set');
  }
  function tanya(hasil) {
    const { g, s } = kini();
    isiHasil(g, L.i, hasil ?? (g.ujian ? g.total : s.target));
  }

  // ---------- tampilan ----------

  const sosok = (g, redup) => `<div class="peraga ${redup ? 'redupkan' : ''}" data-peraga="${g.peraga ?? g.id}" data-pola="${g.pola ?? 'lari'}"></div>`;
  const setKe = (g, i) => (g.set.length > 1 ? `Set ${i + 1} dari ${g.set.length}` : g.ujian ? 'Sebanyak yang sanggup' : 'Sekali jalan');
  const besar = (x, ket) => `<p class="raksasa">${x}<small>${ket}</small></p>`;
  const waktu = '<div class="sisa-waktu"><i></i></div>';
  const tombol = (a, t, lain = '') => `<button class="tombol utama penuh" data-a="lat-${a}" ${lain}>${t}</button>`;
  const tautan = (a, t) => `<button class="tautan" data-a="lat-${a}">${t}</button>`;

  const bisaBasket = (g) => keadaan().basket.boleh && keadaan().basket.menit === null && g.nama === keadaan().basket.ganti;

  const LAYAR = {
    hangat: () => [sosok({ id: 'hangat' }), 'Pemanasan', 'Lompat bintang, putar bahu, jalan di tempat. Sampai badan terasa hangat.', besar('<span data-jam></span>', 'sampai set pertama'), waktu + tombol('maju', 'Sudah hangat, mulai'), ''],
    set: () => {
      const { g, i, s } = kini(), w = berwaktu(g) || (g.ujian && g.satuan !== 'km');
      const ket = g.ujian ? `${satuan(g)}, sanggupnya lawanmu` : g.satuan === 'km' ? (g.peraga === 'jalan' ? 'km, jalan cepat' : 'km, boleh diselingi jalan') : satuan(g);
      return [sosok(g), esc(g.nama), `${setKe(g, i)}${i === 0 && g.caranya ? `<span class="cara">${esc(g.caranya)}</span>` : ''}`, besar(n(s.target, 1), ket),
        w ? tombol('mulai-waktu', g.ujian ? `Mulai ${keadaan().ujian.menit} menit` : 'Mulai') : tombol(g.ujian ? 'isi' : 'selesai', g.ujian ? 'Catat jarak' : 'Selesai'),
        (w || g.ujian ? '' : tautan('isi', 'Hasilnya beda')) + (bisaBasket(g) ? tautan('basket', 'Ganti basket') : '') + tautan('lewat', 'Lewati gerakan')];
    },
    siap: () => { const { g, i } = kini(); return [sosok(g), esc(g.nama), setKe(g, i), besar('<span data-jam></span>', 'ambil posisi'), waktu + tombol('batal-waktu', 'Batal'), '']; },
    hitung: () => { const { g, i } = kini(); return [sosok(g), esc(g.nama), setKe(g, i), besar('<span data-jam></span>', g.ujian ? `lawanmu sanggup ${n(g.total, 1)} ${satuan(g)}` : g.satuan === 'detik' ? 'tahan sampai habis' : 'terus sampai habis'), waktu + tombol('henti-waktu', g.ujian ? 'Selesai' : 'Berhenti di sini'), '']; },
    isi: () => { const { g, i } = kini(); return [sosok(g, true), esc(g.nama), setKe(g, i), '', tombol('isi', 'Catat hasilnya'), g.ujian ? '' : tautan('ulang', 'Ulangi set ini')]; },
    istirahat: () => { const { g, i, s } = kini(); return [sosok(g, true), 'Istirahat', `Berikutnya ${esc(g.nama)}, ${setKe(g, i).toLowerCase()}, ${n(s.target, 1)} ${satuan(g)}`, besar('<span data-jam></span>', 'atur napas'), waktu + tombol('maju', 'Lanjut sekarang'), tautan('tambah', 'Tambah 15 detik')]; },
    akhir: () => {
      const k = q(), lewat = k.gerak.filter((g) => L.lewati.has(g.id) && !beres(g)), ada = k.gerak.some((g) => jumlah(g) > 0);
      if (!ada) return ['', 'Belum ada yang tercatat', 'Satu set saja sudah cukup supaya hari ini tidak dihitung bolos.', '', tombol('balik', 'Kembali latihan'), tautan('tutup', 'Tutup')];
      return ['', k.beres ? 'Semua set selesai' : 'Cukup untuk hari ini', lewat.length ? `Dilewati: ${lewat.map((g) => esc(g.nama)).join(', ')}.` : 'Jalan pelan dan regangkan badan lima menit.', k.exp ? besar(`+${k.exp}`, 'EXP') : '',
        `<h3>Bagaimana rasanya?</h3><div class="rasa">${Object.entries(RASA).map(([r, t]) => `<button class="tombol sunyi" data-a="lat-rasa" data-r="${r}">${t}</button>`).join('')}</div>`, lewat.length ? tautan('balik', 'Kembali ke yang dilewati') : ''];
    },
    hasil: () => {
      const K = keadaan(), k = K.quest, rekor = K.perkembangan.filter((x) => x.baru), kabar = k.jenis === 'latihan' && K.kabar?.tanggal === k.tanggal ? K.kabar.isi : [];
      return ['', k.beres ? 'Quest selesai' : 'Sesi tersimpan', K.rentetan > 1 ? `${K.rentetan} hari beruntun.` : 'Sampai ketemu di quest berikutnya.', k.exp ? besar(`+${k.exp}`, 'EXP') : '',
        `<ul class="daftar hasil">${[...rekor.map((x) => `<li>Rekor baru ${esc(x.nama)}: ${n(x.rekor, 1)} ${x.satuan}, sebelumnya ${n(x.lama, 1)}</li>`), ...kabar.map((x) => `<li>${esc(x)}</li>`)].join('')}</ul>${tombol('tutup', 'Tutup')}`, ''];
    },
  };

  function gambar() {
    const k = q(), nyala = bunyiNyala();
    const [atas, judul, ket, angka, bawah, kecil] = LAYAR[L.fase]();
    isi.dataset.fase = L.fase;
    isi.innerHTML = `<header><button class="tutup" data-a="lat-tutup" aria-label="Tutup panduan">×</button><p>${esc(k.jenis === 'latihan' ? k.sesi ?? 'Quest harian' : 'Quest pemulihan')}</p>
        <button class="tutup" data-a="lat-bunyi" aria-label="Bunyi" aria-pressed="${nyala}"><svg viewBox="0 0 24 24" aria-hidden="true">${LAMBANG[nyala ? 'nyala' : 'mati']}</svg></button></header>
      <div class="ruas-quest" aria-hidden="true">${k.gerak.map((g) => `<i class="${g.id === L.g && !['akhir', 'hasil', 'hangat'].includes(L.fase) ? 'kini' : ''}" style="--p:${Math.min(100, (jumlah(g) / g.total) * 100)}%"></i>`).join('')}</div>
      <div class="panggung">${atas}</div>
      <div class="kata"><h2 tabindex="-1">${judul}</h2><p class="ket">${ket}</p>${angka}</div>
      <div class="bawah">${bawah}<div class="kecil-kecil">${kecil}</div></div>`;
    hidupkan(isi);
    if (!document.querySelector('#lembar[open], #naik[open]')) isi.querySelector('h2').focus({ preventScroll: true });
  }

  const aksi = {
    'lat-buka': () => {
      const k = q();
      if (k.selesai) return;
      L = { lewati: new Set(), tanggal: k.tanggal, fase: 'set' };
      if (!d.open) d.showModal();
      if (k.jenis === 'latihan' && !k.gerak.some((g) => jumlah(g) > 0)) { const b = sisa()[0]; L.g = b.g.id; L.i = b.i; pindah('hangat'); } else maju();
    },
    'lat-tutup': () => d.close(),
    'lat-bunyi': () => { aturBunyi(!bunyiNyala()); bunyi('set'); const b = isi.querySelector('[data-a=lat-bunyi]'), m = bunyiNyala(); b.setAttribute('aria-pressed', m); b.firstElementChild.innerHTML = LAMBANG[m ? 'nyala' : 'mati']; },
    'lat-maju': () => { bunyi('mulai'); maju(); },
    'lat-selesai': () => catat(kini().s.target),
    'lat-isi': () => tanya(),
    'lat-basket': () => isiBasket(),
    'lat-lewat': () => { L.lewati.add(L.g); maju(); },
    'lat-balik': () => { L.lewati.clear(); maju(); },
    'lat-tambah': () => { L.habis += 15000; L.lama += 15; L.sebut = null; },
    'lat-mulai-waktu': () => pindah('siap'),
    'lat-batal-waktu': () => pindah('set'),
    'lat-ulang': () => pindah('set'),
    'lat-henti-waktu': () => {
      const { g } = kini(), lewat = L.lama - (L.habis - Date.now()) / 1000;
      pindah('isi');
      tanya(g.ujian ? undefined : g.satuan === 'detik' ? Math.floor(lewat / 5) * 5 : Math.floor(lewat / 60));
    },
    'lat-rasa': async (x) => { if (await lakukan('quest/akhiri', { rasa: x.r })) pindah('hasil'); },
  };

  d.addEventListener('close', () => { clearInterval(detik); L = null; isi.innerHTML = ''; jaga(false); document.body.append(document.querySelector('#kabar')); selesai(); });
  document.addEventListener('visibilitychange', () => { if (!document.hidden && L && kunci) { kunci = null; jaga(true); } });
  return {
    aksi, sesudahSet,
    get terbuka() { return d.open; },
    /** Quest yang berganti tengah malam atau diakhiri dari jendela lain tidak bisa dilanjutkan. */
    periksa() {
      if (!L || !d.open) return;
      const ganti = q().tanggal !== L.tanggal;
      if (!ganti && !(q().selesai && !['akhir', 'hasil'].includes(L.fase))) return;
      d.close();
      if (ganti) kabari('Hari sudah berganti, jadi questnya baru.');
    },
  };
}
