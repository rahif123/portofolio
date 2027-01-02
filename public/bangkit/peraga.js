// Sosok bayangan yang memperagakan tiap gerakan. Posenya ditulis sebagai letak pinggul, arah badan, tangan, dan kaki;
// siku dan lutut dihitung sendiri, jadi panjang lengan dan kakinya tidak pernah berubah.
const LANTAI = 130, BADAN = 44, LENGAN = 21, TUNGKAI = 27;
const rad = (d) => (d * Math.PI) / 180;
const ke = ([x, y], d, r) => [x + Math.cos(rad(d)) * r, y + Math.sin(rad(d)) * r];
const campur = (a, b, s) => (typeof a === 'number' ? a + (b - a) * s
  : Array.isArray(a) ? a.map((v, i) => campur(v, b[i], s))
    : Object.fromEntries(Object.keys(a).map((k) => [k, campur(a[k], b[k], s)])));
const halus = (s) => s * s * (3 - 2 * s);
const gelombang = (t) => (1 - Math.cos(t * 2 * Math.PI)) / 2;
/** Bolak-balik antara dua pose, dengan jeda sebentar di tiap ujungnya. */
const antara = (a, b) => (t) => {
  const s = t < 0.12 ? 0 : t < 0.45 ? halus((t - 0.12) / 0.33) : t < 0.6 ? 1 : t < 0.95 ? 1 - halus((t - 0.6) / 0.35) : 0;
  return campur(a, b, s);
};

/** Badan lurus dari tumpuan kaki sampai bahu, untuk push-up dan plank. */
const papan = (kaki, bahu, panjang) => {
  const d = (Math.atan2(bahu[1] - kaki[1], bahu[0] - kaki[0]) * 180) / Math.PI;
  return { p: ke(kaki, d, panjang), b: d };
};
const pushup = (tangan, naik, turun, kaki = [34, 122]) => {
  const pose = (bahu) => ({ ...papan(kaki, bahu, 53), t: tangan, k: kaki, f: 95 });
  return antara(pose(naik), pose(turun));
};
const lari = (ayun, tekuk, siku, miring, pantul) => (t) => {
  const kaki = (f) => ({ a: 90 - ayun * Math.sin(f), d: 53.5 - tekuk * Math.max(0, Math.cos(f)) ** 1.3 });
  const tangan = (f) => ({ a: 90 + ayun * 1.05 * Math.sin(f) - (siku ? 10 : 0), d: siku || 40 });
  const f = t * 2 * Math.PI, k = kaki(f), j = kaki(f + Math.PI);
  // pinggul mengikuti kaki yang sedang menapak, supaya telapaknya tidak tembus lantai
  const bawah = Math.max(Math.sin(rad(k.a)) * k.d, Math.sin(rad(j.a)) * j.d);
  const arah = (x) => 8 + (x.a - 90) * 0.55;
  return { p: [100, LANTAI - 4 - bawah - pantul * Math.abs(Math.sin(f))], b: -90 + miring, t: tangan(f), u: tangan(f + Math.PI), k, j, f: arah(k), fj: arah(j) };
};
const jalan = lari(24, 9, 0, 3, 0);
const telentang = { b: 180, f: -75 };

