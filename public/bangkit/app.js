import { Aura } from './aura.js';
import { hidupkan } from './peraga.js';
import { bunyi, bunyiNyala, aturBunyi } from './bunyi.js';
import { buatLatihan } from './latihan.js';

const $ = (s, a = document) => a.querySelector(s);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const n = (x, d = 0) => Number(x).toLocaleString('id-ID', { maximumFractionDigits: d });
const tgl = (t, o = { day: 'numeric', month: 'short' }) => new Date(t + 'T12:00:00').toLocaleDateString('id-ID', o);
const selisih = (a, b) => Math.round((new Date(b + 'T12:00:00') - new Date(a + 'T12:00:00')) / 864e5);
// Demo di web memakai foto contoh dan tidak punya server, jadi alamatnya bisa diganti dari luar.
const DEMO = globalThis.BANGKIT_DEMO ?? null;
// Versi HP menyimpan datanya sendiri dan bertanya lewat aplikasi Claude.
const HP = globalThis.BANGKIT_HP ?? null;
const SIMPAN = HP ? 'bangkit-hp' : 'bangkit';
const alamatFoto = (f) => DEMO?.foto(f) ?? `foto/${f}`;
const jamMenit = (m) => `${Math.floor(m / 60)} jam${m % 60 ? ` ${m % 60} menit` : ''}`;
const LAWAN = { D: 'Golem batu', C: 'Ksatria besi', B: 'Naga rawa', A: 'Raja kabut', S: 'Bayanganmu sendiri' };
const HARI = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];
const WAKTU = { sarapan: 'Sarapan', siang: 'Makan siang', malam: 'Makan malam', camilan: 'Camilan' };
const TAB = {
  status: ['Status', '<path d="M4 5h12l4 4v10H4z"/><path d="M8 11h8M8 15h5"/>'],
  quest: ['Quest', '<path d="M19 4l-9.5 9.5M19 4h-4M19 4v4M6 12l6 6M8.5 15.5L4.5 19.5"/>'],
  makan: ['Makan', '<path d="M3.5 11.5h17a8.5 8 0 0 1-5.5 7.5H9a8.5 8 0 0 1-5.5-7.5z"/><path d="M9 8c0-2 1.5-2 1.5-4M14 8c0-2 1.5-2 1.5-4"/>'],
  tubuh: ['Tubuh', '<circle cx="12" cy="5.5" r="2.5"/><path d="M5.5 11l4-1h5l4 1M9.5 10l.5 5-1.5 5.5M14.5 10l-.5 5 1.5 5.5"/>'],
};
const ATRIBUT = {
  kekuatan: ['Kekuatan', 'hasil terbaik push-up, squat, dan punggung selama 6 minggu terakhir'],
  inti: ['Inti', 'hasil terbaik latihan perut selama 6 minggu terakhir'],
  stamina: ['Stamina', 'lari terjauh selama 6 minggu terakhir, dibanding 10 km'],
  disiplin: ['Disiplin', 'seberapa tuntas sesi latihanmu selama 30 hari'],
  gizi: ['Gizi', 'hari yang kalorinya pas dan proteinnya cukup selama 30 hari'],
};

let K = null;                    // keadaan terakhir dari server
let tab = ['status', 'quest', 'makan', 'tubuh'].includes(location.hash.slice(1)) ? location.hash.slice(1) : 'status';
let sisi = 'depan', bandingDari = null, cekDibuka = null;
let foto = {};                   // foto yang sudah dipilih untuk pemeriksaan
let penerima = null;             // siapa yang menunggu hasil pemilih berkas

// ---------- server ----------

async function minta(aksi, isi) {
  let r;
  try {
    r = await fetch('api/' + aksi, isi === undefined ? {} : { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(isi) });
  } catch { throw new Error('Laptop tidak terjangkau. Pastikan Bangkit menyala di laptop dan Wi-Fi-nya sama.'); }
  const j = await r.json();
  if (!r.ok) throw Object.assign(new Error(j.galat), { rincian: j.rincian });
  return j;
}
async function kirim(aksi, isi) {
  terima(await minta(aksi, isi));
}
/** Untuk tombol biasa: kalau gagal, tampilkan pesannya. Mengembalikan true kalau berhasil. */
async function lakukan(aksi, isi) {
  try { await kirim(aksi, isi); return true; } catch (e) { kabari(e.message); return false; }
}

let penyegar;
function terima(baru) {
  const berubah = JSON.stringify(baru) !== JSON.stringify(K);
  const lama = K;
  K = baru;
  if (berubah) gambar();
  if (K.profil) { pakaiWujud(); latihan.periksa(); peristiwa(lama, cekNaik()); }
  clearTimeout(penyegar);
  if (K.makan?.some((m) => m.status === 'membaca') || K.cek?.some((c) => c.status === 'membaca')) penyegar = setTimeout(segarkan, 1500);
}
async function segarkan() {
  try { terima(await minta('keadaan')); } catch (e) {
    if (!K) $('#isi').innerHTML = `<section class="jendela"><h1>Belum tersambung</h1><p>${esc(e.message)}</p><p style="margin-top:16px"><button class="tombol utama" data-a="segarkan">Coba lagi</button></p></section>`;
    else { clearTimeout(penyegar); penyegar = setTimeout(segarkan, 5000); }
  }
}

let jamKabar;
function kabari(teks) {
  // dialog modal menutupi segalanya, jadi pesannya dipindah ke dalam dialog yang sedang terbuka
  const k = $('#kabar');
  ($('dialog[open]') ?? document.body).append(k);
  k.innerHTML = `<p>${esc(teks)}</p>`;
  clearTimeout(jamKabar);
  jamKabar = setTimeout(() => { k.innerHTML = ''; }, 5000);
}

/** Jendela kecil dari Sistem. Popover selalu berada di atas dialog yang sedang terbuka. */
let jamSistem;
function sistem(judul, isi) {
  const naik = $('#naik'), s = $('#sistem');
  if (naik.open) return naik.addEventListener('close', () => sistem(judul, isi), { once: true });
  if (s.matches(':popover-open')) s.hidePopover();
  s.innerHTML = `<div class="jendela"><h3>${esc(judul)}</h3>${isi.map((x) => `<p>${esc(x)}</p>`).join('')}</div>`;
  s.showPopover();
  clearTimeout(jamSistem);
  jamSistem = setTimeout(() => { if (s.matches(':popover-open')) s.hidePopover(); }, 4200);
}
const gerakBeres = (g) => (g.ujian ? jumlah(g) > 0 : jumlah(g) >= g.total);
/** Membandingkan keadaan sebelum dan sesudahnya, lalu mengabarkan yang baru saja selesai. Satu kejadian satu bunyi. */
function peristiwa(lama, naik) {
  if (!lama?.quest || lama.quest.tanggal !== K.quest.tanggal) return;
  const dulu = new Map(lama.quest.gerak.map((g) => [g.id, g])), terisi = (q) => q.gerak.reduce((a, g) => a + g.set.filter((s) => s.hasil > 0).length, 0);
  const rampung = K.quest.gerak.filter((g) => gerakBeres(g) && (dulu.has(g.id) ? !gerakBeres(dulu.get(g.id)) : g.id === 'basket'));
  const rekor = K.perkembangan.filter((x) => x.baru && !lama.perkembangan.find((y) => y.id === x.id)?.baru);
  const beres = K.quest.beres && !lama.quest.beres, exp = K.quest.exp - lama.quest.exp;
  const t = K.tambahan, usai = t.diambil?.selesai && !lama.tambahan.diambil?.selesai, muncul = t.tawaran && !lama.tambahan.tawaran && !lama.tambahan.diambil;
  if (usai) sistem('Quest tambahan selesai', [`+${K.hadiah.gerak} EXP`, `Kira-kira ${n(t.diambil.kkal)} kkal terbakar.`]);
  // angka kalorinya dibiarkan terlihat dulu sebelum tertutup pemberitahuan
  else if (muncul) setTimeout(() => { if (K.tambahan?.tawaran) { sistem('Quest tambahan', [`Hari ini bakal lewat kira-kira ${n(K.tambahan.tawaran.lebih)} kkal.`]); if (!$('#naik').open) bunyi('mulai'); } }, 1500);
  if (usai && !naik) return bunyi('gerak');
  if ((beres && !latihan.terbuka) || (!beres && (rampung.length || rekor.length))) {
    sistem(beres ? 'Quest selesai' : rampung.length ? `${rampung[0].nama} selesai` : 'Rekor baru', [
      ...(exp > 0 ? [`+${exp} EXP`] : []), ...(rampung.some((g) => g.id === 'penalti') ? ['EXP-mu tidak jadi dipotong.'] : []),
      ...rekor.map((x) => `Rekor lama${!beres && rampung[0]?.nama === x.nama ? 'mu' : ` ${x.nama}`} ${n(x.lama, 1)} ${x.satuan} terlewati.`)]);
  }
  if (naik) return;
  if (beres) bunyi('quest'); else if (rekor.length) bunyi('rekor'); else if (rampung.length) bunyi('gerak'); else if (terisi(K.quest) > terisi(lama.quest)) bunyi('set');
}

// ---------- wujud: biru sejak awal, ungu gelap sesudah tujuan tercapai ----------

const aura = new Aura($('#aura'));
let cobaWujud = null;            // sedang melihat-lihat wujud lain; hilang kalau halaman dimuat ulang
const wujudKini = () => cobaWujud ?? (K?.hukuman?.segel ? 'segel' : null) ?? (K?.wujud?.terbuka && localStorage.getItem(SIMPAN + '-wujud') !== 'biru' ? 'ungu' : 'biru');
function pakaiWujud() {
  const w = wujudKini();
  document.documentElement.dataset.wujud = w;
  $('meta[name=theme-color]').content = { ungu: '#07030d', segel: '#070304' }[w] ?? '#03050b';
  aura.warna(w);
}

/** Momen berubah wujud. Mengembalikan true kalau ditampilkan. */
function cekWujud() {
  if (!K.wujud.terbuka || localStorage.getItem(SIMPAN + '-wujud-dilihat')) return false;
  localStorage.setItem(SIMPAN + '-wujud-dilihat', '1');
  document.body.append($('#kabar'));
  const d = $('#naik');
  d.className = 'wujud';
  d.innerHTML = `<canvas aria-hidden="true"></canvas><div><h2 tabindex="-1" autofocus>Wujud keduamu bangkit</h2>
    <p>${K.wujud.terbuka.lewat === 'berat' ? `Berat targetmu tercapai: ${n(K.profil.berat, 1)} kg.` : `Kemampuanmu mencapai rank ${K.rank.huruf}.`} Bayanganmu sekarang ungu.</p>
    <button class="tombol utama penuh" data-a="tutup-naik">Lanjutkan</button></div>`;
  if (!d.open) d.showModal();
  const besar = new Aura($('canvas', d), 1.35);
  besar.warna('ungu', true);
  besar.main(true);
  d.addEventListener('close', () => besar.buang(), { once: true });
  navigator.vibrate?.([60, 80, 60, 80, 240]);
  bunyi('naik');
  return true;
}

/** Mengembalikan true kalau ada jendela naik atau turun yang ditampilkan. */
function cekNaik() {
  const kunci = SIMPAN + '-level', kini = `${K.level.level}|${K.rank.huruf}`;
  const lama = localStorage.getItem(kunci);
  localStorage.setItem(kunci, kini);
  if (cekWujud()) return true;
  if (!lama) return false;
  const [level, rank] = lama.split('|');
  const urut = K.daftarRank.map((r) => r.huruf);
  const naikRank = urut.indexOf(K.rank.huruf) > urut.indexOf(rank);
  const turun = K.level.level < Number(level) && !naikRank;
  if (K.level.level <= Number(level) && !naikRank && !turun) return false;
  document.body.append($('#kabar'));
  $('#naik').className = '';
  $('#naik').innerHTML = `<div class="jendela muncul"><h2 tabindex="-1" autofocus>${naikRank ? 'Rank naik' : turun ? 'Level turun' : 'Level naik'}</h2>
    <div class="level">${naikRank ? K.rank.huruf : K.level.level}</div>
    <p>${naikRank ? `Kemampuanmu sekarang ${n(K.rank.kuasa * 100)}% dari target rank S.` : turun ? 'EXP-mu berkurang. Kalau karena bolos, rinciannya ada di halaman Status.' : `Butuh ${n(K.level.butuh)} EXP lagi untuk level berikutnya.`}</p>
    <button class="tombol utama penuh" data-a="tutup-naik">Lanjutkan</button></div>`;
  if (!$('#naik').open) $('#naik').showModal();
  navigator.vibrate?.([40, 60, 120]);
  bunyi(turun ? 'turun' : 'naik');
  return true;
}

// ---------- halaman ----------

