// Badan Tsumii di dunianya. Bentuk dan warnanya dari model tsumii.glb, yang dibuat dengan Blender oleh alat/model/buat_tsumii.py;
// di sini tiap bagiannya digantungkan ke sendinya, lalu digerakkan. Mukanya dilukis ke kanvas supaya rautnya bisa berganti.
import * as T from "../pustaka/three.js";
import { W, benda, bola, cap, kelompok, kotak, lengkung, putaran, taruh } from "./gambar.js";
import { HelaiModel } from "./rambut.js";
const { PI, sin, cos, abs, max, min, exp, hypot } = Math;
const jepit = (x, a, b) => min(b, max(a, x)), halus = (x) => { x = jepit(x, 0, 1); return x * x * (3 - 2 * x); };
const LEHER = 1.16, GAUN = [[.84, .02], [.79, .3], [.69, .56], [.55, .84], [.4, 1.06], [.3, 1.16]], TINTA = "#1d1522";
// Jari-jari bajunya pada ketinggian y, supaya tangannya tidak masuk ke dalam
const jariGaun = (y) => { const i = GAUN.findIndex(([, b]) => b >= y); if (i <= 0) return i ? .3 : .84; const [a, p] = GAUN[i - 1], [b, q] = GAUN[i]; return a + (b - a) * (y - p) / (q - p); };

// Selembar kulit tipis di depan muka, tempat mata dan mulutnya dilukis
function tambalanMuka(kepala) {
  const g = kepala.clone(), p = g.attributes.position, n = g.attributes.normal, idx = [], uv = new Float32Array(p.count * 2);
  for (let i = 0; i < p.count; i++) { uv[i * 2] = p.getX(i) / 1.2 + .5; uv[i * 2 + 1] = p.getY(i) / 1.2 + .5; p.setXYZ(i, p.getX(i) + n.getX(i) * .006, p.getY(i) + n.getY(i) * .006, p.getZ(i) + n.getZ(i) * .006); }
  for (let i = 0; i < g.index.count; i += 3) { const t = [0, 1, 2].map((k) => g.index.getX(i + k)); if (t.every((k) => p.getZ(k) > .05)) idx.push(...t); }
  g.setIndex(idx); g.setAttribute("uv", new T.BufferAttribute(uv, 2)); return g;
}

// Kelopak: tinggi kelopak atas di sisi hidung dan di sisi luar (0 = terbuka penuh, 1 = tertutup). Alis: tingginya di atas mata, di sisi hidung dan di sisi luar.
// Sisanya: mulut, rona, lirik (arah pandang), kilau, air mata. kiri dan kanan: yang berbeda di satu sisi saja. Kedua matanya harus sama bentuk dan besarnya; yang boleh berbeda alisnya, kecuali saat mengedip.
const RAUT = {
  netral: { k: [.08, .08], m: "datar" }, senyum: { mata: "^", m: "kucing", rona: 1.2 }, kesal: { k: [.42, .1], m: "cemberut", rona: 1.1 }, malu: { k: [.2, .32], m: "gelombang", rona: 1.8, samping: 1 },
  kaget: { k: [.0, .0], besar: 1.1, m: "o" }, tertawa: { mata: "><", m: "lebar", rona: 1.2 }, khawatir: { k: [.04, .32], m: "cemberut", alis: [25, 11] }, ngantuk: { k: [.5, .52], m: "datar" }, elus: { mata: "u", m: "kucing", rona: 1.6 }, pusing: { mata: "@", m: "gelombang" },
  suka: { k: [0, .04], besar: 1.06, kilau: "bulat", m: "tawa", rona: 1.8 }, jahil: { k: [.42, .24], m: "seringai", rona: 1.1, lirik: [7, 0], kiri: { alis: [14, 24] }, kanan: { alis: [20, 31] } },
  bangga: { mata: "u", m: "puas", rona: 1.3, alis: [6, 20] }, cemberut: { k: [.34, .12], m: "manyun", rona: 2.1, gembung: 1, alis: [9, 19], lirik: [-8, 3] }, kagum: { k: [0, 0], besar: 1.12, kilau: "bintang", m: "wah", rona: 1.4 },
  penasaran: { k: [.05, .05], besar: 1.04, m: "mungil", kiri: { alis: [17, 19] }, kanan: { alis: [27, 26] } }, bosan: { k: [.56, .54], m: "garis", lirik: [9, 3], rona: .6 }, sinis: { k: [.5, .4], m: "miring", lirik: [-15, 1], alis: [10, 16], rona: .7 },
  sedih: { k: [.06, .36], m: "gemetar", alis: [30, 12], kilau: "air", rona: 1.1 }, panik: { mata: "o", m: "kacau", alis: [32, 16], keringat: 1 }, kedip: { k: [.04, .04], m: "seringai", rona: 1.3, kanan: { mata: "^" } }, melet: { mata: "><", m: "lidah", rona: 1.2 },
  bengong: { mata: ".", m: "mungil", rona: .5 }, lega: { mata: "u", m: "lengkung", rona: 1.4, alis: [24, 18] },
};
// Badannya ikut bicara: tambahan sikap untuk tiap raut selagi dia berdiri diam. Lengan (al, ar ke depan; bl, br ke samping) diganti, sisanya ditambahkan.
const GAYA_RAUT = {
  suka: (t) => ({ al: -1.25, ar: -1.25, bl: -.32, br: -.32, kz: .1 * sin(t * 3), miringB: .04 * sin(t * 3) }), jahil: (t) => ({ al: -1.15, ar: -1.15, bl: -.38 + .05 * sin(t * 9), br: -.38 - .05 * sin(t * 9), bungkuk: .1, kz: .13, kx: .05 }),
  bangga: () => ({ al: -.2, ar: -.2, bl: .62, br: .62, kx: -.17, bungkuk: -.07 }), cemberut: () => ({ al: -.2, ar: -.2, bl: .5, br: .5, ky: .42, kx: .04 }), kagum: (t) => ({ al: -1.45, ar: -1.45, bl: -.28, br: -.28, kx: -.13, y: .03 * abs(sin(t * 5)) }),
  penasaran: () => ({ ar: -1.75, br: -.3, kz: .2, bungkuk: .12 }), bosan: (t) => ({ kz: .16, kx: .12, bungkuk: .1 + .02 * sin(t), al: -.15, ar: -.15, bl: .06, br: .06 }), sinis: () => ({ ky: -.5, kx: -.05, bl: .5, br: .5, al: -.3, ar: -.3 }),
  sedih: (t) => ({ kx: .24, bungkuk: .14, al: -.85, ar: -.85, bl: -.3, br: -.3, y: .008 * sin(t * 11) }), panik: (t) => ({ al: -.5, ar: -.5, bl: 1.35 + .4 * sin(t * 17), br: 1.35 - .4 * sin(t * 17), miringB: .05 * sin(t * 17), kz: .04 * sin(t * 21) }),
  kedip: () => ({ ar: -.7, br: 1.75, kz: -.17, miringB: -.05 }), melet: () => ({ bungkuk: .16, kx: -.12, al: .25, ar: .25, bl: .5, br: .5 }), bengong: () => ({ al: -.1, ar: -.1, bl: .04, br: .04, kz: .06 }), lega: (t) => ({ kx: .06 + .04 * sin(t * 1.6), bungkuk: .05, al: -1.2, ar: -.4, bl: -.4 }),
};
const MX = 82, MY = 304;
// Bulu mata: [ke samping, ke bawah, tebal], dalam satuan setengah lebar mata, dari ujung di sisi hidung ke ujung luar
const BULU = [[-1.3, .84, .12], [-.95, .42, .3], [-.45, .16, .4], [.1, .08, .42], [.7, .2, .42], [1.3, .5, .4], [1.8, .86, .37], [2.15, 1.18, .34]];
const lurus = (t, n = 6) => { const o = [], a = (i) => t[jepit(i, 0, t.length - 1)]; for (let i = 0; i < t.length - 1; i++) for (let j = 0; j < n; j++) { const u = j / n, [p, q, r, s] = [a(i - 1), a(i), a(i + 1), a(i + 2)]; o.push(q.map((_, k) => .5 * (2 * q[k] + (r[k] - p[k]) * u + (2 * p[k] - 5 * q[k] + 4 * r[k] - s[k]) * u * u + (3 * q[k] - p[k] - 3 * r[k] + s[k]) * u ** 3))); } o.push(t.at(-1)); return o; };