const GERAK = {
  push: [2800, pushup([126, 127], [121, 87], [129, 113])],
  sempit: [2800, pushup([118, 127], [119, 87], [127, 113])],
  lutut: [2800, (() => {
    const lutut = [58, 123], pose = (bahu) => ({ ...papan(lutut, bahu, TUNGKAI), t: [122, 127], k: [34, 112], f: 200 });
    return antara(pose([116, 85]), pose([123, 111]));
  })()],
  miring: [2800, pushup([139, 86], [113, 64], [124, 78], [44, 124]), '<path d="M131 90h40M139 90v40M166 90v40"/>'],
  pike: [3000, antara({ p: [86, 77], b: 27, t: [148, 127], k: [60, 124], f: 80 }, { p: [88, 78], b: 42, l: -8, t: [148, 127], k: [60, 124], f: 80 })],
  squat: [3000, antara({ p: [99, 73], b: -88, t: { a: 60, d: 40 }, k: [100, 126], f: 4 }, { p: [76, 101], b: -52, t: { a: 2, d: 41 }, k: [100, 126], f: 4 })],
  lunge: [3000, antara({ p: [98, 84], b: -90, t: { a: 62, d: 27 }, u: { a: 62, d: 27 }, k: [130, 126], j: [68, 123], f: 4, fj: 60 }, { p: [99, 101], b: -88, t: { a: 62, d: 27 }, u: { a: 62, d: 27 }, k: [130, 126], j: [60, 123], f: 4, fj: 75 })],
  jembatan: [2800, antara({ ...telentang, p: [104, 121], t: [101, 126], k: [138, 126], f: 4, sk: [1, 1] }, { ...telentang, b: 158, p: [101, 104], t: [101, 126], k: [138, 126], f: 4, sk: [1, 1] })],
  superman: [3000, antara({ p: [92, 121], b: -2, l: -14, t: { a: 4, d: 41.9 }, k: { a: 177, d: 53.9 }, f: 170 }, { p: [92, 120], b: -17, l: -26, t: { a: -20, d: 41.9 }, k: { a: 194, d: 53.9 }, f: 192 })],
  // dilihat dari atas
  salju: [3200, antara(
    { p: [100, 80], b: -90, w: 14, t: { a: 72, d: 41.9 }, u: { a: 108, d: 41.9 }, k: { a: 80, d: 53.9 }, j: { a: 100, d: 53.9 }, f: 80, fj: 100, sk: [1, -1] },
    { p: [100, 80], b: -90, w: 14, t: { a: -72, d: 41.9 }, u: { a: 252, d: 41.9 }, k: { a: 80, d: 53.9 }, j: { a: 100, d: 53.9 }, f: 80, fj: 100, sk: [1, -1] })],
  row: [2600, antara({ p: [82, 78], b: -24, t: { a: 92, d: 40 }, u: [112, 92], k: [90, 126], j: [98, 125], f: 4, fj: 4 }, { p: [82, 78], b: -26, t: { a: 128, d: 19 }, u: [112, 92], k: [90, 126], j: [98, 125], f: 4, fj: 4 }), '', 'beban'],
  pullup: [3200, antara({ p: [98, 91], b: -86, t: [104, 5], k: { a: 112, d: 42 }, f: 60 }, { p: [93, 55], b: -84, t: [104, 5], k: { a: 112, d: 42 }, f: 60 }), '<path d="M62 2h84M70 2v-14M138 2v-14"/>'],
  situp: [3000, antara({ ...telentang, p: [98, 121], t: { a: 322, d: 15 }, k: [136, 126], f: 4 }, { ...telentang, b: 282, p: [98, 121], t: { a: 424, d: 15 }, k: [136, 126], f: 4 })],
  plank: [3600, (t) => { const s = gelombang(t) * 1.4; return { ...papan([34, 122], [126, 104 - s], 53), t: [146, 127], k: [34, 122], f: 95 }; }],
  angkat: [3200, antara({ ...telentang, p: [92, 121], t: [89, 126], k: { a: -4, d: 53.9 }, sk: [1, 1] }, { ...telentang, p: [92, 121], t: [89, 126], k: { a: -86, d: 53.9 }, f: -150, sk: [1, 1] })],
  lari: [760, lari(40, 25, 27, 12, 4)],
  jalan: [1150, jalan],
  santai: [1350, jalan],
  penalti: [1150, jalan],
  regang: [4200, antara({ p: [100, 73], b: -90, t: { a: -84, d: 41.9 }, k: [100, 126], f: 4 }, { p: [88, 74], b: 34, l: 16, t: { a: 130, d: 39 }, k: [100, 126], f: 4 })],
  tinju: [1500, (t) => {
    const pukul = (x) => Math.max(0, Math.sin(x * 2 * Math.PI)) ** 2, a = pukul(t), b = pukul(t + 0.5), g = { a: 8, d: 17 }, h = { a: -6, d: 41.5 };
    return { p: [96 + 3 * a + 2 * b, 77 + 1.5 * Math.sin(t * 4 * Math.PI)], b: -84 + 5 * a + 3 * b, t: campur(g, h, a), u: campur(g, h, b), k: [82, 125], j: [116, 126], f: 10, fj: 4 };
  }],
  // mendribel: bola jatuh dari telapak, memantul di lantai, lalu kembali
  basket: [820, (t) => {
    const s = 1 - Math.abs(2 * t - 1), y = 87 + 35 * s ** 1.5;
    return { p: [92, 86 + gelombang(t) * 1.5], b: -74, t: [124, 75 + 4 * Math.sin(t * Math.PI * 2) ** 2 * (t < 0.5 ? 1 : 0.4)], u: { a: 50, d: 30 }, k: [78, 125], j: [108, 126], f: 8, fj: 4, bola: [127, y] };
  }],
  hangat: [1100, (t) => {
    const s = gelombang(t), a = 72 - 150 * s, k = 84 - 16 * s;
    return { p: [100, 74 + 4 * s * (1 - s) - 2 * s + (1 - Math.sin(rad(k))) * 53], b: -90, w: 14, t: { a, d: 41.6 }, u: { a: 180 - a, d: 41.6 }, k: { a: k, d: 53.9 }, j: { a: 180 - k, d: 53.9 }, f: 60, fj: 120, sk: [1, -1] };
  }],
};
/** Bagian tubuh yang bekerja, diberi warna. */
const SOROT = { push: 'dada lengan', squat: 'paha', tarik: 'dada lengan', situp: 'perut', lari: 'paha betis' };