let tabTergambar = null;
function gambar() {
  const isi = $('#isi');
  if (!K.profil) {
    $('#tab').hidden = true;
    if (!$('#profil', isi)) isi.innerHTML = halamanAwal();
    return;
  }
  const terbuka = new Set([...isi.querySelectorAll('details[open]')].map((d) => d.id));
  const fokus = isi.contains(document.activeElement) ? document.activeElement.dataset.f : null;
  const x = $('.banding', isi)?.style.getPropertyValue('--x');
  isi.innerHTML = { status: halStatus, quest: halQuest, makan: halMakan, tubuh: halTubuh }[tab]();
  if (tabTergambar === tab) {
    for (const d of isi.querySelectorAll('details')) d.open = terbuka.has(d.id);
    if (fokus) isi.querySelector(`[data-f="${CSS.escape(fokus)}"]`)?.focus({ preventScroll: true });
    if (x && $('.banding', isi)) { $('.banding', isi).style.setProperty('--x', x); $('.banding input', isi).value = parseFloat(x); }
  } else {
    $('.jendela', isi)?.classList.add('muncul');
    scrollTo(0, 0);
  }
  tabTergambar = tab;
  hidupkan(isi);
  $('#aura').hidden = tab !== 'status';
  aura.main(tab === 'status');
  $('#tab').hidden = false;
  $('#tab').innerHTML = `<div>${Object.entries(TAB)
    .map(([id, [t, g]]) => `<button data-a="tab" data-ke="${id}" ${id === tab ? 'aria-current="page"' : ''}><svg viewBox="0 0 24 24" aria-hidden="true">${g}</svg>${t}</button>`).join('')}</div>`;
}

const batang = (persen) => `<div class="batang"><i style="width:${Math.min(100, Math.max(0, persen))}%"></i></div>`;
const hitungBeres = () => K.quest.gerak.filter(gerakBeres).length;
const jumlah = (g) => Math.round(g.set.reduce((a, s) => a + (s.hasil ?? 0), 0) * 10) / 10;

function halStatus() {
  const { level: l, rank: r, profil: p } = K;
  const sisaCek = selisih(K.hari, K.cekBerikut);
  const q = K.quest;
  return `
  <section class="wajah">
    <div class="kepala"><h1>${esc(p.nama)}</h1><p class="lencana">Rank <b>${r.huruf}</b></p></div>
    <p class="level"><span>Level</span>${l.level}</p>
    <div class="exp">${batang((l.exp / l.butuh) * 100)}<p><span>${n(l.exp)} dari ${n(l.butuh)} EXP</span><span>${K.rentetan ? `${K.rentetan} hari beruntun` : K.level.level > 1 ? 'Belum ada hari beruntun' : 'Mulai hari pertamamu'}</span></p></div>
  </section>

  ${bagianHukuman()}
  ${ingatCadangan()}

  <section class="jendela"><h2>Atribut</h2>${radar()}
    <details id="d-atribut"><summary>Dari mana angka ini?</summary><ul class="kecil redup">
      ${Object.values(ATRIBUT).map(([nama, ket]) => `<li>${nama}: ${ket}.</li>`).join('')}
      <li>Nilai tertinggi tiap atribut 100. Variasi gerakan dihitung setara gerakan dasarnya. Kalau lama berhenti, nilainya turun lagi.</li></ul></details>
  </section>

  <section><h2>Hari ini</h2><ul class="daftar">
    <li><button class="baris" data-a="tidur" data-f="tidur"><span>Tidur semalam<small>${!K.tidur.hariIni ? 'Belum dicatat' : K.tidur.hariIni.menit < 360 ? 'Kurang, porsi latihan diringankan' : `${K.tidur.hariIni.tidur} sampai ${K.tidur.hariIni.bangun}`}</small></span><b>${K.tidur.hariIni ? jamMenit(K.tidur.hariIni.menit).replace(' menit', ' mnt') : 'Catat'}</b></button></li>
    <li><button class="baris" data-a="tab" data-ke="quest"><span>${q.ujian ? 'Ujian rank' : q.jenis === 'latihan' ? 'Quest latihan' : 'Quest pemulihan'}<small>${q.izin ? 'Izin' : q.beres ? 'Selesai' : q.selesai ? 'Diakhiri sebelum selesai' : q.gerak.map((g) => esc(g.nama)).join(', ')}</small></span><b>${hitungBeres()}/${q.gerak.length}</b></button></li>
    <li><button class="baris" data-a="tab" data-ke="makan"><span>Makan<small>dari ${n(K.gizi.kkal)} kkal</small></span><b>${n(K.asupan.kkal)}</b></button></li>
    <li><button class="baris" data-a="tab" data-ke="tubuh"><span>Pemeriksaan tubuh<small>${sisaCek <= 0 ? 'Waktunya menimbang dan berfoto' : `Berikutnya ${tgl(K.cekBerikut, { weekday: 'long', day: 'numeric', month: 'long' })}`}</small></span><b>${sisaCek <= 0 ? 'Sekarang' : `${sisaCek} hari`}</b></button></li>
  </ul></section>

  <section><h2>Perjalanan ke rank S</h2>
    <p class="redup">Rank S berarti sanggup 100 push-up, 100 squat, 100 superman, 100 sit-up, dan lari 10 km dalam sehari. Rekornya diambil dari gerakan dasar, bukan dari variasinya.</p>
    <div class="puncak">${Object.entries(K.pola).map(([k, { dasar, puncak }]) => `<div><p><span>${dasar}</span><span>${n(K.terbaik[k], 1)} <span class="redup">/ ${puncak}${k === 'lari' ? ' km' : ''}</span></span></p>${batang((K.terbaik[k] / puncak) * 100)}</div>`).join('')}</div>
    <table><tbody>${K.daftarRank.map((x) => `<tr class="${x.huruf === r.huruf ? 'kini' : ''}"><th scope="row">${x.huruf}</th><td>${x.dari ? `Mulai ${n(x.dari * 100)}% kemampuan` : 'Titik awal'}</td><td>${x.huruf === r.huruf ? `Kamu di ${n(r.kuasa * 100)}%` : ''}</td></tr>`).join('')}</tbody></table>
  </section>

  ${bagianWujud()}

  ${bagianData()}

  <section><h2>Pengaturan</h2><ul class="daftar">
    <li><button class="baris" data-a="ubah-profil"><span>Profil dan jadwal<small>Latihan tiap ${namaJadwal()}</small></span><b>Ubah</b></button></li>
    ${DEMO ? '' : `<li><button class="baris" data-a="pengingat"><span>Pengingat latihan<small>${ketPengingat()}</small></span><b>Atur</b></button></li>`}
    <li><button class="baris" data-a="bunyi" data-f="bunyi" aria-pressed="${bunyiNyala()}"><span>Bunyi Sistem<small>Saat set, quest, rekor, dan level</small></span><b>${bunyiNyala() ? 'Nyala' : 'Mati'}</b></button></li></ul></section>`;
}
const urutHari = (h) => [...h].sort((a, b) => ((a + 6) % 7) - ((b + 6) % 7));
const namaJadwal = () => urutHari(K.profil.hari).map((h) => HARI[h]).join(', ');

// ---------- pengingat lewat kalender HP ----------

const pengingat = () => { try { return JSON.parse(localStorage.getItem(SIMPAN + '-pengingat')); } catch { return null; } };
function ketPengingat() {
  const p = pengingat();
  if (!p) return 'Belum dipasang';
  return p.hari === urutHari(K.profil.hari).join() ? `Pukul ${p.jam.replace(':', '.')} di kalender HP` : '<span class="awas">Jadwalmu berubah, pasang ulang</span>';
}
/** Jadwal mingguan untuk kalender, mulai dari hari latihan terdekat yang jamnya belum lewat. */
function acara(jam) {
  const [j, m] = jam.split(':').map(Number), d = new Date();
  d.setHours(j, m, 0, 0);
  while (d <= new Date() || !K.profil.hari.includes(d.getDay())) d.setDate(d.getDate() + 1);
  const cap = (x) => `${x.getFullYear()}${String(x.getMonth() + 1).padStart(2, '0')}${String(x.getDate()).padStart(2, '0')}T${String(x.getHours()).padStart(2, '0')}${String(x.getMinutes()).padStart(2, '0')}00`;
  return { mulai: cap(d), sampai: cap(new Date(d.getTime() + 45 * 6e4)), ulang: `FREQ=WEEKLY;BYDAY=${urutHari(K.profil.hari).map((h) => ['SU', 'MO', 'TU', 'WE', 'TH', 'FR', 'SA'][h]).join()}` };
}
const JUDUL = 'Latihan Bangkit', KET = 'Quest latihan hari ini menunggu.';
function tautanKalender(jam) {
  const a = acara(jam);
  return `https://calendar.google.com/calendar/render?${new URLSearchParams({ action: 'TEMPLATE', text: JUDUL, details: KET, dates: `${a.mulai}/${a.sampai}`, ctz: Intl.DateTimeFormat().resolvedOptions().timeZone, recur: `RRULE:${a.ulang}` })}`;
}
function berkasKalender(jam) {
  const a = acara(jam);
  return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Bangkit//ID', 'BEGIN:VEVENT', 'UID:latihan@bangkit', `DTSTAMP:${new Date().toISOString().replace(/[-:]|\.\d+/g, '')}`, `DTSTART:${a.mulai}`, `DTEND:${a.sampai}`,
    `RRULE:${a.ulang}`, `SUMMARY:${JUDUL}`, `DESCRIPTION:${KET}`, 'BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${JUDUL}`, 'TRIGGER:PT0M', 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR', ''].join('\r\n');
}
const jamPengingat = () => { const j = $('#jam-ingat')?.value; return /^\d\d:\d\d$/.test(j ?? '') ? j : '17:00'; };
const ingatTerpasang = () => localStorage.setItem(SIMPAN + '-pengingat', JSON.stringify({ jam: jamPengingat(), hari: urutHari(K.profil.hari).join() }));
function lembarPengingat() {
  const p = pengingat(), jam = p?.jam ?? '17:00';
  bukaLembar('Pengingat latihan', `<p>Kalender HP-mu mengingatkan tiap ${namaJadwal()}, walaupun Bangkit sedang tertutup.</p>
    <label class="medan" style="margin:18px 0"><span>Jam latihan</span><input type="time" id="jam-ingat" value="${jam}" required></label>
    <a class="tombol utama penuh" id="ke-kalender" data-a="ingat-terpasang" href="${esc(tautanKalender(jam))}" target="_blank" rel="noopener">Buka Google Kalender</a>
    <p class="kecil redup" style="margin-top:12px">Di sana, pastikan tertulis berulang tiap minggu, lalu tekan Simpan. Waktu munculnya notifikasi mengikuti setelan kalendermu.</p>
    ${p ? '<p class="kecil redup" style="margin-top:8px">Pengingat yang lama tidak ikut terganti, jadi hapus dulu di kalendermu.</p>' : ''}
    <p style="margin-top:8px"><button class="tautan" data-a="berkas-kalender">Pakai kalender lain</button></p>`);
}
document.addEventListener('input', (e) => { if (e.target.id === 'jam-ingat') $('#ke-kalender').href = tautanKalender(jamPengingat()); });

/** Di HP progresnya hanya ada di satu tempat, jadi diingatkan kalau lama tidak dicadangkan. */
function ingatCadangan() {
  const umur = K.cadangan ? selisih(K.cadangan, K.hari) : null;
  if (!HP || K.riwayat.length < 3 || (umur !== null && umur <= 14)) return '';
  return `<section class="ingat"><p>${umur === null ? 'Progresmu belum pernah dicadangkan.' : `Cadangan terakhirmu sudah ${umur} hari.`} Kalau HP hilang, semuanya ikut hilang.</p><button class="tombol sunyi" data-a="cadangkan">Simpan cadangan</button></section>`;
}

function radar() {
  const isi = Object.entries(ATRIBUT), X = 160, Y = 122, R = 84;
  const titik = (i, j) => { const a = -Math.PI / 2 + (i * 2 * Math.PI) / isi.length; return [X + Math.cos(a) * j, Y + Math.sin(a) * j]; };
  const segi = (j) => isi.map((_, i) => titik(i, typeof j === 'function' ? j(i) : j).map((v) => v.toFixed(1)).join()).join(' ');
  const nilai = (i) => Math.max(3, (K.atribut[isi[i][0]] / 100) * R);
  return `<svg class="radar" viewBox="0 0 320 224" role="img" aria-label="${isi.map(([k, [nama]]) => `${nama} ${K.atribut[k]}`).join(', ')}, masing-masing dari 100">
    ${[0.33, 0.66, 1].map((s) => `<polygon class="jaring" points="${segi(R * s)}"/>`).join('')}
    ${isi.map((_, i) => { const [x, y] = titik(i, R); return `<path class="jaring" d="M${X} ${Y}L${x} ${y}"/>`; }).join('')}
    <polygon class="bentuk" points="${segi(nilai)}"/>
    ${isi.map(([k, [nama]], i) => {
    const [x, y] = titik(i, R + 16), arah = Math.abs(x - X) < 5 ? 'middle' : x > X ? 'start' : 'end';
    const atas = i === 0 ? y - 14 : y - 2;
    return i === 0 ? `<text x="${x}" y="${y}" text-anchor="middle">${nama} <tspan class="nilai">${K.atribut[k]}</tspan></text>`
      : `<text class="nilai" x="${x}" y="${atas}" text-anchor="${arah}">${K.atribut[k]}</text><text x="${x}" y="${atas + 16}" text-anchor="${arah}">${nama}</text>`;
  }).join('')}</svg>`;
}