class Muka {
  constructor() {
    this.c = document.createElement("canvas"); this.c.width = this.c.height = 1024; this.x = this.c.getContext("2d"); this.x.scale(2, 2); this.x.lineCap = this.x.lineJoin = "round";
    this.tekstur = new T.CanvasTexture(this.c); this.tekstur.colorSpace = T.SRGBColorSpace; this.tekstur.anisotropy = 8; this.kunci = "";
  }
  // Garis mulus tanpa goyangan: mukanya harus lembut, beda dari benda-benda di dunianya
  garis(titik, tebal, warna = TINTA) { const x = this.x; x.strokeStyle = warna; x.lineWidth = tebal; x.beginPath(); lurus(titik).forEach(([a, b], i) => i ? x.lineTo(a, b) : x.moveTo(a, b)); x.stroke(); }
  bintang(cx, cy, j, warna) { const x = this.x; x.fillStyle = warna; x.beginPath(); for (let i = 0; i < 10; i++) { const a = -PI / 2 + i * PI / 5, q = i % 2 ? j * .46 : j; x.lineTo(cx + cos(a) * q, cy + sin(a) * q); } x.closePath(); x.fill(); }
  bulat(cx, cy, a, b, warna) { const x = this.x; x.fillStyle = warna; x.beginPath(); x.ellipse(cx, cy, a, b, 0, 0, 2 * PI); x.fill(); }
  tetes(cx, cy, j) { const x = this.x; x.beginPath(); x.moveTo(cx, cy - j * 1.7); x.bezierCurveTo(cx + j * .5, cy - j * .7, cx + j, cy - j * .3, cx + j, cy + j * .25); x.arc(cx, cy + j * .25, j, 0, PI); x.bezierCurveTo(cx - j, cy - j * .3, cx - j * .5, cy - j * .7, cx, cy - j * 1.7); x.closePath(); x.fillStyle = "#a9d8f0"; x.fill(); x.strokeStyle = "#4f86a8"; x.lineWidth = 3; x.stroke(); }
  mata(s, dasar, pejam, lx, ly) {
    const r = { ...dasar, ...(s < 0 ? dasar.kiri : dasar.kanan) }; if (r.lirik) { lx += r.lirik[0]; ly += r.lirik[1]; }
    const x = this.x, cx = 256 + s * MX + lx, cy = MY + ly, b = r.besar ?? 1, w = 33 * b, t = 43 * b;
    if (r.alis) { const [p, q] = r.alis, ax = 256 + s * MX + lx * .5, ay = MY + ly * .5 - 43; this.garis([[ax - s * 16, ay - p], [ax + s * 4, ay - (p + q) / 2 - 3], [ax + s * 23, ay - q]], 5.5); }
    if (r.mata === "^") return this.garis(lengkung(cx, cy + 14, 27, -PI * .95, -PI * .05, 12, 25), 9.5);
    if (r.mata === "u" || pejam > .6) return this.garis([...lengkung(cx, cy + 6, 29, PI * .05, PI * .95, 12, 17)], 9.5);
    if (r.mata === "><") { this.garis([[cx + s * 21, cy - 18], [cx - s * 17, cy + 2]], 9.5); return this.garis([[cx - s * 17, cy + 2], [cx + s * 21, cy + 20]], 9.5); }
    if (r.mata === "@") return this.garis(Array.from({ length: 28 }, (_, i) => [cx + cos(i * .6) * (3 + i * .85), cy + sin(i * .6) * (3 + i * .85)]), 5);
    if (r.mata === ".") return this.bulat(cx, cy + 4, 9, 11, TINTA);
    if (r.mata === "o") { this.bulat(cx, cy, 31, 34, "#ffffff"); this.garis(lengkung(cx, cy, 31, 0, 2 * PI, 24, 34), 6); return this.bulat(cx, cy + 2, 7, 8, TINTA); }
    // mata hitam penuh: sisinya lurus, bawahnya membulat, atasnya mengikuti lengkung bulu mata
    const k = r.k.map((v) => v + (1 - v) * pejam), dalam = cy - t + 2 * t * k[0], luar = cy - t + 2 * t * k[1], landai = 1 - .55 * halus((k[0] + k[1] - .2) / .9);
    const bulu = lurus(BULU.map(([a, d, l]) => [cx + s * a * w, dalam + (luar - dalam) * (jepit(a, -1.3, 1.5) + 1) / 2 + d * w * landai, l * w]));
    x.save(); x.beginPath(); bulu.forEach(([a, c], i) => i ? x.lineTo(a, c) : x.moveTo(a, c)); x.lineTo(cx + s * 3 * w, cy + 2 * t); x.lineTo(cx - s * 3 * w, cy + 2 * t); x.closePath(); x.clip();
    x.fillStyle = TINTA; x.beginPath(); x.moveTo(cx - w, cy - 2 * t); x.lineTo(cx - w * .98, cy - t * .1); x.bezierCurveTo(cx - w * .94, cy + t * .62, cx - w * .56, cy + t, cx, cy + t); x.bezierCurveTo(cx + w * .56, cy + t, cx + w * .94, cy + t * .62, cx + w * .98, cy - t * .1); x.lineTo(cx + w, cy - 2 * t); x.closePath(); x.fill(); x.restore();
    const tepi = bulu.map(([a, c, l], i) => { const [p, q] = [bulu[max(0, i - 1)], bulu[min(bulu.length - 1, i + 1)]], dx = q[0] - p[0], dy = q[1] - p[1], z = hypot(dx, dy) || 1; return [a, c, -dy / z * l / 2, dx / z * l / 2]; });
    x.beginPath(); tepi.forEach(([a, c, n, m], i) => i ? x.lineTo(a + n, c + m) : x.moveTo(a + n, c + m)); for (const [a, c, n, m] of tepi.reverse()) x.lineTo(a - n, c - m); x.closePath(); x.fillStyle = x.strokeStyle = TINTA; x.fill(); x.lineWidth = 2; x.stroke();
    if (r.kilau === "bintang") this.bintang(cx, cy + 5, 23, "#ffe27a");
    if (r.kilau === "bulat") { this.bulat(cx - 9, cy - 9, 10, 12, "#fff"); this.bulat(cx + 11, cy + 17, 5.5, 6.5, "#fff"); }
    if (r.kilau === "air") { this.bulat(cx - 8, cy - 3, 7, 8, "#fff"); this.bulat(cx, cy + 27, 19, 9, "#a9d8f0"); if (s > 0) this.tetes(cx + 24, cy + 62, 10); }
  }
  mulutnya(r, buka, lx, ly) {
    const x = this.x, cx = 256 + lx * .7, cy = 364 + ly * .7, isi = (w, t, dy = 0) => { x.fillStyle = "#b8485a"; x.strokeStyle = TINTA; x.lineWidth = 4; x.beginPath(); x.ellipse(cx, cy + dy, w, t, 0, 0, 2 * PI); x.fill(); x.stroke(); };
    if (buka > .08) return isi(10 + 6 * buka, 4 + 15 * buka, 2);
    if (r.m === "o") return isi(8, 11);
    if (r.m === "mungil") return isi(5, 5.5, 2);
    if (r.m === "wah") return isi(14, 17, 4);
    if (r.m === "tawa") { x.fillStyle = "#b8485a"; x.strokeStyle = TINTA; x.lineWidth = 4.5; x.beginPath(); x.moveTo(cx - 15, cy - 6); x.quadraticCurveTo(cx, cy - 1, cx + 15, cy - 6); x.bezierCurveTo(cx + 13, cy + 10, cx + 7, cy + 16, cx, cy + 16); x.bezierCurveTo(cx - 7, cy + 16, cx - 13, cy + 10, cx - 15, cy - 6); x.closePath(); x.fill(); return x.stroke(); }
    if (r.m === "kacau") { x.fillStyle = "#b8485a"; x.strokeStyle = TINTA; x.lineWidth = 4.5; x.beginPath(); [[-24, 0], [-16, -7], [-8, 0], [0, -7], [8, 0], [16, -7], [24, 0], [21, 15], [12, 10], [4, 17], [-4, 10], [-12, 17], [-21, 13]].forEach(([a, b], i) => i ? x.lineTo(cx + a, cy + b) : x.moveTo(cx + a, cy + b)); x.closePath(); x.fill(); return x.stroke(); }
    if (r.m === "seringai") { x.fillStyle = "#fff"; x.strokeStyle = TINTA; x.lineWidth = 3; x.beginPath(); x.moveTo(cx + 7, cy + 5); x.lineTo(cx + 11, cy + 14); x.lineTo(cx + 16, cy + 1); x.closePath(); x.fill(); x.stroke(); return this.garis([[cx - 17, cy + 1], [cx - 6, cy + 7], [cx + 8, cy + 5], [cx + 19, cy - 4], [cx + 23, cy - 11]], 5.5); }
    if (r.m === "lidah") { x.fillStyle = "#f08a93"; x.strokeStyle = TINTA; x.lineWidth = 4; x.beginPath(); x.moveTo(cx - 11, cy + 1); x.bezierCurveTo(cx - 15, cy + 34, cx + 15, cy + 34, cx + 11, cy + 1); x.closePath(); x.fill(); x.stroke(); this.garis([[cx, cy + 6], [cx, cy + 16]], 3, "#b8485a"); return this.garis([[cx - 18, cy - 4], [cx - 8, cy + 2], [cx, cy + 2], [cx + 8, cy + 2], [cx + 18, cy - 4]], 5); }
    if (r.m === "lebar") { x.fillStyle = "#b8485a"; x.strokeStyle = TINTA; x.lineWidth = 4.5; x.beginPath(); x.moveTo(cx - 23, cy - 9); x.quadraticCurveTo(cx, cy - 4, cx + 23, cy - 9); x.bezierCurveTo(cx + 20, cy + 12, cx + 11, cy + 22, cx, cy + 22); x.bezierCurveTo(cx - 11, cy + 22, cx - 20, cy + 12, cx - 23, cy - 9); x.closePath(); x.fill(); return x.stroke(); }
    const g = { datar: [[cx - 7, cy + 1], [cx, cy], [cx + 7, cy]], cemberut: lengkung(cx, cy + 8, 13, -PI * .85, -PI * .15, 8, 9), kucing: [...lengkung(cx - 9, cy - 3, 9, PI * .95, PI * .05, 7, 8), ...lengkung(cx + 9, cy - 3, 9, PI * .95, PI * .05, 7, 8)], gelombang: Array.from({ length: 13 }, (_, i) => [cx - 18 + i * 3, cy + 3.5 * sin(i * 1.15)]),
      garis: [[cx - 14, cy + 2], [cx, cy + 2], [cx + 14, cy + 2]], miring: [[cx - 13, cy + 7], [cx - 3, cy + 1], [cx + 11, cy + 2]], lengkung: lengkung(cx, cy - 6, 13, PI * .88, PI * .12, 8, 11), puas: [...lengkung(cx - 11, cy - 5, 11, PI * 1.02, PI * .05, 7, 11), ...lengkung(cx + 11, cy - 5, 11, PI * .95, -PI * .02, 7, 11)],
      manyun: [[cx - 8, cy + 6], [cx - 5, cy - 2], [cx, cy + 1], [cx + 5, cy - 2], [cx + 8, cy + 6]], gemetar: Array.from({ length: 13 }, (_, i) => [cx - 15 + i * 2.5, cy + 6 - 7 * sin(i / 12 * PI) + 1.8 * sin(i * 1.9)]) }[r.m];
    this.garis(g, 5);
  }
  lukis(raut, pejam, mulut, lx, ly) {
    const kunci = [raut, pejam.toFixed(1), mulut.toFixed(1), lx.toFixed(0), ly.toFixed(0)].join();
    if (kunci === this.kunci) return;
    this.kunci = kunci; const x = this.x, r = RAUT[raut] ?? RAUT.netral, a = lx * 2.4 + (r.samping ? 11 : 0), b = ly * 2.2 + (r.samping ? 5 : 0); x.clearRect(0, 0, 512, 512);
    for (const s of [-1, 1]) {
      // pipi: lingkaran persik yang tepinya memudar
      const cx = 256 + s * 131 + a * .5, cy = 359 + b * .5, kuat = r.rona ?? .8, j = 33 + 3 * kuat, q = min(.92, .5 + .24 * kuat), w = x.createRadialGradient(cx, cy, 0, cx, cy, j);
      for (const [d, p] of [[0, 1], [.55, .92], [.78, .5], [1, 0]]) w.addColorStop(d, `rgb(249 172 154 / ${q * p})`);
      x.fillStyle = w; x.beginPath(); x.arc(cx, cy, j, 0, 2 * PI); x.fill();
      if (kuat > 1.4) for (const q of [-11, 0, 11]) this.garis([[cx + q + 4, cy - 8], [cx + q - 4, cy + 8]], 3.5, "#ea7f7c");
      if (r.gembung) this.garis(lengkung(256 + s * 62 + a * .6, 372 + b * .6, 15, s > 0 ? PI * .35 : PI * .65, s > 0 ? -PI * .35 : PI * 1.35, 8, 17), 4, "#c77f78");
      this.mata(s, r, pejam, a, b);
    }
    if (r.keringat) this.tetes(256 + 158 + a * .4, 262, 12);
    this.mulutnya(r, mulut, a, b); this.tekstur.needsUpdate = true;
  }
}