// ---------- menggambar ----------

const f1 = (v) => v.toFixed(1);
/** Ruas yang mengecil dari satu ujung ke ujung lain. */
function ruas([x1, y1], r1, [x2, y2], r2) {
  const d = Math.hypot(x2 - x1, y2 - y1);
  if (d <= Math.abs(r1 - r2) + 0.01) return `M${f1(x1 - r1)} ${f1(y1)}a${r1} ${r1} 0 1 1 ${2 * r1} 0a${r1} ${r1} 0 1 1 ${-2 * r1} 0Z`;
  const t = Math.atan2(y2 - y1, x2 - x1), b = Math.acos((r1 - r2) / d);
  const di = (x, y, r, s) => `${f1(x + Math.cos(s) * r)} ${f1(y + Math.sin(s) * r)}`;
  return `M${di(x1, y1, r1, t + b)}A${r1} ${r1} 0 ${b < Math.PI / 2 ? 1 : 0} 1 ${di(x1, y1, r1, t - b)}L${di(x2, y2, r2, t - b)}A${r2} ${r2} 0 ${b > Math.PI / 2 ? 1 : 0} 1 ${di(x2, y2, r2, t + b)}Z`;
}
const ujung = (pangkal, t) => (Array.isArray(t) ? t : ke(pangkal, t.a, t.d));
/** Siku atau lutut: titik di antara pangkal dan ujung yang membuat kedua ruasnya tetap panjangnya. */
function sendi(a, u, panjang, arah) {
  const dx = u[0] - a[0], dy = u[1] - a[1], d = Math.min(Math.hypot(dx, dy) || 1, panjang * 2 - 0.05), s = d / (Math.hypot(dx, dy) || 1);
  const e = [a[0] + dx * s, a[1] + dy * s], h = Math.sqrt(panjang ** 2 - (d / 2) ** 2) * arah;
  return [[(a[0] + e[0]) / 2 + ((e[1] - a[1]) / d) * h, (a[1] + e[1]) / 2 - ((e[0] - a[0]) / d) * h], e];
}

function rangka(q) {
  const w = q.w ?? 0, bahu = ke(q.p, q.b, BADAN), sisi = q.b + 90;
  const geser = (p, n) => ke(p, sisi, n);
  const lengan = (t, n, arah) => {
    const a = geser(bahu, n), [s, e] = sendi(a, ujung(a, t), LENGAN, arah);
    return { lengan: ruas(a, 5.6, s, 4.4) + ruas(s, 4.4, e, 3), tangan: ruas(e, 3.4, e, 3.4), titik: e };
  };
  const tungkai = (k, n, arah) => {
    const a = geser(q.p, n * 0.5), [l, e] = sendi(a, ujung(a, k), TUNGKAI, 1);
    return { paha: ruas(a, 8, l, 5.6), betis: ruas(l, 5.6, e, 3.4) + ruas(e, 3.4, ke(e, arah, 9), 2.4) };
  };
  const jauh = (x, d) => (Array.isArray(x) ? [x[0] + d, x[1] - 1] : x);
  const tengah = ke(q.p, q.b, BADAN * 0.45), kepala = ke(ke(bahu, q.b, 4), q.b + (q.l ?? 0), 13), sk = q.sk ?? [-1, -1];
  const dada = w ? ruas(geser(bahu, w * 0.62), 8.5, geser(tengah, 2), 8) + ruas(geser(bahu, -w * 0.62), 8.5, geser(tengah, -2), 8) : ruas(tengah, 8.6, ke(bahu, q.b, -3), 10);
  return {
    lengan2: lengan(q.u ?? jauh(q.t, 5), -w, sk[1]), kaki2: tungkai(q.j ?? jauh(q.k, 4), -w, q.fj ?? q.f),
    badan: { dada: dada + ruas(bahu, 5, kepala, 5), perut: ruas(ke(q.p, q.b, 1), w ? 9 : 8, tengah, w ? 8.6 : 8.6), kepala: ruas(kepala, 9.2, kepala, 9.2) },
    mata: w ? null : ke(ke(kepala, q.b + (q.l ?? 0) + 90, 5), q.b, 1.5),
    kaki1: tungkai(q.k, w, q.f), lengan1: lengan(q.t, w, sk[0]),
  };
}