function bagianData() {
  if (!HP) return '';
  const umur = K.cadangan ? selisih(K.cadangan, K.hari) : null;
  return `<section><h2>Data di HP ini</h2>
    <p class="${umur === null || umur > 14 ? 'awas' : 'redup'}">${umur === null ? 'Belum pernah dicadangkan. Kalau HP hilang atau data Chrome dihapus, progresmu ikut hilang.' : umur > 14 ? `Cadangan terakhir ${umur} hari yang lalu. Simpan yang baru.` : `Cadangan terakhir ${umur ? `${umur} hari yang lalu` : 'hari ini'}.`}</p>
    <div class="deret" style="margin-top:14px">${HP.bisaDipasang ? '<button class="tombol utama" style="flex-basis:100%" data-a="pasang">Pasang di layar utama</button>' : ''}<button class="tombol sunyi" data-a="cadangkan">Simpan cadangan</button><button class="tombol sunyi" data-a="pulihkan">Pulihkan dari cadangan</button></div></section>`;
}

function bagianWujud() {
  const w = K.wujud, ungu = wujudKini() === 'ungu';
  const nama = { rank: 'Mencapai rank B', berat: `Mencapai berat ${n(K.profil.target, 1)} kg` };
  return `<section><h2>Wujud</h2>${w.terbuka
    ? `<p>Wujud bayangan terbuka sejak ${tgl(w.terbuka.pada, { day: 'numeric', month: 'long', year: 'numeric' })}.</p>`
    : `<p>Auramu masih biru. Ia berubah menjadi ungu gelap begitu ${w.jalan.length > 1 ? 'salah satu tujuan ini' : 'tujuan ini'} tercapai.</p>
      <div class="puncak">${w.jalan.map((j) => `<div><p><span>${nama[j.id]}</span><span>${n(Math.floor(j.maju * 100))}%</span></p>${batang(j.maju * 100)}</div>`).join('')}</div>`}
    <button class="tombol sunyi penuh" data-a="wujud" data-f="wujud" style="margin-top:14px">${w.terbuka ? (ungu ? 'Pakai wujud biru' : 'Pakai wujud ungu') : (ungu ? 'Kembali ke biru' : 'Intip wujud ungu')}</button></section>`;
}

const berwaktu = (g) => g.satuan === 'detik' || g.id === 'tinju';

function bagianHukuman() {
  const h = K.hukuman, kemarin = K.quest.gerak.find((g) => g.id === 'penalti');
  if (!h.segel && !h.ancaman && !h.daftar.length) return '';
  const total = h.daftar.reduce((a, x) => a + x.exp, 0);
  return `<section class="hukuman"><h2>${h.segel ? 'Auramu disegel' : h.ancaman ? 'Kamu bolos kemarin' : 'Hukuman minggu ini'}</h2>
    ${h.segel ? `<p>${h.beruntun} latihan berturut-turut kamu lewatkan. Segelnya lepas begitu kamu berlatih lagi${h.ancaman ? ' atau menyelesaikan jalan penalti' : ''}.</p>` : ''}
    ${h.ancaman ? `<p>${kemarin ? `Selesaikan jalan penalti ${kemarin.total} menit hari ini, atau ${h.ancaman.exp} EXP hilang besok.` : ''}</p>` : ''}
    ${h.daftar.length ? `<p>Sudah hilang ${total} EXP: ${h.daftar.map((x) => `${tgl(x.tanggal, { weekday: 'long' })} ${x.exp}`).join(', ')}.</p>` : ''}
    <div class="deret" style="margin-top:12px">${h.ancaman ? '<button class="tombol utama" data-a="tab" data-ke="quest">Bayar penalti</button>' : ''}${h.ancaman || h.daftar.length ? '<button class="tombol sunyi" data-a="izin-lalu">Aku punya alasan</button>' : ''}</div></section>`;
}

function bagianUjian() {
  const u = K.ujian, berikut = K.rank.berikut?.huruf ?? 'S';
  if (K.quest.ujian) return '';
  return `<section><h2>Ujian rank</h2><p><b>${LAWAN[berikut]}</b> menjaga jalan ke rank ${berikut}. Sebulan sekali kamu bisa menantangnya dengan kemampuan maksimalmu, dan porsi latihanmu disesuaikan dengan hasilnya.</p>
    ${u.halangan ? `<p class="redup" style="margin-top:8px">${esc(u.halangan)}</p>` : `<p style="margin-top:14px"><button class="tombol utama penuh" data-a="ujian">Hadapi ${LAWAN[berikut]}</button></p>`}</section>`;
}

function bagianBasket() {
  const b = K.basket, pulih = K.quest.jenis !== 'latihan';
  if (b.menit !== null || !b.boleh) return '';
  return `<section><h2>Main basket hari ini?</h2><p>${b.ganti ? `Kalau cuacanya bagus dan kamu main, ${esc(b.ganti.toLowerCase())} hari ini tidak perlu dikerjakan.${pulih ? ' Ini hari pemulihan, jadi mainlah santai.' : K.quest.selesai ? '' : ' Latihan kekuatannya tetap menunggu.'}` : 'Basketmu dihitung sebagai tambahan.'} Catat lamanya sesudah selesai main.</p>
    <p style="margin-top:14px"><button class="tombol sunyi penuh" data-a="basket" data-f="basket">Catat basket</button></p></section>`;
}

function kepalaUjian(q) {
  const sisa = Math.ceil((1 - K.ujian.serangan) * 100);
  return `<div class="lawan"><h2>${LAWAN[q.ujian.lawan] ?? LAWAN.S}</h2>${batang(sisa)}<p><span>${q.selesai ? (K.ujian.menang ? 'Kalah olehmu' : 'Masih berdiri') : 'Nyawa lawan'}</span><span>${sisa}%</span></p></div>
    <p style="margin-bottom:20px">${q.selesai
    ? K.ujian.menang ? `Kamu menang dan mendapat ${K.ujian.hadiah} EXP tambahan.` : 'Lawanmu bertahan kali ini. Hasilmu tetap tercatat, dan porsimu sudah disesuaikan.'
    : `Pemanasan 10 menit. Tiap gerakan ${K.ujian.menit} menit: kumpulkan sebanyak yang sanggup, istirahat sesukamu. Berhenti begitu gerakannya tidak rapi lagi. Istirahat 2 menit sebelum gerakan berikutnya.`}</p>`;
}

function halQuest() {
  const q = K.quest, latihan = q.jenis === 'latihan';
  if (q.izin && !q.selesai) {
    return `<section><h1>Izin hari ini</h1><p style="margin-top:12px">${q.izin === 'sakit' ? 'Istirahat sampai pulih. Tidak ada hukuman, dan hari beruntunmu tetap aman.' : 'Tidak ada hukuman untuk hari ini. Sampai ketemu di latihan berikutnya.'}</p>
      <p style="margin-top:18px"><button class="tombol sunyi penuh" data-a="batal-izin">Ternyata bisa latihan</button></p></section>`;
  }
  const terkunci = q.selesai;
  const kabar = K.kabar && (q.selesai ? K.kabar.tanggal === q.tanggal : selisih(K.kabar.tanggal, K.hari) <= 3) ? K.kabar.isi : null;
  return `
  <section><div class="kepala"><h1>${latihan ? esc(q.sesi ?? 'Quest harian') : 'Quest pemulihan'}</h1><p class="lencana"><b>${hitungBeres()}</b> dari ${q.gerak.length}</p></div>
    <div class="ruas-quest" aria-hidden="true">${q.gerak.map((g) => `<i style="--p:${Math.min(100, (jumlah(g) / g.total) * 100)}%"></i>`).join('')}</div>
    ${q.ujian ? kepalaUjian(q) : `<p style="margin-bottom:20px">${latihan
    ? q.beres ? 'Semua target tercapai.' : 'Tekan Mulai latihan untuk dipandu, atau ketuk sendiri kotaknya tiap satu set selesai.' + (q.gerak.some(berwaktu) ? ' Untuk yang memakai waktu, ketuk saat mulai.' : '')
    : q.beres ? 'Pemulihan hari ini beres.' : 'Hari ini otot diperbaiki. Bergerak ringan saja, jangan menambah latihan.'}${q.ringan ? ` Tidurmu kurang, jadi porsinya hari ini ${n(q.ringan * 100)}% dari biasanya.` : ''}</p>`}
    ${terkunci || q.beres ? '' : `<p style="margin-bottom:22px"><button class="tombol utama penuh" data-a="lat-buka">${q.gerak.some((g) => jumlah(g) > 0) ? 'Lanjutkan' : 'Mulai'} ${q.ujian ? 'ujian' : latihan ? 'latihan' : 'pemulihan'}</button></p>`}
    <div class="jendela">${q.gerak.map((g) => {
    const beres = gerakBeres(g);
    return `<div class="gerak ${beres ? 'beres' : ''} ${g.id === 'penalti' ? 'penalti' : ''}">
      <div class="kepala"><h3>${esc(g.nama)}</h3><b>${n(jumlah(g), 1)}/${n(g.total, 1)} ${g.satuan === 'kali' ? '' : g.satuan === 'detik' ? 'dtk' : g.satuan}</b></div>
      ${g.id === 'penalti' ? '<p class="kecil redup">Kamu bolos latihan kemarin. Selesaikan ini supaya EXP-mu tidak dipotong dan hari beruntunmu tidak putus.</p>' : ''}
      <div class="sets">${g.set.map((s, i) => `<button class="set ${s.hasil === null ? '' : s.hasil >= s.target ? 'isi' : 'kurang'}" data-a="set" data-g="${g.id}" data-i="${i}" data-f="${g.id}-${i}" ${terkunci && g.id !== 'basket' ? 'disabled' : ''} aria-pressed="${s.hasil !== null}" aria-label="${esc(g.nama)} set ${i + 1}, target ${n(s.target, 1)} ${g.satuan}${s.hasil !== null ? `, tercatat ${n(s.hasil, 1)}` : ''}">${g.ujian && s.hasil === null ? `<small>${g.satuan === 'km' ? 'Catat jarak' : `Mulai ${K.ujian.menit} menit`}</small>` : n(s.hasil ?? s.target, 1)}</button>`).join('')}</div>
      ${g.caranya ? `<details id="d-${g.id}"><summary>Cara melakukannya</summary><div class="peraga" data-peraga="${g.peraga}" data-pola="${g.pola}"></div><p class="kecil redup">${esc(g.caranya)}</p></details>` : ''}
    </div>`;
  }).join('')}
    ${kabar ? `<div class="pesan"><h3>${q.selesai ? 'Porsi berikutnya' : 'Perubahan porsi'}</h3><ul class="kecil">${kabar.map((k) => `<li>${esc(k)}</li>`).join('')}</ul></div>` : ''}
    ${latihan && !terkunci ? `<p style="margin-top:18px"><button class="tombol ${q.beres ? 'utama' : 'sunyi'} penuh" data-a="akhiri">${q.ujian ? 'Akhiri ujian' : 'Akhiri latihan hari ini'}</button></p>` : ''}
    </div></section>
  ${latihan && !terkunci && !q.gerak.some((g) => g.id !== 'penalti' && jumlah(g) > 0) ? `<p style="margin-top:10px"><button class="tautan" data-a="${q.ujian ? 'batal-ujian' : 'izin'}">${q.ujian ? 'Mundur, latihan biasa saja' : 'Tidak bisa latihan hari ini?'}</button></p>` : ''}

  ${latihan && !terkunci && !q.ujian ? '<p class="kecil redup" style="margin-top:18px">Kalau hasilnya kurang dari target, ketuk kotaknya sekali lagi untuk mengubah jumlahnya. Berhenti kalau dada nyeri, pusing, atau sendi sakit.</p>' : ''}

  ${bagianTambahan(false)}

  ${bagianBasket()}

  ${bagianUjian()}

  ${kalender()}

  ${bagianPerkembangan()}

  <section><h2>Latihan 7 hari terakhir</h2>${K.minggu.jadwal ? `
    <p>${{ naik: 'Porsimu meningkat dibanding minggu sebelumnya.', turun: 'Porsimu lebih sedikit dibanding minggu sebelumnya.', tetap: 'Porsimu kurang lebih sama dengan minggu sebelumnya.', baru: 'Perbandingan muncul setelah dua minggu latihan.' }[K.minggu.arah]}</p>
    <table class="angka-angka" style="margin-top:12px"><thead><tr><td class="redup">Bagian tubuh</td><td class="redup">Sebelumnya</td><td class="redup">Terakhir</td></tr></thead><tbody>
    ${Object.entries(K.pola).map(([k, { bagian }]) => `<tr><td>${bagian}</td><td>${n(K.minggu.lalu[k], 1)}</td><td>${n(K.minggu.ini[k], 1)}${k === 'lari' ? ' km' : ''}</td></tr>`).join('')}
    <tr><td>Sesi selesai</td><td></td><td>${K.minggu.beres} dari ${K.minggu.jadwal}</td></tr></tbody></table>
    <p class="kecil redup" style="margin-top:12px">Semua variasi dihitung setara push-up, squat, superman, sit-up, atau lari.</p>` : '<p class="redup">Jumlah latihanmu muncul di sini setelah sesi pertama.</p>'}
    <details id="d-hukuman"><summary>Aturan kalau bolos</summary><ul class="kecil redup">
      <li>Bolos sekali memotong ${K.hukuman.aturan.dasar} EXP, dua kali berturut-turut ${K.hukuman.aturan.dasar * 2}, dan seterusnya ${K.hukuman.aturan.maks}. Levelmu bisa turun.</li>
      <li>Jalan penalti keesokan harinya menghapus potongannya.</li>
      <li>Tiga kali berturut-turut membuat auramu disegel sampai kamu berlatih lagi.</li>
      <li>Sesi yang kamu mulai tetapi tidak tuntas tidak dihukum.</li>
      <li>Izin sakit tidak dibatasi. Izin halangan dua kali dalam 30 hari.</li></ul></details>
  </section>`;
}