export async function buatTubuh() {
  const { scene } = await new T.GLTFLoader().loadAsync(new URL("./tsumii.glb", import.meta.url).href), bagian = {};
  scene.traverse((o) => { if (o.isMesh) bagian[o.name] = o.geometry; });
  return new Tubuh(new Muka(), bagian);
}

class Tubuh {
  constructor(muka, bagian) {
    this.muka = muka; this.akar = new T.Group(); this.raut = "netral"; this.mulut = 0; this.lirik = [0, 0]; this.pejam = 0; this.kedip = 2; this.t = 0;
    this.n = {}; this.bawaan = {}; this.tanda = []; this.gepeng = [0, 0]; this.jatuhLalu = 0;
    this.badan = new T.Group(); this.akar.add(this.badan); this.balik = [new T.Matrix4(), new T.Matrix4()];
    const berambut = ["RambutKubah", "RambutBelakang", "Poni", "RambutKiri", "RambutKanan", "Mencuat"].map((n) => bagian[n]); for (const g of berambut) { g.setAttribute("asal", g.attributes.position.clone()); for (const a of [g.attributes.position, g.attributes.normal]) a.setUsage(T.DynamicDrawUsage); }
    const b = (g, w, o = {}) => benda(g, w, { goyang: .12, garis: 1.5, tinta: 0x33284d, ...o }), m = (nama, { lain, ...o } = {}) => b(bagian[nama], 0xffffff, { lain: { lukis: true, ...lain }, ...o }), RB = { garis: .8, tinta: 0x574887, lain: { lukis: "rambut" } };      // garis rambutnya tipis dan senada
    this.gaun = kelompok(m("Rok"), m("Jaket", { lain: { side: T.DoubleSide } }), m("Keliman", { lain: { side: T.DoubleSide } }), m("Kemeja", { garis: 0, lain: { side: T.DoubleSide } }), m("Dasi", { garis: 1.2 })); this.badan.add(this.gaun);
    this.atas = kelompok(m("Syal")); this.badan.add(this.atas);
    this.lengan = [-1, 1].map(() => { const g = kelompok(m("Tangan", { lain: { lukis: "kulit" } }), m("Manset")); this.atas.add(g); return g; });
    // kepala dan rambutnya; tiap helai bergerak sendiri (rambut.js)
    this.leher = taruh(new T.Group(), 0, LEHER - .02); this.atas.add(this.leher);
    this.kepala = taruh(new T.Group(), 0, .49); this.leher.add(this.kepala); const k = this.kepala;
    this.bahanMuka = new T.MeshBasicMaterial({ map: muka.tekstur, transparent: true, polygonOffset: true, polygonOffsetFactor: -2, depthWrite: false });
    k.add(m("Kepala", { garis: .6, tinta: 0xa98a94, lain: { lukis: "kulit" } }), new T.Mesh(tambalanMuka(bagian.Kepala), this.bahanMuka), m("RambutKubah", RB));
    k.add(...["RambutBelakang", "Poni", "RambutKiri", "RambutKanan"].map((n) => m(n, RB)), taruh(m("Mencuat", RB), 0, .63));
    if (bagian.Pita) k.add(m("Pita", { garis: 1.2 }));
    this.rambut = new HelaiModel([{ g: bagian.RambutBelakang }, { g: bagian.Poni, lentur: .55 }, { g: bagian.RambutKiri }, { g: bagian.RambutKanan }, { g: bagian.Mencuat, y: .63 }], (y) => y > LEHER ? 0 : jariGaun(max(.02, y)), LEHER + .47);
    k.traverse((o) => { if (o.isMesh && berambut.includes(o.geometry)) o.frustumCulled = false; });
    k.add(taruh(m("Jepit", { garis: 1.2 }), .44, .31, .575, -.32, .68, .32), taruh(m("Bunga", { garis: 1.2 }), .665, .18, .38, -.1, 1.0, .1)); this.barang_barang(b);
    this.bayang = new T.Mesh(new T.CircleGeometry(1, 28), new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { pekat: { value: .2 } }, vertexShader: "varying vec2 v; void main(){ v = uv - .5; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }", fragmentShader: "varying vec2 v; uniform float pekat; void main(){ gl_FragColor = vec4(.17, .15, .2, pekat * smoothstep(.5, .3, length(v))); }" })); this.bayang.rotation.x = -PI / 2;
    this.akar.traverse((o) => { if (o.isMesh) o.receiveShadow = false; });
  }

  barang_barang(b) {
    const di = (nama, g, x, y, z, rx = 0, ry = 0) => { taruh(g, x, y, z, rx, ry); g.visible = false; g.scale.setScalar(.01); this.bawaan[nama] = g; this.atas.add(g); };
    const halaman = (k) => taruh(b(kotak(.3, .025, .38), W.kemeja, { garis: 1.2, sudut: 50 }), .15 * k, .03, 0, 0, 0, .22 * k), sampul = (k) => taruh(b(kotak(.33, .025, .42), W.toska, { garis: 1.6 }), .16 * k, 0, 0, 0, 0, .22 * k);
    di("buku", kelompok(sampul(-1), sampul(1), halaman(-1), halaman(1)), 0, .66, 1.0, .75);
    di("cangkir", kelompok(b(putaran([[0, 0], [.1, 0], [.15, .17], [.12, .17], [.09, .04], [0, .04]], 9), W.kemeja, { garis: 1.6 }), taruh(b(new T.TorusGeometry(.055, .018, 5, 8), W.kemeja, { garis: 1.2 }), .17, .09)), 0, .64, 1.0);
    const kucing = kelompok(b(bola(.2, 1, .9, .8, 8), W.kemeja), taruh(b(bola(.17, 1.1, .9, .9, 8), W.kemeja), 0, .22, .04));
    for (const k of [-1, 1]) kucing.add(taruh(b(new T.ConeGeometry(.06, .11, 4), W.kemeja, { garis: 1.4 }), .11 * k, .37, .03, 0, 0, -.25 * k), taruh(b(bola(.022, 1, 1, 1, 6), 0x2a2430, { garis: 0 }), .06 * k, .24, .19));
    di("boneka", kucing, 0, .55, .98);
    // pensilnya: sebesar tangannya, dipegang di tangan kanan
    const pensil = kelompok(taruh(b(new T.CylinderGeometry(.06, .06, .62, 6), 0xe6ae2b, { garis: 1.4, sudut: 50 }), 0, .1), taruh(b(new T.ConeGeometry(.06, .15, 6), 0xf3dcb8, { garis: 1.2 }), 0, -.285, 0, PI), taruh(b(new T.ConeGeometry(.024, .06, 6), 0x2a2430, { garis: 0 }), 0, -.335, 0, PI), taruh(b(new T.CylinderGeometry(.063, .063, .1, 6), W.merah, { garis: 1.2 }), 0, .44));
    taruh(pensil, .02, -.02, .13, -.75, 0, .35); pensil.visible = false; pensil.scale.setScalar(.01); this.bawaan.pensil = pensil; this.lengan[1].add(pensil);
  }

  muncul(teks, warna, lama = 1.6) {
    if (this.tanda.some((x) => x.teks === teks && x.t < .5)) return;
    const s = cap(teks); this.akar.add(s); this.tanda.push({ s, teks, t: 0, lama, sisi: this.tanda.length % 2 ? -1 : 1 });
  }

  // d: Laku. Semua sudut dihaluskan, jadi ganti kegiatan tidak pernah patah.
  langkah(d, dt, kamera) {
    this.t += dt; const t = this.t, n = this.n, jalan = jepit(d.laju / 1.9, 0, 1), lari = jepit((d.laju - 2.2) / 2, 0, 1), f = d.fase, u = d.t - d.gerak_sejak, tidur = d.lelap;
    const s = { y: 0, bungkuk: .02 * sin(t * 2.1), miringB: 0, kx: .02 * sin(t * .9), ky: 0, kz: .02 * sin(t * .7), al: -.5, ar: -.5, bl: .16 + .05 * sin(t * 2.1), br: .16 + .05 * sin(t * 2.1 + .5), ayun: 0, putar: 0, pj: 1, pk: 1, maju: 0, pendek: 0 };
    let barang = null, raut = this.raut, pose = d.tujuan || d.loncat ? "berdiri" : d.pose;
    if (d.laju > .1 && pose === "berdiri") {
      const a = (.62 + .4 * lari) * jalan; s.al = -a * 1.05 * sin(f); s.ar = a * 1.05 * sin(f); s.bl = s.br = .2 + .35 * lari;
      s.y = abs(sin(f)) * (.07 + .09 * lari) * jalan; s.miringB = .085 * sin(f) * jalan; s.bungkuk = .05 + .2 * lari; s.kz -= .05 * sin(f);
    } else if (pose === "duduk") {
      s.pendek = .3; s.bungkuk = -.03; s.al = s.ar = -.75; s.bl = s.br = -.12; barang = { buku: "buku", teh: "cangkir", boneka: "boneka" }[d.kegiatan] ?? null;
      const w = (d.t % 8) - 5;
      if (barang === "buku") { s.kx = .28; s.ky = .1 * sin(t * .8); s.al = s.ar = -1.0 } else if (barang === "cangkir") { const m = halus(w / .5) * (1 - halus((w - 1.8) / .5)); s.al = s.ar = -.95 - .55 * m; s.kx = -.12 * m; this.angkat = m; }
      else if (barang === "boneka") { s.kx = .22; s.kz = .1 * sin(t * 1.4); }
    } else if (pose === "rebah") { s.pendek = .36; s.maju = -1.35; s.al = s.ar = -.9; s.bl = s.br = -.15; s.kx = tidur ? .5 + .03 * sin(t * 1.3) : -.05; s.kz = tidur ? .16 : .08 * sin(t * .6); s.miringB = tidur ? .07 : 0; }
    else if (pose === "ayun") { s.pendek = .22; s.ayun = .5 * sin(d.t * 1.9) * halus((d.t - (d.sampai - d.lama)) / 3); s.al = s.ar = -2.45; s.bl = s.br = .1; }
    else if (pose === "jongkok") { s.pendek = .3; s.bungkuk = .4; s.kx = .02 + .05 * sin(t * 1.1); s.kz = .12 * sin(t * .8); s.al = -.7; s.ar = -.9 - .15 * sin(t * 2.2); }
    else if (pose === "gambar") { const q = t * 7.5, tinggi = jepit((d.benda?.maju ?? 0) * (d.benda?.rancangan.tinggi ?? 1) / 2.6, 0, 1), jeda = halus(sin(t * .55) * 5 - 3.6); barang = "pensil"; s.pendek = .2 * (1 - tinggi) * (1 - jeda); s.bungkuk = .24 * (1 - tinggi) + .04; s.ar = -1.25 - .75 * tinggi + .2 * sin(q) * (1 - jeda); s.br = .05 + .34 * sin(q * .53) * (1 - jeda); s.pj = 1.28; s.al = -.55; s.kx = .1 - .3 * tinggi; s.kz = .22 * jeda + .05 * sin(q * .5); s.miringB = .03 * sin(q * .5); }
    else if (pose === "sembunyi") { s.pendek = .24; s.bungkuk = .2; s.kz = .28 * halus(sin(t * .7) * 2); s.al = s.ar = -.9; }
    else if (pose === "ngambek") { s.pendek = .32; s.al = s.ar = -1.0; s.bl = s.br = -.3; s.bungkuk = .16; s.kx = .16; if (raut === "netral") raut = "kesal"; }
    else if (pose === "goyang") { s.kz = .13 * sin(t * 4.2); s.miringB = .07 * sin(t * 4.2); s.y = abs(sin(t * 4.2)) * .045; s.bl = s.br = .4 + .15 * sin(t * 4.2); if (raut === "netral") raut = "senyum"; }
    else if (pose === "intip") { s.bungkuk = .3; s.kx = -.2; s.al = s.ar = -1.25; s.maju = .1; }
    else if (pose === "dongak") { s.kx = -.42; s.bl = s.br = .3; s.al = s.ar = -.2; if (raut === "netral") raut = "senyum"; }
    else if (pose === "kantuk") { const m = halus((d.t - (d.sampai - d.lama)) / 4); s.kx = m * (.62 + .07 * sin(t * 1.2)); s.bungkuk = .2 * m; s.kz = .1 * sin(t * .6); s.miringB = .05 * sin(t * .6); }
    else if (pose === "putar") { s.putar = halus((d.t - (d.sampai - d.lama)) / 1.6) * 4 * PI; s.bl = s.br = 1.15; s.y = .05 * abs(sin(t * 7)); if (raut === "netral") raut = "senyum"; }
    else if (pose === "regang") { const m = halus((d.t - (d.sampai - d.lama)) / .6) * (1 - halus((d.t - d.sampai + .6) / .5)); s.bl = s.br = .16 + 2.4 * m; s.pj = s.pk = 1 + .45 * m; s.bungkuk = -.16 * m; s.kx = -.2 * m; }
    if (!barang && d.kantong) { barang = d.kantong; if (pose === "berdiri") { s.al = s.ar = -.95; s.bl = s.br = -.1; } }        // dipeluk sampai kembali ke tempatnya
    const atas = d.y - (d.alas ?? 0); if (["gambar", "hapus"].includes(d.kegiatan) && !barang) barang = "pensil";
    if (d.loncat || atas > .05) { s.bl = s.br = 1.15; }
    // isyarat singkat dan perasaan di atasnya
    const naik = d.gerak ? halus(u / .22) : 0;
    if (d.gerak === "putar") s.putar = halus(u / 1.1) * 2 * PI;
    else if (d.gerak === "regang") { const m = naik * (1 - halus((u - 1.9) / .5)); s.bl = s.br = .16 + 2.4 * m; s.pj = s.pk = 1 + .45 * m; s.bungkuk = -.16 * m; s.kx = -.2 * m; }
    else if (d.gerak === "angguk") s.kx += .26 * abs(sin(u * 5.2));
    else if (d.gerak === "geleng") s.ky += .42 * sin(u * 9) * (1 - u / 1.5);
    else if (d.gerak === "miring") s.kz += .34 * naik * (1 - halus((u - 1.6) / .4));
    else if (d.gerak === "lambai") { s.br = 1.95 + .32 * sin(u * 11); s.ar = -.4; s.pj = 1.42; s.kz -= .16; s.miringB = -.1; }
    else if (d.gerak === "tunjuk") { s.ar = -1.5; s.br = .12; s.pj = 1.3; s.bungkuk += .06; }
    else if (d.gerak === "hentak") { s.y = .1 * abs(sin(u * 17)); s.miringB = .07 * sin(u * 17); s.bl = s.br = .55; s.kx += .1; }
    else if (d.gerak === "sembunyi_muka") { s.al = s.ar = -2.15; s.bl = s.br = -.5; s.pj = s.pk = 1.18; s.kx += .2; s.kz += .07 * sin(u * 9); }
    else if (d.gerak === "sentuh") { const m = naik * (1 - halus((u - 1.4) / .4)); s.ar = -1.45 * m; s.br = -.1; s.pj = 1 + .5 * m; s.bungkuk = .2 * m; s.maju = .16 * m; s.kx -= .1 * m; }
    else if (d.gerak === "mundur") { s.bungkuk = -.16; s.al = s.ar = -.9; s.bl = s.br = .4; s.y = .12 * abs(sin(u * 8)); }
    else if (d.gerak === "mengintip") { const m = naik * (1 - halus((u - 1.7) / .5)); s.miringB = .34 * m; s.kz = .3 * m; s.bungkuk = .12 * m; }
    else if (d.gerak === "bersin") { const m = u < .75 ? halus(u / .7) : 0, b = u >= .75 ? exp(-(u - .75) * 5) : 0; s.kx = -.42 * m + .6 * b; s.bungkuk = -.12 * m + .3 * b; s.al = s.ar = -.5 - 1.3 * m; raut = u < .75 ? "khawatir" : "kaget"; }
    else if (!barang && pose === "berdiri" && !d.laju) {
      const g = GAYA_RAUT[raut]; if (g) for (const [k, v] of Object.entries(g(t))) s[k] = ["al", "ar", "bl", "br"].includes(k) ? v : s[k] + v;
      if (raut === "kesal") { s.bl = s.br = .5; s.kx += .07; s.bungkuk += .05; } else if (raut === "malu") { s.al = s.ar = -.75; s.bl = s.br = -.3; s.kx += .13; s.ky += .38; }
      else if (raut === "tertawa") { s.y += .05 * abs(sin(t * 9)); s.kx -= .1; } else if (raut === "khawatir") { s.al = s.ar = -.85; s.bl = s.br = -.25; s.kz += .1; } else if (raut === "ngantuk") s.kx += .17 + .05 * sin(t);
    }
    if (d.dengar && !tidur) s.kz += .13;
    // menengok ke kamu, sejauh lehernya sanggup
    if (kamera && !tidur && !["buku", "teropong", "kolam", "tengok", "cari", "langit", "ngambek", "gambar", "hapus", "tonton"].includes(d.kegiatan) || d.bicara && kamera) {
      const a = Math.atan2(kamera.x - d.x, kamera.z - d.z), b = ((((a - d.arah + PI) % (2 * PI)) + 2 * PI) % (2 * PI)) - PI;
      if (abs(b) < 2.1 && d.laju < 2.5) { s.ky += jepit(b, -.85, .85) * (d.bicara ? 1 : .7) * (d.rajuk > 1 ? .45 : 1); s.kx -= .1; }
    } else if (d.kegiatan === "tonton" && d.papan && !d.tujuan && d.rajuk < 2) { s.ky += -d.sisi * .35; s.kx -= .05; }        // ke kertasnya
    for (const [k, v] of Object.entries(s)) n[k] = k === "putar" ? v : (n[k] ?? v) + (v - (n[k] ?? v)) * (1 - exp(-dt * (["al", "ar", "y", "ayun"].includes(k) && d.laju > .1 || k === "ayun" ? 26 : 9)));
    // mendarat: badannya memendek sebentar
    if (this.jatuhLalu > .02 && atas <= 0) this.gepeng[1] = 2.6;
    this.jatuhLalu = atas; this.gepeng[1] += (-this.gepeng[0] * 260 - this.gepeng[1] * 17) * dt; this.gepeng[0] = jepit(this.gepeng[0] + this.gepeng[1] * dt, -.14, .2);
    const e = this.gepeng[0];
    this.akar.position.set(d.x, d.y, d.z); this.akar.rotation.y = d.arah + n.putar;
    this.badan.scale.set(1 + e * .6, 1 - e, 1 + e * .6);
    this.badan.position.set(0, n.y + (abs(n.bungkuk) + abs(n.miringB)) * .3, n.maju); this.badan.rotation.set(n.bungkuk * .55, 0, n.miringB);
    const c = n.pendek; this.gaun.scale.set(1 + c * .42, 1 - c, 1 + c * .42); this.atas.position.y = -LEHER * c; this.leher.rotation.set(n.kx + n.bungkuk * .2, n.ky, n.kz);
    // tangannya melayang, tapi tidak pernah masuk ke bajunya
    for (const [i, a, b, l] of [[0, n.al, n.bl, n.pk], [1, n.ar, n.br, n.pj]]) {
      const s = i ? 1 : -1, r = .72 * l, q = b + .3; let x = s * (.4 + r * sin(q)), y = -r * cos(q) * cos(a), z = -r * cos(q) * sin(a); y += 1.02;
      const luar = jariGaun(jepit((y - LEHER * c) / (1 - c), .02, LEHER)) * (1 + c * .42) + .1, j = hypot(x, z) || 1; if (y < 1.3 && j < luar) { x *= luar / j; z *= luar / j; }
      this.lengan[i].position.set(x, y, z); this.lengan[i].rotation.set(a, 0, s * min(q, 2.4));
    }
    // rambutnya menyusul gerak kepala, dan tertahan baju yang memendek saat dia duduk
    this.kepala.updateWorldMatrix(true, false); const [Mi, Bi] = this.balik, M = this.kepala.matrixWorld, B = this.badan.matrixWorld; Mi.copy(M).invert(); Bi.copy(B).invert();
    this.rambut.langkah(dt, M.elements, Mi.elements, B.elements, Bi.elements, (y) => { const h = y / (1 - c); return h > LEHER ? 0 : jariGaun(max(.02, h)) * (1 + c * .42); });
    // yang dipegangnya
    for (const [k, g] of Object.entries(this.bawaan)) { const v = g.scale.x + ((k === barang ? 1 : .01) - g.scale.x) * (1 - exp(-dt * 11)); g.scale.setScalar(v); g.visible = v > .03; }
    this.bawaan.cangkir.position.set(0, .62 + .52 * (barang === "cangkir" ? this.angkat ?? 0 : 0), 1.0 - .2 * (this.angkat ?? 0));
    // muka
    if ((this.kedip -= dt) < -.13) this.kedip = Math.random() < .15 ? .16 : 1.8 + Math.random() * 3.2;
    const mata = tidur ? 1 : this.kedip < 0 ? 1 : 0; this.pejam += (mata - this.pejam) * (1 - exp(-dt * (tidur ? 4 : 32)));
    if (raut !== this.rautKini && !tidur) this.pejam = max(this.pejam, .95);       // orang berkedip saat raut mukanya berganti
    if (tidur && !["ngantuk"].includes(raut)) raut = "ngantuk";
    const lx = jepit(this.lirik[0] * 5 + (d.kegiatan === "buku" && pose === "duduk" ? 4 * sin(t * 1.6) : 0), -7, 7), ly = jepit(this.lirik[1] * 3 + (["buku", "kolam", "tengok", "cari"].includes(d.kegiatan) && !d.tujuan ? 5 : 0), -4, 6);
    this.muka.lukis(raut, this.pejam, this.mulut, lx, ly); this.rautKini = raut;
    for (const x of [...this.tanda]) {
      x.t += dt; const m = halus(x.t / .18), h = 1 - halus((x.t - x.lama + .35) / .35);
      x.s.material.opacity = h; x.s.scale.setScalar(.6 * (m + .25 * sin(min(1, x.t / .3) * PI))); x.s.position.set(x.sisi * 1.0, 2.12 + .22 * x.t - d.y * .2 + n.y - n.pendek * LEHER, .3);
      x.s.position.applyAxisAngle(new T.Vector3(0, 1, 0), kamera ? Math.atan2(kamera.x - d.x, kamera.z - d.z) - d.arah : 0);
      if (x.t > x.lama) { this.akar.remove(x.s); x.s.material.dispose(); this.tanda.splice(this.tanda.indexOf(x), 1); }
    }
    this.bayang.position.set(d.x + sin(d.arah) * n.maju, .025 + (d.alas ?? 0), d.z + cos(d.arah) * n.maju); this.bayang.scale.setScalar(1.12 * (1 + n.pendek * .4) * (1 - .3 * jepit(atas, 0, 1))); this.bayang.material.uniforms.pekat.value = .2 * (1 - .6 * jepit(atas, 0, 1));
  }

  get puncak() { return this.akar.localToWorld(new T.Vector3(0, 2.7 + (this.n.y ?? 0) - (this.n.pendek ?? 0) * LEHER, 0)); }
}