const LAPIS = [['lengan2', ['lengan', 'tangan']], ['kaki2', ['paha', 'betis']], ['badan', ['dada', 'perut', 'kepala']], ['kaki1', ['paha', 'betis']], ['lengan1', ['lengan', 'tangan']]];
const aktif = new Map();
const diam = matchMedia('(prefers-reduced-motion: reduce)');
let bingkai = 0;

function bangun(el) {
  const id = el.dataset.peraga, [lama, pose, benda = '', beban] = GERAK[id] ?? GERAK.regang;
  const rebah = pose(0).b > -40;
  const sorot = new Set((SOROT[el.dataset.pola] ?? '').split(' '));
  el.innerHTML = `<svg viewBox="${rebah && id !== 'row' ? '12 44 176 96' : '20 -18 160 156'}" aria-hidden="true">${id === 'salju' ? '<text x="100" y="-6" text-anchor="middle">Dilihat dari atas</text>' : '<path class="lantai" d="M0 131h200"/>'}<g class="benda">${benda}</g>${LAPIS.map(([l, isi]) => `<g class="${l.endsWith('2') && !pose(0).w ? 'jauh' : ''}"><path class="tepi"/>${isi.map((b) => `<path class="${sorot.has(b) ? 'sorot' : ''}"/>`).join('')}</g>`).join('')}<circle class="mata" r="1.5"/>${beban ? '<path class="beban"/>' : ''}${pose(0).bola ? '<circle class="bola" r="8"/>' : ''}</svg>`;
  const g = [...el.querySelectorAll('svg > g')].slice(1).map((x) => [...x.children]), mata = el.querySelector('.mata'), b = el.querySelector('.beban'), bola = el.querySelector('.bola');
  return { lama, gambar(t) {
    const q = pose(t), r = rangka(q);
    if (bola) { bola.setAttribute('cx', f1(q.bola[0])); bola.setAttribute('cy', f1(q.bola[1])); }
    LAPIS.forEach(([l, isi], i) => {
      const d = isi.map((x) => r[l][x]);
      g[i][0].setAttribute('d', d.join(''));
      d.forEach((x, n) => g[i][n + 1].setAttribute('d', x));
    });
    if (r.mata) { mata.setAttribute('cx', f1(r.mata[0])); mata.setAttribute('cy', f1(r.mata[1])); } else mata.setAttribute('r', 0);
    if (b) { const [x, y] = r.lengan1.titik; b.setAttribute('d', `M${f1(x - 11)} ${f1(y)}h22m-22 -5v10m22 0v-10m-26 2v6m30 0v-6`); }
  } };
}
function putar(kini) {
  for (const [el, s] of aktif) {
    if (!el.isConnected) { aktif.delete(el); continue; }
    if (el.offsetParent !== null || el.closest('dialog[open]')) s.gambar((kini % s.lama) / s.lama);
  }
  bingkai = aktif.size ? requestAnimationFrame(putar) : 0;
}

/** Untuk memeriksa pose dari luar. */
export const contoh = (el, t) => bangun(el).gambar(t);

/** Menghidupkan semua sosok di dalam elemen ini. Yang sudah dibuang dari halaman berhenti sendiri. */
export function hidupkan(akar) {
  for (const el of akar.querySelectorAll('[data-peraga]')) {
    if (el.firstChild) continue;
    const s = bangun(el);
    if (diam.matches) s.gambar(0.5); else { s.gambar(0); aktif.set(el, s); bingkai ||= requestAnimationFrame(putar); }
  }
}
export const PERAGA = Object.keys(GERAK);