// ---------- kalender dan perkembangan ----------

let bulan = 0;                   // 0 = bulan ini, -1 = bulan lalu
const KEADAAN = { beres: 'Selesai', sebagian: 'Selesai sebagian', izin: 'Izin', bolos: 'Bolos', kosong: 'Tidak ada catatan' };
function kalender() {
  const kini = new Date(K.hari + 'T12:00:00'), awal = new Date(kini.getFullYear(), kini.getMonth() + bulan, 1, 12);
  const banyak = new Date(awal.getFullYear(), awal.getMonth() + 1, 0).getDate(), depan = (awal.getDay() + 6) % 7;
  const kunci = `${awal.getFullYear()}-${String(awal.getMonth() + 1).padStart(2, '0')}`, peta = new Map(K.riwayat.map((h) => [h.tanggal, h]));
  const isi = K.riwayat.filter((h) => h.tanggal.startsWith(kunci) && h.jenis === 'latihan'), ada = (k) => isi.filter((h) => h.keadaan === k).length;
  const ringkas = [[ada('beres'), 'latihan selesai'], [ada('sebagian'), 'sebagian'], [ada('izin'), 'izin'], [ada('bolos'), 'bolos']].filter(([x], i) => x || !i).map(([x, t]) => `${x} ${t}`).join(', ');
  const nama = awal.toLocaleDateString('id-ID', { month: 'long', year: 'numeric' });
  return `<section><div class="kepala"><h2>${nama}</h2><div class="geser-bulan"><button data-a="bulan" data-d="-1" data-f="bulan-1" aria-label="Bulan sebelumnya" ${kunci <= K.riwayat[0].tanggal.slice(0, 7) ? 'disabled' : ''}>‹</button><button data-a="bulan" data-d="1" data-f="bulan1" aria-label="Bulan berikutnya" ${bulan >= 0 ? 'disabled' : ''}>›</button></div></div>
    <div class="kalender">${[1, 2, 3, 4, 5, 6, 0].map((h) => `<small aria-hidden="true">${HARI[h]}</small>`).join('')}${'<span></span>'.repeat(depan)}${Array.from({ length: banyak }, (_, i) => {
    const t = `${kunci}-${String(i + 1).padStart(2, '0')}`, h = peta.get(t), rencana = !h && t > K.hari && K.profil.hari.includes(new Date(t + 'T12:00:00').getDay());
    if (!h) return `<span class="${rencana ? 'rencana' : ''}">${i + 1}</span>`;
    return `<button class="${h.keadaan} ${h.jenis} ${t === K.hari ? 'kini' : ''}" data-a="hari" data-h="${t}" data-f="h-${t}" aria-label="${tgl(t, { weekday: 'long', day: 'numeric', month: 'long' })}: ${h.jenis === 'latihan' ? 'latihan' : 'pemulihan'}, ${KEADAAN[h.keadaan].toLowerCase()}">${i + 1}</button>`;
  }).join('')}</div>
    <p class="redup" style="margin-top:12px">${ringkas}.</p>
    <ul class="arti" aria-hidden="true"><li><i class="beres latihan"></i>Selesai</li><li><i class="sebagian latihan"></i>Sebagian</li><li><i class="beres pulih"></i>Pemulihan</li><li><i class="izin"></i>Izin</li><li><i class="bolos"></i>Bolos</li><li><i class="rencana"></i>Jadwal</li></ul></section>`;
}
function lembarHari(t) {
  const h = K.riwayat.find((x) => x.tanggal === t);
  const kerja = h.gerak.filter((g) => g.hasil > 0 || h.jenis === 'latihan');
  bukaLembar(tgl(t, { weekday: 'long', day: 'numeric', month: 'long' }), `<p>${h.sesi ? `${esc(h.sesi)}. ` : h.jenis === 'pulih' ? 'Hari pemulihan. ' : ''}${h.keadaan === 'kosong' && t === K.hari ? 'Belum dikerjakan' : KEADAAN[h.keadaan]}${h.exp ? `, +${h.exp} EXP` : ''}${h.potong ? `, EXP dipotong ${h.potong}` : ''}.</p>
    ${h.keadaan === 'bolos' || h.keadaan === 'izin' ? '' : `<table style="margin-top:14px"><tbody>${kerja.map((g) => `<tr><td>${esc(g.nama)}</td><td>${n(g.hasil, 1)}<span class="redup"> / ${n(g.total, 1)} ${g.satuan}</span></td></tr>`).join('')}</tbody></table>`}
    ${h.rasa ? `<p class="redup" style="margin-top:12px">Rasanya ${{ ringan: 'ringan', pas: 'pas', berat: 'berat', nyeri: 'ada yang nyeri' }[h.rasa]}.</p>` : ''}`);
}

function bagianPerkembangan() {
  const p = K.perkembangan;
  // satu gerakan per bagian tubuh yang paling sering dikerjakan, sisanya dilipat
  const utama = p.filter((x, i) => p.findIndex((y) => y.pola === x.pola) === i), lain = p.filter((x) => !utama.includes(x));
  const baris = (x) => `<li><button class="baris" data-a="grafik" data-id="${x.id}" data-f="g-${x.id}"><span>${esc(x.nama)}<small>${x.baru ? '<span class="ubah">Rekor baru hari ini</span>' : x.titik.length > 1 ? `Pertama ${n(x.titik[0].hasil, 1)}, terakhir ${n(x.titik.at(-1).hasil, 1)}` : 'Baru sekali dikerjakan'}</small></span>${garisKecil(x)}<b>${n(x.rekor, 1)}<small class="satuan">${x.satuan}</small></b></button></li>`;
  return `<section><h2>Rekor dan perkembangan</h2>${p.length ? `<ul class="daftar">${utama.map(baris).join('')}</ul>${lain.length ? `<details id="d-rekor"><summary>${lain.length} gerakan lainnya</summary><ul class="daftar" style="padding:0">${lain.map(baris).join('')}</ul></details>` : ''}` : '<p class="redup">Rekor tiap gerakan muncul di sini setelah latihan pertamamu.</p>'}</section>`;
}
function garisKecil(x) {
  const t = x.titik.slice(-12), L = 64, T = 26;
  if (t.length < 2) return '';
  const min = Math.min(...t.map((v) => v.hasil)), maks = Math.max(...t.map((v) => v.hasil)), y = (v) => (maks === min ? T / 2 : 3 + ((maks - v) / (maks - min)) * (T - 6));
  return `<svg class="garis-kecil" viewBox="0 0 ${L} ${T}" aria-hidden="true"><polyline points="${t.map((v, i) => `${3 + (i / (t.length - 1)) * (L - 6)},${y(v.hasil)}`).join(' ')}"/><circle cx="${L - 3}" cy="${y(t.at(-1).hasil)}" r="2.5"/></svg>`;
}
/** Langkah garis bantu yang enak dibaca: 1, 2, 5, 10, dan seterusnya. */
function langkahSkala(rentang) {
  const k = 10 ** Math.floor(Math.log10(rentang / 3));
  return [1, 2, 5, 10].map((x) => x * k).find((x) => rentang / x <= 3.5);
}
function lembarGrafik(id) {
  const x = K.perkembangan.find((v) => v.id === id), t = x.titik, L = 340, T = 170;
  const maks = Math.max(...t.map((v) => v.hasil)) * 1.12, skala = langkahSkala(maks), lama = selisih(t[0].tanggal, t.at(-1).tanggal) || 1;
  const px = (v) => 34 + (selisih(t[0].tanggal, v.tanggal) / lama) * (L - 48), py = (v) => 8 + (1 - v / maks) * (T - 8);
  const garis = Array.from({ length: Math.floor(maks / skala) + 1 }, (_, i) => Math.round(i * skala * 10) / 10);
  bukaLembar(x.nama, `<p>Rekormu ${n(x.rekor, 1)} ${x.satuan} sehari, pada ${tgl(x.pada, { day: 'numeric', month: 'long' })}.</p>
    ${t.length > 1 ? `<p class="baca-titik" role="status"></p><svg class="grafik titik" viewBox="0 0 ${L} ${T + 22}" role="img" aria-label="Hasil ${esc(x.nama)} dari ${n(t[0].hasil, 1)} menjadi ${n(t.at(-1).hasil, 1)} ${x.satuan}">
      ${garis.map((v) => `<path class="bantu" d="M34 ${py(v)}H${L}"/><text x="26" y="${py(v) + 4}" text-anchor="end">${n(v, 1)}</text>`).join('')}
      <polyline points="${t.map((v) => `${px(v)},${py(v.hasil)}`).join(' ')}"/>
      ${t.length <= 40 ? t.map((v) => `<circle class="${v.hasil === x.rekor ? 'rekor' : ''}" cx="${px(v)}" cy="${py(v.hasil)}" r="4"/>`).join('') : ''}<path class="tunjuk" d="M0 8V${T}"/>
      <text x="34" y="${T + 18}">${tgl(t[0].tanggal)}</text><text x="${L - 14}" y="${T + 18}" text-anchor="end">${tgl(t.at(-1).tanggal)}</text></svg>` : '<p class="redup" style="margin-top:12px">Grafiknya muncul setelah gerakan ini kamu kerjakan dua kali.</p>'}
    <table style="margin-top:18px"><tbody>${[...t].reverse().slice(0, 30).map((v) => `<tr><td>${tgl(v.tanggal, { weekday: 'long', day: 'numeric', month: 'long' })}</td><td>${n(v.hasil, 1)} ${x.satuan}${v.tanggal === x.pada ? ' <span class="redup">rekor</span>' : ''}</td></tr>`).join('')}</tbody></table>`);
  const svg = $('svg.titik', lembar);
  if (!svg) return;
  const tunjuk = (v) => { $('.baca-titik', lembar).textContent = `${tgl(v.tanggal, { weekday: 'long', day: 'numeric', month: 'long' })}: ${n(v.hasil, 1)} ${x.satuan}`; $('.tunjuk', svg).setAttribute('transform', `translate(${px(v)} 0)`); };
  const cari = (e) => { const r = svg.getBoundingClientRect(), k = ((e.clientX - r.left) / r.width) * L; tunjuk(t.reduce((a, v) => (Math.abs(px(v) - k) < Math.abs(px(a) - k) ? v : a))); };
  svg.addEventListener('pointermove', cari); svg.addEventListener('pointerdown', cari);
  tunjuk(t.at(-1));
}

function kalimatMakan() {
  const { asupan: a, gizi: g } = K, sisa = g.kkal - a.kkal;
  if (K.kurangMakan) return 'Beberapa hari ini kamu makan jauh di bawah kebutuhan, jadi kenaikan porsi latihan ditahan dulu.';
  if (K.tambahan.tawaran && sisa > 0) return `Sisa ${n(sisa)} kkal, tetapi hari ini kemungkinan sampai ${n(K.tambahan.ramal.total)}.`;
  if (sisa > g.kkal * K.longgar) return `Masih ada ${n(sisa)} kkal untuk hari ini${K.quest.jenis === 'latihan' ? ', dan tubuhmu butuh itu untuk latihan' : ''}.`;
  if (sisa >= -g.kkal * K.longgar) return 'Sudah pas dengan kebutuhanmu hari ini.';
  return `Lewat ${n(-sisa)} kkal dari kebutuhan. Yang dinilai rata-rata seminggu, jadi besok cukup makan seperti biasa.`;
}

/** Ditawarkan saat makan hari ini kelihatannya bakal kelebihan. Di halaman Quest hanya muncul sesudah diambil. */
function bagianTambahan(tawarkan) {
  const { tawaran: w, ramal: r, diambil: t } = K.tambahan;
  const sosok = (jenis) => `<div class="peraga" data-peraga="${jenis}" data-pola="lari"></div>`;
  if (t) {
    return `<section class="tambahan"><h2>Quest tambahan</h2>${t.selesai ? `<p>${esc(t.nama)} ${t.menit} menit selesai, kira-kira ${n(t.kkal)} kkal terbakar.</p>`
      : `<p>${esc(t.nama)} ${t.menit} menit, kira-kira ${n(t.kkal)} kkal.</p>${sosok(t.jenis)}<p class="kecil redup">${esc(t.caranya)}</p>
      <div class="deret"><button class="tombol utama" data-a="tambahan-mulai">Mulai ${t.menit} menit</button><button class="tombol sunyi" data-a="tambahan" data-x="selesai">Sudah selesai</button></div>
      <p><button class="tautan" data-a="tambahan" data-x="batal">Tidak jadi</button></p>`}</section>`;
  }
  if (!w || !tawarkan) return '';
  const ke = ['', '', 'kedua', 'ketiga', 'keempat'][r.n] ?? `ke-${r.n}`, nanti = Object.keys(r.nanti);
  return `<section class="tambahan"><h2>Bakal lewat ${n(w.lebih)} kkal</h2>
    <p>Baru makan ${ke}, sudah ${n(r.kkal)} kkal. ${nanti.length ? `Ditambah ${nanti.map((j) => WAKTU[j].toLowerCase()).join(' dan ')} seperti biasanya, jadinya ${n(r.total)}.` : 'Kebutuhanmu hari ini sudah lewat.'}</p>
    ${sosok('jalan')}
    <div class="deret">${w.pilihan.map((p, i) => `<button class="tombol ${i ? 'sunyi' : 'utama'}" data-a="tambahan" data-x="ambil" data-j="${p.jenis}">${esc(p.nama)}<small>${p.menit} menit, ±${n(p.kkal)} kkal</small></button>`).join('')}</div>
    <p class="kecil redup">Ini membakar sebagian saja, dan itu cukup.${r.nanti.malam ? ' Tetap makan malam, porsinya secukupnya.' : ''} Dilewati juga tidak ada hukuman.</p>
    <p><button class="tautan" data-a="tambahan" data-x="lewat">Lewati hari ini</button></p></section>`;
}

function halMakan() {
  const { asupan: a, gizi: g } = K;
  const ramal = K.tambahan.tawaran ? K.tambahan.ramal.total : 0;       // hanya digambar kalau bakal kelebihan
  const skala = Math.max(g.kkal * 1.25, a.kkal, ramal);
  const makro = (nama, x, dari) => `<div><b>${n(x)} g</b><span class="kecil redup">${nama}${dari ? ` / ${dari}` : ''}</span></div>`;
  return `
  <section><h1>Makan hari ini</h1>
    <p class="angka" style="margin-top:16px">${n(a.kkal)}<small>dari ${n(g.kkal)} kkal</small></p>
    <div class="ukur" role="img" aria-label="${n(a.kkal)} dari ${n(g.kkal)} kkal${ramal ? `, diperkirakan ${n(ramal)}` : ''}">${ramal > a.kkal ? `<s style="left:${(a.kkal / skala) * 100}%;width:${((ramal - a.kkal) / skala) * 100}%"></s>` : ''}<i style="width:${(a.kkal / skala) * 100}%"></i><u style="left:${((g.kkal * (1 - K.longgar)) / skala) * 100}%;width:${((g.kkal * 2 * K.longgar) / skala) * 100}%"></u></div>
    <p>${kalimatMakan()}</p>
    <div class="makro">${makro('protein', a.protein, `${g.protein} g`)}${makro('karbohidrat', a.karbo)}${makro('lemak', a.lemak)}</div>
    <div class="deret"><button class="tombol utama" style="flex-basis:100%" data-a="foto-makan" data-dari="kamera">Foto makanan</button>
      ${DEMO ? '' : '<button class="tombol sunyi" data-a="foto-makan" data-dari="galeri">Pilih dari galeri</button><button class="tombol sunyi" data-a="tulis-makan">Tulis saja</button>'}</div>
  </section>

  ${bagianTambahan(true)}

  <section><h2>Sudah dimakan</h2>${K.makan.length ? `<ul class="daftar">${K.makan.map(barisMakan).join('')}</ul>` : `<p class="redup">Belum ada catatan. Foto makananmu sebelum dimakan, lalu ${HP ? 'tanyakan kalorinya ke Claude' : 'kalorinya dihitung sendiri'}.</p>`}</section>

  ${K.sering.length ? `<section><h2>Makan lagi</h2><div class="chip">${K.sering.map((s) => `<button data-a="makan-lagi" data-id="${s.id}">${esc(s.judul)} <span class="redup">${n(s.kkal)}</span></button>`).join('')}</div></section>` : ''}

  <section><h2>Tujuh hari terakhir</h2>${grafikMinggu()}</section>`;
}

function barisMakan(m) {
  const gambarnya = m.foto ? `<img src="${alamatFoto(m.foto)}" alt="">` : '<span class="kotak" aria-hidden="true">Teks</span>';
  // span pertama dipakai CSS sebagai kolom judul, jadi gambar pengganti memakai div
  const kiri = gambarnya.replace('<span class="kotak"', '<div class="kotak kecil"').replace('Teks</span>', 'Teks</div>');
  const ket = m.status === 'membaca' ? '<small class="membaca">Sedang menghitung kalorinya</small>'
    : m.status === 'menunggu' ? '<small class="awas">Belum dihitung. Ketuk untuk bertanya ke Claude.</small>'
    : m.status === 'gagal' ? '<small class="awas">Belum terbaca. Ketuk untuk memperbaiki.</small>'
      : `<small>${WAKTU[m.jenis]}, ${m.jam}</small>`;
  return `<li><button class="baris" data-a="buka-makan" data-id="${m.id}" data-f="makan-${m.id}">${kiri}<span>${esc(m.judul)}${ket}</span><b>${m.status === 'jadi' ? n(m.jumlah.kkal) : ''}</b></button></li>`;
}

function grafikMinggu() {
  const L = 340, T = 130, b = K.seminggu, w = L / 7;
  const maks = Math.max(K.gizi.kkal * 1.2, ...b.map((h) => h.kkal));
  const y = (v) => T - (v / maks) * (T - 16);
  return `<svg class="grafik" viewBox="0 0 ${L} 176" role="img" aria-label="Kalori per hari: ${b.map((h) => `${tgl(h.tanggal)} ${n(h.kkal)}`).join(', ')}">
    ${b.map((h, i) => {
    const x = i * w + 6, lebar = w - 12, tengah = i * w + w / 2;
    return `${h.kkal ? `<rect x="${x}" y="${y(h.kkal)}" width="${lebar}" height="${T - y(h.kkal)}" fill="var(--aksen)"/><text x="${tengah}" y="${y(h.kkal) - 5}" text-anchor="middle">${n(h.kkal)}</text>` : ''}
      ${h.target ? `<path d="M${x - 3} ${y(h.target)}h${lebar + 6}" stroke="var(--es)" stroke-width="2"/>` : ''}
      <text x="${tengah}" y="${T + 18}" text-anchor="middle" ${h.tanggal === K.hari ? 'class="kuat"' : ''}>${HARI[new Date(h.tanggal + 'T12:00:00').getDay()]}</text>
      ${h.jenis === 'latihan' ? `<rect x="${tengah - 5}" y="${T + 28}" width="10" height="10" fill="${h.beres ? 'var(--terang)' : 'none'}" stroke="var(--terang)" stroke-width="1.5"/>` : ''}`;
  }).join('')}
    <path d="M0 ${T}H${L}" stroke="var(--sekat)"/></svg>
    <p class="kecil redup">Garis putih: kebutuhan hari itu. Kotak kecil: hari latihan, terisi kalau selesai.</p>`;
}

function halTubuh() {
  const p = K.profil, sisa = selisih(K.hari, K.cekBerikut);
  const awal = K.berat[0].kg, beda = p.berat - awal;
  const kira = K.perkiraan;
  return `
  <section><div class="kepala"><h1>Tubuh</h1><button class="tautan" data-a="timbang">Catat berat</button></div>
    <p class="angka" style="margin-top:12px">${n(p.berat, 1)}<small>kg${p.target ? `, target ${n(p.target, 1)} kg` : ''}</small></p>
    <p style="margin-top:10px">${Math.abs(beda) < 0.05 ? 'Belum berubah sejak awal.' : `${beda < 0 ? 'Turun' : 'Naik'} ${n(Math.abs(beda), 1)} kg sejak ${tgl(K.berat[0].tanggal, { day: 'numeric', month: 'long' })}.`}
      ${kira ? `Kira-kira ${n(kira.minggu)} minggu lagi sampai target${kira.nyata ? ', menurut laju beratmu sekarang' : ', kalau rencananya diikuti'}.` : p.target && K.arah === 'jaga' ? 'Target tercapai, jadi kalorimu sekarang untuk menjaga berat.' : ''}</p>
    ${K.berat.length > 1 ? grafikBerat() : ''}
  </section>

  <section><h2>Pemeriksaan mingguan</h2>
    ${sisa <= 0 ? `<p>${K.cek.length ? 'Sudah seminggu. Timbang badan dan ambil foto dengan pose yang sama.' : 'Ambil foto pertama sebagai patokan. Minggu-minggu berikutnya dibandingkan dengan foto ini.'}</p>
      <p style="margin-top:14px"><button class="tombol utama penuh" data-a="cek">Mulai pemeriksaan</button></p>`
    : `<p>Berikutnya ${tgl(K.cekBerikut, { weekday: 'long', day: 'numeric', month: 'long' })}, ${sisa} hari lagi.</p>`}
  </section>
  ${bandingFoto()}
  ${K.cek.length ? `<section><h2>Riwayat</h2><ul class="daftar">${[...K.cek].reverse().map((c, i) => `<li>
    <button class="baris" data-a="buka-cek" data-id="${c.id}" data-f="cek-${c.id}" aria-expanded="${bukaCek(c, i)}"><span>${tgl(c.tanggal, { weekday: 'long', day: 'numeric', month: 'long' })}<small>${c.status === 'membaca' ? '<span class="membaca">Foto sedang dibandingkan</span>' : c.status === 'menunggu' ? '<span class="awas">Fotonya belum dibandingkan</span>' : c.pinggang ? `Pinggang ${n(c.pinggang, 1)} cm` : c.status === 'tanpa_foto' ? 'Tanpa foto' : 'Dengan foto'}</small></span><b>${n(c.kg, 1)} kg</b></button>
    ${bukaCek(c, i) ? isiCek(c) : ''}</li>`).join('')}</ul></section>` : ''}`;
}
const bukaCek = (c, i) => (cekDibuka === null ? i === 0 : cekDibuka === c.id);

function isiCek(c) {
  const h = c.hasil, m = c.minggu;
  const STATUS = { berubah: 'Berubah', sama: 'Sama', tidak_terlihat: 'Tidak terlihat' };
  return `<div style="padding:2px 0 18px">
    ${c.status === 'gagal' ? `<p class="awas">${esc(c.galat)}</p><p><button class="tautan" data-a="ulang-cek" data-id="${c.id}">Bandingkan lagi</button></p>` : ''}
    ${c.status === 'menunggu' ? `<div class="deret" style="margin:4px 0 10px"><button class="tombol utama" data-a="tanya" data-j="cek" data-id="${c.id}">Minta Claude membandingkan</button></div>` : ''}
    ${h ? `<p>${esc(h.ringkasan)}</p>
      ${h.bagian.length ? `<ul class="bagian">${h.bagian.map((b) => `<li><b>${esc(b.nama)}</b><span><span class="${b.status === 'berubah' ? 'ubah' : 'redup'}">${STATUS[b.status] ?? ''}.</span> ${esc(b.keterangan)}</span></li>`).join('')}</ul>` : ''}
      ${h.kendala ? `<p class="kecil redup" style="margin-top:10px">Yang mengganggu perbandingan: ${esc(h.kendala)}</p>` : ''}
      ${h.saran ? `<p style="margin-top:10px"><b>Minggu depan:</b> ${esc(h.saran)}</p>` : ''}` : ''}
    ${m.jadwal ? `<p class="redup" style="margin-top:10px">Latihan ${{ naik: 'meningkat', turun: 'berkurang', tetap: 'stabil', baru: 'baru dimulai' }[m.arah]}, ${m.beres} dari ${m.jadwal} sesi selesai.${m.rataKkal ? ` Rata-rata makan ${n(m.rataKkal)} kkal.` : ''}</p>` : ''}
    ${c.kalori ? `<p style="margin-top:10px">Kebutuhan kalori disesuaikan dari ${n(c.kalori.dari)} ke ${n(c.kalori.ke)} kkal mengikuti laju beratmu.</p>` : ''}
    <button class="tautan" data-a="hapus-cek" data-id="${c.id}">Hapus pemeriksaan ini</button></div>`;
}

function bandingFoto() {
  const ada = (s) => K.cek.filter((c) => c[s]);
  if (ada(sisi).length < 2) { const lain = sisi === 'depan' ? 'samping' : 'depan'; if (ada(lain).length < 2) return ''; sisi = lain; }
  const d = ada(sisi), akhir = d.at(-1);
  const dari = d.find((c) => c.id === bandingDari && c !== akhir) ?? d[0];
  return `<section><h2>Bandingkan foto</h2>
    <div class="chip" style="margin-bottom:12px">${['depan', 'samping'].filter((s, _, a) => a.every((x) => ada(x).length > 1)).map((s) => `<button data-a="sisi" data-s="${s}" data-f="sisi-${s}" aria-pressed="${s === sisi}">${s === 'depan' ? 'Depan' : 'Samping'}</button>`).join('')}</div>
    <div class="banding"><img src="${alamatFoto(dari[sisi])}" alt="Foto ${tgl(dari.tanggal)}"><img src="${alamatFoto(akhir[sisi])}" alt="Foto ${tgl(akhir.tanggal)}">
      <input type="range" min="0" max="100" value="50" data-f="geser" aria-label="Geser untuk membandingkan"><span>${tgl(dari.tanggal)}</span><span>${tgl(akhir.tanggal)}</span></div>
    ${d.length > 2 ? `<div class="chip" style="margin-top:12px">${d.slice(0, -1).slice(-8).map((c) => `<button data-a="banding" data-id="${c.id}" data-f="b-${c.id}" aria-pressed="${c === dari}">${tgl(c.tanggal)}</button>`).join('')}</div>` : ''}</section>`;
}

function grafikBerat() {
  const b = K.berat, L = 340, T = 150, target = K.profil.target;
  const nilai = b.map((x) => x.kg).concat(target ?? []);
  const min = Math.min(...nilai) - 0.8, maks = Math.max(...nilai) + 0.8;
  const lama = selisih(b[0].tanggal, b.at(-1).tanggal) || 1;
  const x = (t) => 4 + (selisih(b[0].tanggal, t) / lama) * (L - 52), y = (v) => 12 + ((maks - v) / (maks - min)) * (T - 24);
  const u = b.at(-1);
  return `<svg class="grafik" style="margin-top:16px" viewBox="0 0 ${L} ${T + 18}" role="img" aria-label="Berat dari ${n(b[0].kg, 1)} kg menjadi ${n(u.kg, 1)} kg">
    ${target ? `<path d="M0 ${y(target)}H${L}" stroke="var(--redup)" stroke-dasharray="3 5"/><text x="${L}" y="${y(target) + (y(target) > T - 26 ? -6 : 15)}" text-anchor="end">target ${n(target, 1)}</text>` : ''}
    <polyline points="${b.map((v) => `${x(v.tanggal)},${y(v.kg)}`).join(' ')}" fill="none" stroke="var(--terang)" stroke-width="2.5" stroke-linejoin="round"/>
    <circle cx="${x(u.tanggal)}" cy="${y(u.kg)}" r="4.5" fill="var(--es)"/><text class="kuat" x="${x(u.tanggal) + 9}" y="${y(u.kg) + 5}">${n(u.kg, 1)}</text>
    <text x="0" y="${T + 14}">${tgl(b[0].tanggal)}</text><text x="${x(u.tanggal)}" y="${T + 14}" text-anchor="end">${tgl(u.tanggal)}</text></svg>`;
}

// ---------- profil ----------

function halamanAwal() {
  return `<section class="jendela muncul"><h1>Kamu terpilih sebagai pemain</h1><p>Isi keadaanmu yang sebenarnya, supaya porsi latihan dan kalorinya cocok dengan tubuhmu.</p></section>
  ${HP ? `<section><h2>Sudah punya progres di laptop?</h2><p>Pulihkan file cadangannya, dan semuanya lanjut dari sana.</p><div class="deret" style="margin-top:14px"><button class="tombol sunyi" data-a="pulihkan">Pulihkan dari cadangan</button></div></section>` : ''}
  <section>${formProfil(null)}</section>`;
}
const medanAngka = (nama, label, nilai, langkah = '1', ket = '') => `<label class="medan"><span>${label}</span><input type="number" inputmode="decimal" step="any" min="0" name="${nama}" value="${nilai ?? ''}">${ket ? `<small class="redup">${ket}</small>` : ''}<small class="salah" data-s="${nama}"></small></label>`;

function formProfil(p) {
  const radio = (nama, isi, kini) => `<div class="pilihan">${isi.map(([v, t]) => `<label><input type="radio" name="${nama}" value="${v}" ${v === kini ? 'checked' : ''}>${t}</label>`).join('')}</div><small class="salah" data-s="${nama}"></small>`;
  const hari = p?.hari ?? [1, 2, 4, 6];
  const tujuan = p?.tujuan ?? 'turun';
  return `<form id="profil" novalidate>
    <label class="medan"><span>Nama</span><input type="text" name="nama" maxlength="30" autocomplete="given-name" value="${esc(p?.nama ?? '')}"><small class="salah" data-s="nama"></small></label>
    <fieldset class="medan"><legend>Jenis kelamin</legend>${radio('kelamin', [['pria', 'Laki-laki'], ['wanita', 'Perempuan']], p?.kelamin)}</fieldset>
    <div class="dua">${medanAngka('umur', 'Umur', p?.umur)}${medanAngka('tinggi', 'Tinggi (cm)', p?.tinggi)}</div>
    <fieldset class="medan"><legend>Tujuan</legend>${radio('tujuan', [['turun', 'Turun berat'], ['jaga', 'Jaga berat'], ['naik', 'Naik berat']], tujuan)}</fieldset>
    <div class="dua">${medanAngka('berat', 'Berat sekarang (kg)', p?.berat)}<div id="m-target" ${tujuan === 'jaga' ? 'hidden' : ''}>${medanAngka('target', 'Target (kg)', p?.target)}</div></div>
    <fieldset class="medan"><legend>Hari latihan</legend><div class="pilihan hari">${[1, 2, 3, 4, 5, 6, 0].map((h) => `<label><input type="checkbox" name="hari" value="${h}" ${hari.includes(h) ? 'checked' : ''}>${HARI[h]}</label>`).join('')}</div><small class="salah" data-s="hari"></small></fieldset>
    <fieldset class="medan"><legend>Alat yang ada</legend><div class="pilihan">${[['palang', 'Palang pull-up'], ['dumbel', 'Dumbbell']].map(([v, t]) => `<label><input type="checkbox" name="alat" value="${v}" ${p?.alat?.includes(v) ? 'checked' : ''}>${t}</label>`).join('')}</div><small class="redup">Tidak punya alat juga tidak apa-apa.</small></fieldset>
    ${p ? '' : `<fieldset class="medan" style="gap:14px"><legend>Kemampuan sekarang</legend><p class="redup">Berapa banyak yang sanggup kamu lakukan sekali jalan tanpa berhenti? Isi 0 kalau belum bisa.</p>
      <div class="dua">${medanAngka('push', 'Push-up')}${medanAngka('situp', 'Sit-up')}${medanAngka('squat', 'Squat')}${medanAngka('lari', 'Lari (km)')}</div></fieldset>
      <p class="kecil redup">Kalau punya penyakit jantung, cedera, atau sedang hamil, tanyakan dulu ke dokter sebelum mulai berlatih.</p>`}
    <button class="tombol utama penuh">${p ? 'Simpan perubahan' : 'Mulai bangkit'}</button></form>`;
}

document.addEventListener('submit', async (e) => {
  e.preventDefault();
  const f = e.target, tombol = $('button.utama', f);
  if (tombol.disabled) return;
  tombol.disabled = true;
  try {
    if (f.id === 'profil') await simpanProfil(f);
    if (f.id === 'tulis') { if (await lakukan('makan/baru', { keterangan: f.teks.value })) sesudahCatat(); }
    if (f.id === 'jawab') await jawabTanya(f.dataset.j, Number(f.dataset.id), f.teks.value);
    if (f.id === 'sendiri') { if (await lakukan('makan/sendiri', { id: Number(f.dataset.id), nama: f.nama.value, kkal: bacaAngka(f.kkal.value), protein: bacaAngka(f.protein.value) })) tutupLembar(); }
    if (f.id === 'ulang') { if (await lakukan('makan/ulang', { id: Number(f.dataset.id), keterangan: f.teks.value })) { if (HP) lembarTanya('makan', Number(f.dataset.id)); else tutupLembar(); } }
    if (f.id === 'tidur') { if (await lakukan('tidur', { tidur: f.elements.tidur.value, bangun: f.elements.bangun.value })) tutupLembar(); }
    if (f.id === 'timbang') { if (await lakukan('timbang', { kg: bacaAngka(f.kg.value) })) tutupLembar(); }
    if (f.id === 'cek') {
      const pinggang = f.pinggang.value.trim() ? bacaAngka(f.pinggang.value) : null;
      if (await lakukan('cek/baru', { kg: bacaAngka(f.kg.value), pinggang, depan: foto.depan, samping: foto.samping })) { foto = {}; cekDibuka = null; if (K.cek.at(-1).status === 'menunggu') lembarTanya('cek', K.cek.at(-1).id); else tutupLembar(); }
    }
  } finally { tombol.disabled = false; }
});
const bacaAngka = (s) => (String(s).trim() === '' ? null : Number(String(s).replace(',', '.')));

async function simpanProfil(f) {
  const d = new FormData(f), a = (k) => bacaAngka(d.get(k) ?? '');
  const isi = {
    nama: d.get('nama'), kelamin: d.get('kelamin'), tujuan: d.get('tujuan'), hari: d.getAll('hari').map(Number), alat: d.getAll('alat'),
    umur: a('umur'), tinggi: a('tinggi'), berat: a('berat'), target: a('target'),
  };
  if (d.has('push')) isi.tes = { push: a('push'), situp: a('situp'), squat: a('squat'), lari: a('lari') };
  for (const s of f.querySelectorAll('.salah')) s.textContent = '';
  for (const s of f.querySelectorAll('[aria-invalid]')) s.removeAttribute('aria-invalid');
  try { await kirim('profil', isi); tutupLembar(); } catch (e) {
    if (!e.rincian) return kabari(e.message);
    for (const [k, pesan] of Object.entries(e.rincian)) {
      const s = f.querySelector(`[data-s="${k}"]`);
      if (s) s.textContent = pesan;
      f.querySelector(`input[name="${k}"]`)?.setAttribute('aria-invalid', 'true');
    }
    f.querySelector('[aria-invalid]')?.focus();
  }
}

// ---------- lembar bawah ----------

const lembar = $('#lembar');
function bukaLembar(judul, isi) {
  document.body.append($('#kabar'));      // jangan sampai ikut terhapus bersama isi lembar yang lama
  lembar.innerHTML = `<div class="kepala"><h2 tabindex="-1" autofocus>${esc(judul)}</h2><button class="tutup" data-a="tutup" aria-label="Tutup">×</button></div>${isi}`;
  if (!lembar.open) lembar.showModal();
  lembar.scrollTop = 0;
}
function tutupLembar() { if (lembar.open) lembar.close(); }
lembar.addEventListener('close', () => { document.body.append($('#kabar')); });
lembar.addEventListener('click', (e) => { if (e.target === lembar && e.clientY < lembar.getBoundingClientRect().top) tutupLembar(); });

function lembarMakan(id) {
  const m = K.makan.find((x) => x.id === id);
  if (!m) return;
  if (m.status === 'menunggu') return lembarTanya('makan', id);
  const gmb = m.foto ? `<img class="foto-besar" src="${alamatFoto(m.foto)}" alt="Foto ${esc(m.judul)}">` : '';
  const hapus = `<button class="tombol bahaya" data-a="hapus-makan" data-id="${id}">Hapus</button>`;
  if (m.status === 'membaca') return bukaLembar('Sedang dibaca', `${gmb}<p>Kalorinya dihitung dalam beberapa detik. Kamu boleh menutup aplikasi.</p><div class="deret" style="margin-top:18px">${hapus}</div>`);
  const ulang = DEMO ? '' : `<form id="ulang" data-id="${id}"><label class="medan"><span>${m.status === 'gagal' ? 'Apa makanannya?' : 'Ada yang kurang tepat?'}</span><textarea name="teks" maxlength="300" placeholder="Contoh: nasinya setengah, telurnya dua, tanpa kuah">${esc(m.keterangan)}</textarea></label><button class="tombol ${m.status === 'gagal' ? 'utama' : 'sunyi'} penuh">Hitung ulang</button></form>`;
  if (m.status === 'gagal') return bukaLembar('Belum terbaca', `${gmb}<p class="awas" style="margin-bottom:16px">${esc(m.galat)}</p>${ulang}<div class="deret" style="margin-top:12px">${hapus}</div>`);
  const min = m.item.reduce((a, i) => a + i.kkal_min * i.kali, 0), maks = m.item.reduce((a, i) => a + i.kkal_max * i.kali, 0);
  bukaLembar(m.judul, `${gmb}
    <p class="angka" style="font-size:54px" id="total">${n(m.jumlah.kkal)}<small>kkal</small></p>
    <p class="redup" style="margin-top:8px">${min === maks ? 'Diisi sendiri.' : `Perkiraan${m.foto ? ' dari foto' : ''}, wajarnya antara ${n(min)} dan ${n(maks)} kkal. ${esc(m.catatan)}`}</p>
    <div class="chip" style="margin:16px 0" role="group" aria-label="Waktu makan">${Object.entries(WAKTU).map(([k, t]) => `<button data-a="jenis" data-id="${id}" data-j="${k}" aria-pressed="${k === m.jenis}">${t}</button>`).join('')}</div>
    <ul class="daftar" style="margin-bottom:22px">${m.item.map((i, ke) => `<li data-ke="${ke}"><div class="baris"><span>${esc(i.nama)}<small>${esc(i.porsi)}, ${n(i.kkal * i.kali)} kkal, protein ${n(i.protein * i.kali)} g</small></span>
      <div class="langkah"><button data-a="kali" data-id="${id}" data-ke="${ke}" data-d="-1" aria-label="${i.kali <= 0.25 ? 'Buang' : 'Kurangi'} ${esc(i.nama)}">−</button><output>${n(i.kali, 2)}×</output><button data-a="kali" data-id="${id}" data-ke="${ke}" data-d="1" aria-label="Tambah ${esc(i.nama)}">+</button></div></div></li>`).join('')}</ul>
    ${ulang}<div class="deret" style="margin-top:12px">${hapus}</div>`);
}

/** Bertanya lewat aplikasi Claude: bagikan pertanyaannya, lalu tempel jawabannya di sini. */
let bahan = null;
async function lembarTanya(jenis, id) {
  const m = jenis === 'makan' ? K.makan.find((x) => x.id === id) : null;
  bahan = null;
  bukaLembar(m ? 'Hitung lewat Claude' : 'Bandingkan lewat Claude', `${m?.foto ? `<img class="foto-besar" src="${alamatFoto(m.foto)}" alt="Foto makanan">` : m ? `<p style="margin-bottom:14px">${esc(m.keterangan)}</p>` : ''}
    <ol class="langkah-tanya"><li><p>Kirim pertanyaannya, lalu pilih Claude di daftar aplikasi. Kalau kolom pesannya kosong, tempel saja: pertanyaannya sudah disalin.</p><button class="tombol utama penuh" data-a="ke-claude" disabled>Kirim ke Claude</button></li>
      <li><p>Salin jawaban Claude, kembali ke sini, lalu tempel.</p><button class="tombol sunyi penuh" data-a="tempel" data-j="${jenis}" data-id="${id}">Tempel jawaban</button>
        <form id="jawab" data-j="${jenis}" data-id="${id}" hidden><label class="medan"><span>Jawaban Claude</span><textarea name="teks" placeholder="Tekan lama di sini, lalu pilih Tempel"></textarea></label><button class="tombol utama penuh">Simpan jawaban</button></form></li></ol>
    <details><summary>Claude tidak ada di daftar?</summary><p class="kecil redup" style="margin:6px 0 10px">Buka aplikasi Claude sendiri, ${m && !m.foto ? 'lalu tempel pertanyaannya' : 'lampirkan fotonya, lalu tempel pertanyaannya'}.</p><div class="deret">${m && !m.foto ? '' : '<button class="tombol sunyi" data-a="unduh-foto">Simpan foto</button>'}<button class="tombol sunyi" data-a="salin-tanya">Salin pertanyaan</button></div></details>
    ${m ? `<details><summary>Sudah tahu kalorinya?</summary><form id="sendiri" data-id="${id}" novalidate style="margin-top:10px"><label class="medan"><span>Nama makanan</span><input type="text" name="nama" maxlength="80" value="${esc(m.keterangan)}"></label><div class="dua">${medanAngka('kkal', 'Kalori (kkal)', '')}${medanAngka('protein', 'Protein (g)', '', '1', 'Boleh dikosongkan')}</div><button class="tombol utama penuh">Simpan makanan</button></form></details>
    <div class="deret" style="margin-top:18px"><button class="tombol bahaya" data-a="hapus-makan" data-id="${id}">Hapus</button></div>` : ''}`);
  try {
    const b = await HP.bahan(jenis, id);
    bahan = b;
    const t = $('[data-a=ke-claude]', lembar);
    if (t) t.disabled = false;
  } catch (e) { console.error(e); kabari('Fotonya tidak bisa disiapkan. Hapus catatan ini, lalu ambil foto baru.'); }
}
async function jawabTanya(jenis, id, teks) {
  if (!await lakukan(`${jenis}/jawab`, { id, teks })) return false;
  if (jenis === 'makan') lembarMakan(id); else tutupLembar();
  return true;
}

const kodeFoto = async (berkas) => {
  // dikecilkan di HP: lebih cepat terkirim, dan lokasi GPS di foto ikut terbuang
  const url = URL.createObjectURL(berkas);
  try {
    const g = new Image();
    g.src = url;
    await g.decode();
    const k = Math.min(1, 1280 / Math.max(g.naturalWidth, g.naturalHeight));
    const c = document.createElement('canvas');
    c.width = Math.round(g.naturalWidth * k);
    c.height = Math.round(g.naturalHeight * k);
    c.getContext('2d').drawImage(g, 0, 0, c.width, c.height);
    return c.toDataURL('image/jpeg', 0.86).split(',')[1];
  } catch { throw new Error('Foto itu tidak bisa dibuka. Coba ambil foto baru.'); } finally { URL.revokeObjectURL(url); }
};
for (const id of ['kamera', 'galeri']) $('#' + id).addEventListener('change', async (e) => {
  const berkas = e.target.files[0];
  e.target.value = '';
  if (!berkas) return;
  try { await penerima(await kodeFoto(berkas)); } catch (g) { kabari(g.message); }
});
function pilihFoto(dari, lalu) { penerima = lalu; $('#' + dari).click(); }

function lembarCek() {
  foto = {};
  const slot = (s, t) => `<button type="button" data-a="foto-cek" data-s="${s}">${t}</button>`;
  bukaLembar('Pemeriksaan mingguan', `<form id="cek" novalidate>
    <div class="dua">${medanAngka('kg', 'Berat (kg)', K.profil.berat)}${medanAngka('pinggang', 'Pinggang (cm)', '', '1', 'Boleh dikosongkan')}</div>
    <div class="ruas"><h3>Foto tubuh</h3><p class="kecil redup">Pakai tempat, cahaya, jarak, dan pakaian yang sama tiap minggu. Sandarkan HP setinggi pinggang, berdiri rileks, otot jangan ditegangkan.</p>
    <div class="slot">${slot('depan', 'Tambah foto depan')}${slot('samping', 'Tambah foto samping')}</div>
    <p class="kecil redup">${DEMO ? 'Di demo ini fotonya gambar ilustrasi, dan hasil perbandingannya contoh.' : `Foto disimpan di ${HP ? 'HP' : 'laptop'}mu dan dikirim ke Claude untuk dibandingkan. Wajah tidak perlu ikut terlihat. Tanpa foto juga boleh.`}</p></div>
    <button class="tombol utama penuh">Simpan pemeriksaan</button></form>`);
}

// ---------- penghitung istirahat ----------

let jamHitung, lewatSelesai = null;
/** Bilah hitung mundur di atas menu: istirahat antar set, atau gerakan yang memakai waktu. */
function hitungMundur(detik, sebutan, tombol, selesai, lewatTetapSelesai = false) {
  lewatSelesai = lewatTetapSelesai ? selesai : null;
  const habis = Date.now() + detik * 1000, k = $('#istirahat');
  let sebut = null;
  clearInterval(jamHitung);
  const detak = () => {
    const s = Math.ceil((habis - Date.now()) / 1000);
    if (s <= 0) { hentikanHitung(); navigator.vibrate?.(200); bunyi('mulai'); selesai(); return; }
    if (s <= 3 && s !== sebut) { sebut = s; bunyi('detak'); }
    $('b', k).textContent = `${sebutan} ${s >= 60 ? `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}` : `${s} detik`}`;
  };
  k.innerHTML = `<div><b></b><button class="tautan" data-a="lewati">${tombol}</button></div>`;
  k.hidden = false;
  detak();
  jamHitung = setInterval(detak, 250);
}
const istirahat = () => hitungMundur(60, 'Istirahat', 'Lewati', () => kabari('Istirahat selesai. Lanjut set berikutnya.'));
function hentikanHitung() { clearInterval(jamHitung); $('#istirahat').hidden = true; }

// ---------- ketukan ----------

let hasilUbah;
function lembarHasil(judul, tanya, bisaKosong) {
  bukaLembar(judul, `<p class="redup">${esc(tanya)}</p>
    <div class="langkah besar"><button data-a="hasil" data-d="-1" aria-label="Kurangi">−</button><output>${n(hasilUbah.hasil, 1)}</output><button data-a="hasil" data-d="1" aria-label="Tambah">+</button></div>
    ${hasilUbah.langkah === 5 ? '' : `<div class="chip" style="justify-content:center;margin:-6px 0 20px"><button data-a="hasil" data-d="-10">−${n(hasilUbah.langkah * 10)}</button><button data-a="hasil" data-d="10">+${n(hasilUbah.langkah * 10)}</button></div>`}
    <div class="deret">${bisaKosong ? '<button class="tombol sunyi" data-a="batal-set">Kosongkan</button>' : ''}<button class="tombol utama" data-a="simpan-set">Simpan</button></div>`);
}
let menitBasket = 60;
const kkalBasket = () => `Kira-kira ${n(Math.round((menitBasket * K.basket.kkal) / 10) * 10)} kkal terbakar. Target makanmu tetap, karena latihan sudah dihitung di dalamnya.`;
function lembarBasket() {
  const b = K.basket, ada = b.menit !== null;
  menitBasket = b.menit ?? 60;
  bukaLembar('Main basket', `<div class="peraga" data-peraga="basket" data-pola="lari"></div>
    <p class="redup">Berapa menit kamu main? Waktu istirahat di pinggir lapangan tidak usah dihitung.</p>
    <div class="langkah besar"><button data-a="basket-menit" data-d="-5" aria-label="Kurangi 5 menit">−</button><output>${menitBasket}</output><button data-a="basket-menit" data-d="5" aria-label="Tambah 5 menit">+</button></div>
    <div class="chip" style="justify-content:center;margin:-6px 0 18px">${[30, 60, 90, 120].map((m) => `<button data-a="basket-menit" data-m="${m}" aria-label="${m} menit">${m}</button>`).join('')}</div>
    <p class="kecil redup" id="kkal-basket" style="margin-bottom:18px">${kkalBasket()}</p>
    <div class="deret">${ada ? '<button class="tombol sunyi" data-a="hapus-basket">Tidak jadi main</button>' : ''}<button class="tombol utama" data-a="simpan-basket">Simpan</button></div>`);
  hidupkan(lembar);
}
/** Hari-hari bolos seminggu terakhir yang masih bisa diberi alasan. */
const hariBolos = () => [...(K.hukuman.ancaman ? [kemarinnya()] : []), ...K.hukuman.daftar.map((x) => x.tanggal).reverse()];
const kemarinnya = () => { const d = new Date(K.hari + 'T12:00:00'); d.setDate(d.getDate() - 1); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
function lembarIzin(hari) {
  const sisa = K.hukuman.sisaHalangan;
  bukaLembar(hari === K.hari ? 'Tidak bisa latihan hari ini?' : `Alasan ${tgl(hari, { weekday: 'long', day: 'numeric', month: 'long' })}`, `<p class="redup" style="margin-bottom:14px">Kalau cuma malas, coba satu set dulu. Sesi yang tidak tuntas tidak dihukum.</p>
    <ul class="daftar"><li><button class="baris" data-a="beri-izin" data-h="${hari}" data-r="sakit"><span>Sakit atau cedera<small>Istirahat dulu, tidak dibatasi</small></span></button></li>
    <li><button class="baris" data-a="beri-izin" data-h="${hari}" data-r="halangan" ${sisa < 1 ? 'disabled' : ''}><span>Ada halangan<small>${sisa < 1 ? 'Sudah dipakai dua kali dalam 30 hari' : `Sisa ${sisa} dalam 30 hari`}</small></span></button></li></ul>`);
}
function lembarTidur() {
  const t = K.tidur, isi = t.hariIni ?? t.seminggu.at(-1) ?? { tidur: '22:30', bangun: '06:00' };
  const maks = Math.max(540, ...t.seminggu.map((x) => x.menit));
  const rata = t.seminggu.length ? t.seminggu.reduce((a, x) => a + x.menit, 0) / t.seminggu.length : 0;
  bukaLembar('Tidur semalam', `<form id="tidur"><div class="dua"><label class="medan"><span>Mulai tidur</span><input type="time" name="tidur" value="${isi.tidur}" required></label><label class="medan"><span>Bangun</span><input type="time" name="bangun" value="${isi.bangun}" required></label></div>
    <p class="kecil redup">Di bawah 6 jam porsi latihan hari itu menjadi 85%, di bawah 5 jam menjadi 70%. Berlaku kalau latihannya belum dimulai.</p><button class="tombol utama penuh">Simpan tidur</button></form>
    ${t.seminggu.length > 1 ? `<div class="tidur" role="img" aria-label="Lama tidur ${t.seminggu.length} malam terakhir">${t.seminggu.map((x) => `<div>${n(x.menit / 60, 1)}<i class="${x.menit < 360 ? 'kurang' : ''}" style="height:${(x.menit / maks) * 88}px"></i>${HARI[new Date(x.tanggal + 'T12:00:00').getDay()]}</div>`).join('')}</div><p class="kecil redup">Rata-rata ${jamMenit(Math.round(rata))} semalam.</p>` : ''}`);
}
const latihan = buatLatihan({
  d: $('#latihan'), keadaan: () => K, lakukan, n, esc, jumlah, beres: gerakBeres, berwaktu, kabari, isiBasket: lembarBasket, selesai: () => { if (K?.profil) gambar(); },
  isiHasil: (g, ke, hasil) => {
    hasilUbah = { gerak: g.id, ke, hasil, langkah: g.satuan === 'km' ? 0.1 : g.satuan === 'detik' ? 5 : 1 };
    lembarHasil(g.ujian ? g.nama : `${g.nama}, set ${ke + 1}`, g.ujian ? `Lawanmu sanggup ${n(g.total, 1)} ${g.satuan}. Berapa hasilmu?` : `Targetnya ${n(g.set[ke].target, 1)} ${g.satuan}. Berapa yang selesai?`, false);
  },
});
const AKSI = {
  ...latihan.aksi,
  'lat-buka': () => { hentikanHitung(); latihan.aksi['lat-buka'](); },
  bulan: (d) => { bulan += Number(d.d); gambar(); },
  hari: (d) => lembarHari(d.h),
  grafik: (d) => lembarGrafik(d.id),
  bunyi: () => { aturBunyi(!bunyiNyala()); bunyi('quest'); gambar(); },
  pengingat: lembarPengingat,
  'ingat-terpasang': () => { ingatTerpasang(); gambar(); },
  'berkas-kalender': () => {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([berkasKalender(jamPengingat())], { type: 'text/calendar' })); a.download = 'latihan-bangkit.ics';
    document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 60_000);
    ingatTerpasang(); gambar();
    kabari('Filenya ada di folder Download. Buka dengan aplikasi kalendermu.');
  },
  tab: (d) => { tab = d.ke; history.replaceState(null, '', '#' + tab); gambar(); $('#isi').focus({ preventScroll: true }); },
  segarkan,
  wujud: () => {
    const lain = wujudKini() === 'ungu' ? 'biru' : 'ungu';
    if (K.wujud.terbuka) localStorage.setItem(SIMPAN + '-wujud', lain);
    else cobaWujud = lain === 'ungu' ? 'ungu' : null;
    pakaiWujud();
    gambar();
    scrollTo({ top: 0, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  },
  tutup: tutupLembar,
  'tutup-naik': () => $('#naik').close(),
  lewati: () => { hentikanHitung(); if (lewatSelesai) { const s = lewatSelesai; lewatSelesai = null; s(); } },
  'ubah-profil': () => bukaLembar('Profil dan jadwal', formProfil(K.profil)),

  tambahan: (d) => { hentikanHitung(); return lakukan('quest/tambahan', { aksi: d.x, jenis: d.j }); },
  'tambahan-mulai': () => { const t = K.tambahan.diambil; hitungMundur(t.menit * 60, t.nama, 'Batal', () => lakukan('quest/tambahan', { aksi: 'selesai' })); },
  basket: lembarBasket,
  'basket-menit': (d) => {
    menitBasket = d.m ? Number(d.m) : Math.min(300, Math.max(5, menitBasket + Number(d.d)));
    $('output', lembar).textContent = menitBasket;
    $('#kkal-basket').textContent = kkalBasket();
  },
  'simpan-basket': async () => { if (await lakukan('quest/basket', { menit: menitBasket })) { tutupLembar(); if (latihan.terbuka) latihan.sesudahSet(); } },
  'hapus-basket': async () => { if (await lakukan('quest/basket', { menit: null })) tutupLembar(); },
  set: async (d) => {
    if (d.g === 'basket') return lembarBasket();
    const g = K.quest.gerak.find((x) => x.id === d.g), i = Number(d.i), s = g.set[i];
    if (g.ujian) {
      const isi = () => { hasilUbah = { gerak: g.id, ke: i, hasil: s.hasil ?? g.total, langkah: g.satuan === 'km' ? 0.1 : 1 }; lembarHasil(g.nama, `Lawanmu sanggup ${n(g.total, 1)} ${g.satuan}. Berapa hasilmu?`, s.hasil !== null); };
      if (s.hasil !== null || g.satuan === 'km') isi();
      else hitungMundur(K.ujian.menit * 60, g.nama, 'Selesai', isi, true);
      return;
    }
    if (s.hasil === null) {
      const catat = async () => {
        if (!await lakukan('quest/set', { gerak: g.id, ke: i, hasil: s.target })) return;
        const lagi = K.quest.gerak.find((x) => x.id === d.g).set.some((x) => x.hasil === null);
        if (g.satuan !== 'km' && lagi) istirahat();
      };
      if (berwaktu(g)) hitungMundur(s.target * (g.satuan === 'menit' ? 60 : 1), g.nama, 'Batal', catat);
      else await catat();
      return;
    }
    const langkah = g.satuan === 'km' ? 0.1 : g.satuan === 'detik' ? 5 : 1;
    hasilUbah = { gerak: g.id, ke: i, hasil: s.hasil, langkah };
    lembarHasil(`${g.nama}, set ${i + 1}`, `Targetnya ${n(s.target, 1)} ${g.satuan}. Berapa yang selesai?`, true);
  },
  hasil: (d) => {
    hasilUbah.hasil = Math.max(0, Math.round((hasilUbah.hasil + Number(d.d) * hasilUbah.langkah) * 10) / 10);
    $('output', lembar).textContent = n(hasilUbah.hasil, 1);
  },
  'simpan-set': async () => { const { langkah, ...isi } = hasilUbah; if (await lakukan('quest/set', isi)) { tutupLembar(); if (latihan.terbuka) latihan.sesudahSet(); } },
  'batal-set': async () => { const { langkah, ...isi } = hasilUbah; if (await lakukan('quest/set', { ...isi, hasil: null })) tutupLembar(); },
  tidur: lembarTidur,
  izin: () => lembarIzin(K.hari),
  'izin-lalu': () => {
    const h = hariBolos();
    if (h.length === 1) return lembarIzin(h[0]);
    bukaLembar('Hari yang mana?', `<ul class="daftar">${h.map((t) => `<li><button class="baris" data-a="pilih-izin" data-h="${t}"><span>${tgl(t, { weekday: 'long', day: 'numeric', month: 'long' })}</span></button></li>`).join('')}</ul>`);
  },
  'pilih-izin': (d) => lembarIzin(d.h),
  'beri-izin': async (d) => { if (await lakukan('quest/izin', { tanggal: d.h, alasan: d.r })) tutupLembar(); },
  'batal-izin': () => lakukan('quest/batal-izin', {}),
  ujian: async () => { if (await lakukan('ujian/mulai', {})) scrollTo(0, 0); },
  'batal-ujian': () => lakukan('ujian/batal', {}),
  akhiri: () => bukaLembar('Bagaimana rasanya?', `<p class="redup" style="margin-bottom:14px">${K.quest.beres ? 'Jawabanmu menentukan porsi berikutnya.' : 'Belum semuanya selesai. Yang sudah tetap dihitung, tetapi hari ini tidak dianggap tuntas.'}</p>
    <ul class="daftar">${[['ringan', 'Ringan', 'Masih sanggup banyak lagi'], ['pas', 'Pas', 'Capek, tapi gerakannya tetap rapi'], ['berat', 'Berat', 'Hampir tidak selesai'], ['nyeri', 'Ada yang nyeri', 'Sendi atau otot terasa sakit, bukan sekadar pegal']]
    .map(([k, t, s]) => `<li><button class="baris" data-a="rasa" data-r="${k}"><span>${t}<small>${s}</small></span></button></li>`).join('')}</ul>`),
  rasa: async (d) => { if (await lakukan('quest/akhiri', { rasa: d.r })) { hentikanHitung(); tutupLembar(); if (K.quest.ujian) scrollTo(0, 0); } },

  'foto-contoh': async (d) => { if (await lakukan('makan/baru', { foto: d.k })) tutupLembar(); },
  'foto-makan': (d) => (DEMO ? bukaLembar('Pilih foto contoh', DEMO.pilihanMakan()) : pilihFoto(d.dari, async (f) => { await kirim('makan/baru', { foto: f }); sesudahCatat(); })),
  'tulis-makan': () => { bukaLembar('Tulis makanan', '<form id="tulis"><label class="medan"><span>Apa yang kamu makan?</span><textarea name="teks" maxlength="300" placeholder="Contoh: nasi goreng telur sepiring dan es teh manis"></textarea></label><button class="tombol utama penuh">Hitung kalorinya</button></form>'); $('textarea', lembar).focus(); },
  'buka-makan': (d) => lembarMakan(Number(d.id)),
  'makan-lagi': (d) => lakukan('makan/lagi', { id: Number(d.id) }),
  jenis: async (d) => { if (await lakukan('makan/ubah', { id: Number(d.id), jenis: d.j })) lembarUlang(Number(d.id)); },
  kali: async (d) => {
    const id = Number(d.id), m = K.makan.find((x) => x.id === id);
    const item = m.item.map((i, ke) => ({ ke, kali: i.kali }));
    const i = item[Number(d.ke)];
    // di bawah 1 berubah per seperempat, di atasnya per setengah
    i.kali = Number(d.d) > 0 ? i.kali + (i.kali < 1 ? 0.25 : 0.5) : i.kali - (i.kali <= 1 ? 0.25 : 0.5);
    const sisa = item.filter((x) => x.kali >= 0.25);
    if (!sisa.length) return kabari('Ini bagian terakhir. Pakai Hapus kalau tidak jadi dimakan.');
    if (await lakukan('makan/ubah', { id, item: sisa })) lembarUlang(id);
  },
  'hapus-makan': async (d) => { if (await lakukan('makan/hapus', { id: Number(d.id) })) { tutupLembar(); kabari('Catatan makan dihapus.'); } },

  timbang: () => bukaLembar('Catat berat', `<form id="timbang" novalidate>${medanAngka('kg', 'Berat hari ini (kg)', K.profil.berat, '0.1', 'Paling ajek ditimbang pagi, sebelum sarapan.')}<button class="tombol utama penuh">Simpan berat</button></form>`),
  cek: lembarCek,
  'foto-cek': (d, tombol) => {
    if (!DEMO) return pilihFoto('galeri', async (f) => AKSI.fotoCek(d, tombol, f, `data:image/jpeg;base64,${f}`));
    const f = DEMO.fotoTubuh(d.s, K);
    return AKSI.fotoCek(d, tombol, f, alamatFoto(f));
  },
  fotoCek: (d, tombol, f, alamat) => {
    foto[d.s] = f;
    tombol.classList.add('ada');
    tombol.style.backgroundImage = `url(${alamat})`;
    tombol.setAttribute('aria-label', `Ganti foto ${d.s}`);
  },
  'buka-cek': (d) => {
    const id = Number(d.id), kini = cekDibuka ?? K.cek.at(-1).id;
    cekDibuka = kini === id ? -1 : id;
    gambar();
  },
  tanya: (d) => lembarTanya(d.j, Number(d.id)),
  // tidak ditunggu: menu Bagikan bisa lama terbuka, dan tombol lain harus tetap bisa dipakai
  'ke-claude': () => { if (bahan) HP.bagikan(bahan).then((ok) => { if (!ok) kabari('HP ini tidak bisa membagikannya langsung. Pakai cara di "Claude tidak ada di daftar?".'); }); },
  'salin-tanya': async () => { if (bahan) kabari(await HP.salin(bahan.teks) ? 'Pertanyaan disalin.' : 'Pertanyaannya tidak bisa disalin.'); },
  'unduh-foto': () => { if (bahan?.berkas) { HP.unduhFoto(bahan.berkas); kabari('Foto disimpan di folder Download.'); } },
  tempel: async (d, tombol) => {
    const teks = await HP.tempel();
    if (teks?.trim() && await jawabTanya(d.j, Number(d.id), teks)) return;
    $('#jawab', lembar).hidden = false;          // tanpa izin papan klip, tempel dengan tangan
    tombol.hidden = true;
    $('#jawab textarea', lembar).focus();
  },
  pasang: async () => { await HP.pasang(); gambar(); },
  cadangkan: async () => { try { await HP.cadangkan(); await segarkan(); kabari('Cadangan ada di folder Download. Salin juga ke Google Drive supaya aman kalau HP hilang.'); } catch (e) { console.error(e); kabari('Cadangannya gagal dibuat. Periksa sisa memori HP.'); } },
  pulihkan: () => {
    if (!K.profil) return $('#cadangan').click();
    bukaLembar('Pulihkan dari cadangan?', '<p style="margin-bottom:18px">Semua data di HP ini diganti dengan isi file cadangan.</p><div class="deret"><button class="tombol sunyi" data-a="tutup">Batal</button><button class="tombol bahaya" data-a="pilih-cadangan">Pilih file</button></div>');
  },
  'pilih-cadangan': () => $('#cadangan').click(),
  'ulang-cek': (d) => lakukan('cek/ulang', { id: Number(d.id) }),
  'hapus-cek': (d) => bukaLembar('Hapus pemeriksaan?', `<p style="margin-bottom:18px">Foto dan hasil perbandingannya terhapus permanen, dan 60 EXP-nya ikut hilang.</p><div class="deret"><button class="tombol sunyi" data-a="tutup">Batal</button><button class="tombol bahaya" data-a="ya-hapus-cek" data-id="${Number(d.id)}">Hapus pemeriksaan</button></div>`),
  'ya-hapus-cek': async (d) => { if (await lakukan('cek/hapus', { id: Number(d.id) })) { cekDibuka = null; tutupLembar(); } },
  sisi: (d) => { sisi = d.s; bandingDari = null; gambar(); },
  banding: (d) => { bandingDari = Number(d.id); gambar(); },
};
/** Di HP catatan baru langsung dilanjutkan ke Claude. */
function sesudahCatat() {
  const m = K.makan.at(-1);
  if (m?.status === 'menunggu') lembarTanya('makan', m.id); else tutupLembar();
}
if (HP) document.addEventListener('bangkit-pasang', () => { if (K?.profil) gambar(); });
if (HP) $('#cadangan').addEventListener('change', async (e) => {
  const f = e.target.files[0];
  e.target.value = '';
  if (f) try { await HP.pulihkan(f); } catch (g) { kabari(g.message); }
});
/** Menggambar ulang lembar makanan tanpa melompat ke atas dan tanpa kehilangan tulisan atau fokus. */
function lembarUlang(id) {
  const y = lembar.scrollTop, teks = $('textarea', lembar)?.value, f = document.activeElement?.dataset ?? {};
  lembarMakan(id);
  lembar.scrollTop = y;
  if (teks !== undefined && $('textarea', lembar)) $('textarea', lembar).value = teks;
  const cari = f.a === 'kali' ? `[data-a=kali][data-ke="${f.ke}"][data-d="${f.d}"]` : f.a === 'jenis' ? `[data-j="${f.j}"]` : null;
  if (cari) $(cari, lembar)?.focus({ preventScroll: true });
}

let sibuk = false;
document.addEventListener('click', async (e) => {
  const t = e.target.closest('[data-a]');
  if (!t || sibuk) return;
  sibuk = true;                 // ketukan ganda jangan sampai mencatat dua kali
  try { await AKSI[t.dataset.a]?.(t.dataset, t); } finally { sibuk = false; }
});
document.addEventListener('input', (e) => {
  if (e.target.matches('.banding input')) e.target.parentElement.style.setProperty('--x', e.target.value + '%');
});
document.addEventListener('change', (e) => {
  if (e.target.name === 'tujuan') $('#m-target').hidden = e.target.value === 'jaga';
});
document.addEventListener('visibilitychange', () => { if (!document.hidden) segarkan(); });

segarkan();
