// Bidang tak terlihat di dunianya, tempat KAMU menggambar: berdiri tegak di atas tanah, atau rebah di tanah. Tsumii bisa ikut menggores di sini.
// Goresannya disimpan satu per satu; begitu selesai, server menjadikannya benda (saga/bangunan.py) dan buatan.js yang memberinya tebal.
import * as T from "../pustaka/three.js";
import { K, benda, cahaya, kotak, taruh } from "./gambar.js";
import { WARNA as KODE } from "./buatan.js";

const L = 1120, H = 840, { PI, sin, cos, hypot, max, min } = Math;
export const UKURAN = { tegak: [5.6, 4.2], datar: [7.2, 5.4] };          // lebar dan tinggi bidangnya di dunia
export const WARNA = Object.fromEntries(Object.entries({ gelap: "Hitam", merah: "Merah", jingga: "Oranye", kuning: "Kuning", hijau: "Hijau", biru: "Biru", ungu: "Ungu", jambu: "Merah muda", coklat: "Cokelat", putih: "Putih" }).map(([n, sebut]) => [n, [sebut, "#" + KODE[n].toString(16).padStart(6, "0")]]));
export const TEBAL = { halus: ["Garis tipis", 9], sedang: ["Garis sedang", 18], tebal: ["Garis tebal", 40] };

// Yang bisa digoreskan Tsumii: garis-garis di kotak -.5 sampai .5 (y ke bawah). [titik, warna lain atau null, tidak diwarnai?]
const lingkar = (x, y, r, n = 22, ry = r, a = 0, b = 2 * PI) => Array.from({ length: n + 1 }, (_, i) => { const q = a + (b - a) * i / n; return [x + cos(q) * r, y + sin(q) * ry]; });
const bintang = (n, a, b) => Array.from({ length: n * 2 + 1 }, (_, i) => { const r = i % 2 ? b : a, q = i / n * PI; return [sin(q) * r, -cos(q) * r]; });
const CORETAN = {
  matahari: [[lingkar(0, 0, .24)], ...Array.from({ length: 8 }, (_, i) => { const a = i / 8 * 2 * PI; return [[[cos(a) * .33, sin(a) * .33], [cos(a) * .5, sin(a) * .5]]]; })],
  awan: [[[[-.4, .16], [-.5, .02], [-.4, -.1], [-.28, -.1], [-.2, -.24], [-.02, -.28], [.12, -.16], [.28, -.18], [.4, -.06], [.5, .04], [.42, .16], [0, .19], [-.4, .16]]]],
  bintang: [[bintang(5, .5, .21)]], hati: [[Array.from({ length: 29 }, (_, i) => { const a = i / 28 * 2 * PI; return [sin(a) ** 3 * .5, -(13 * cos(a) - 5 * cos(2 * a) - 2 * cos(3 * a) - cos(4 * a)) / 33]; })]],
  bulan: [[[...lingkar(0, 0, .5, 16, .5, .6, 2 * PI - .6), ...lingkar(.2, 0, .36, 12, .36, 2 * PI - .9, .9)]]],
  bunga: [[[[0, .5], [.02, .25], [0, 0]], "hijau"], ...[0, 1, 2, 3, 4].map((i) => [lingkar(sin(i * 1.257) * .17, -.17 - cos(i * 1.257) * .17, .13, 12)]), [lingkar(0, -.17, .1, 12), "kuning"]],
  rumput: [-.3, -.1, .1, .3].map((x, i) => [[[x, .5], [x + .03, .1], [x + (i % 2 ? .14 : -.1), -.2 - i % 3 * .08]]]),
  pohon: [[[[-.08, .5], [-.06, .05], [.06, .05], [.08, .5], [-.08, .5]], "coklat"], [lingkar(0, -.18, .34, 20, .3)]],
  kupu: [[lingkar(-.22, -.12, .22, 14, .2)], [lingkar(.22, -.12, .22, 14, .2)], [lingkar(-.17, .17, .15, 12, .15)], [lingkar(.17, .17, .15, 12, .15)], [[[0, -.3], [0, .32]], "gelap"], [[[0, -.28], [-.1, -.45]], "gelap"], [[[0, -.28], [.1, -.45]], "gelap"]],
  ikan: [[lingkar(-.08, 0, .34, 22, .2)], [[[.24, 0], [.5, -.2], [.44, 0], [.5, .2], [.24, 0]]], [[[-.27, -.05], [-.26, -.04]], "gelap"]],
  burung: [[[[-.5, -.12], [-.3, -.26], [-.12, -.18], [0, .06], [.12, -.18], [.3, -.26], [.5, -.12]], null, true]],
  rumah: [[[[-.36, .5], [-.36, -.02], [.36, -.02], [.36, .5], [-.36, .5]]], [[[-.48, 0], [0, -.46], [.48, 0], [-.48, 0]], "merah"], [[[-.09, .5], [-.09, .2], [.09, .2], [.09, .5], [-.09, .5]], "coklat"]],
  mata: [[lingkar(-.24, 0, .12, 12), "gelap"], [lingkar(.24, 0, .12, 12), "gelap"]], senyum: [[lingkar(0, -.12, .45, 14, .4, .3, PI - .3), null, true]],
  lingkaran: [[lingkar(0, 0, .5, 26)]], kotak: [[[[-.5, -.4], [.5, -.4], [.5, .4], [-.5, .4], [-.5, -.4]]]],
};

// Buang titik yang tidak mengubah bentuknya (Ramer-Douglas-Peucker).
function ringkas(p, e) {
  if (p.length < 3) return p; const [a, b] = [p[0], p.at(-1)], l = hypot(b[0] - a[0], b[1] - a[1]); let jauh = 0, di = 0;
  for (let i = 1; i < p.length - 1; i++) { const j = l < .001 ? hypot(p[i][0] - a[0], p[i][1] - a[1]) : Math.abs((b[0] - a[0]) * (a[1] - p[i][1]) - (a[0] - p[i][0]) * (b[1] - a[1])) / l; if (j > jauh) { jauh = j; di = i; } }
  return jauh <= e ? [a, b] : [...ringkas(p.slice(0, di + 1), e).slice(0, -1), ...ringkas(p.slice(di), e)];
}
const panjang = (t) => t.reduce((j, p, i) => j + (i ? hypot(p[0] - t[i - 1][0], p[1] - t[i - 1][1]) : 0), 0);

export class Bidang {
  constructor(adegan) {
    this.c = document.createElement("canvas"); this.c.width = L; this.c.height = H; this.x = this.c.getContext("2d"); this.x.lineCap = this.x.lineJoin = "round";
    this.peta = new T.CanvasTexture(this.c); this.peta.colorSpace = T.SRGBColorSpace; this.peta.anisotropy = 4;
    this.lembar = new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshBasicMaterial({ map: this.peta, transparent: true, depthWrite: false, side: T.DoubleSide })); this.lembar.renderOrder = 5;
    this.akar = new T.Group(); this.akar.visible = false; this.akar.add(this.lembar); adegan.add(this.akar);
    this.warna = "gelap"; this.tebal = "sedang"; this.isi = true; this.hapus = false; this.datar = false; this.goresan = []; this.riwayat = []; this.tamu = []; this.kini = null; this.baru = 0; this.aktif = false;
  }
  get ukuran() { return UKURAN[this.datar ? "datar" : "tegak"]; }
  get kosong() { return !this.goresan.length; }
  get dipakai() { return [...new Set(this.goresan.map((g) => g.warna))]; }

  buka({ x, z, arah }, datar) {
    this.datar = datar; const [l, t] = this.ukuran; this.lembar.scale.set(l, t, 1); this.lembar.rotation.x = datar ? -PI / 2 : 0; this.lembar.position.set(0, datar ? .05 : t / 2, 0);
    this.akar.position.set(x, 0, z); this.akar.rotation.y = arah; this.akar.visible = this.aktif = true; this.goresan = []; this.riwayat = []; this.tamu = []; this.kini = null; this.baru = 0; this.lukis();
  }
  tutup() { this.akar.visible = this.aktif = false; this.kini = null; this.tamu = []; }

  // Titik di bidang (piksel kanvas) yang ditunjuk sinar dari kamera, atau null.
  kena(sinar) { const q = this.aktif ? sinar.intersectObject(this.lembar, false)[0] : null; return q ? [q.uv.x * L, (1 - q.uv.y) * H, q] : null; }

  _ingat() { this.riwayat = [...this.riwayat, this.goresan].slice(-60); this.goresan = [...this.goresan]; }
  mulai(q) {
    if (this.hapus) return this._hapusDi(q); this._ingat();
    this.kini = { warna: this.warna, tebal: TEBAL[this.tebal][1], isi: false, titik: [[q[0], q[1]]] }; this.goresan.push(this.kini); this.baru += 12; this.ruas(this.kini, 0);
  }
  lanjut(q) {
    if (this.hapus) return this._hapusDi(q); const t = this.kini?.titik; if (!t) return; const [a, b] = t.at(-1), j = hypot(q[0] - a, q[1] - b); if (j < 3 || t.length > 1400) return;
    t.push([q[0], q[1]]); this.baru += j; this.ruas(this.kini, t.length - 1);
  }
  akhir() {
    const g = this.kini; this.kini = null; if (!g) return; const t = g.titik, a = t[0], b = t.at(-1), p = panjang(t);
    if (this.isi && t.length > 5 && p > 60 && hypot(a[0] - b[0], a[1] - b[1]) < max(26, p * .13)) { g.isi = true; t.push([a[0], a[1]]); this.lukis(); }        // bentuk yang tertutup diwarnai
  }
  _hapusDi([x, y]) {
    const kena = (g) => g.titik.some((p, i) => { const q = g.titik[i - 1] ?? p, dx = p[0] - q[0], dy = p[1] - q[1], l = dx * dx + dy * dy || 1, s = min(1, max(0, ((x - q[0]) * dx + (y - q[1]) * dy) / l)); return hypot(q[0] + dx * s - x, q[1] + dy * s - y) < g.tebal / 2 + 9; });
    const i = this.goresan.findLastIndex(kena); if (i < 0) return; this._ingat(); this.goresan.splice(i, 1); this.lukis();
  }
  urung() { if (!this.riwayat.length) return false; this.goresan = this.riwayat.pop(); this.kini = null; this.tamu = []; this.lukis(); return true; }

  ruas(g, i, x = this.x) {
    const t = g.titik, p = t[i], q = t[i - 1] ?? p, r = t[i - 2] ?? q; x.strokeStyle = WARNA[g.warna][1]; x.lineWidth = g.tebal; x.beginPath();
    x.moveTo((r[0] + q[0]) / 2, (r[1] + q[1]) / 2); x.quadraticCurveTo(q[0], q[1], (q[0] + p[0]) / 2, (q[1] + p[1]) / 2); x.lineTo(p[0] + .01, p[1]); x.stroke(); this.peta.needsUpdate = true;
  }
  _isi(x) {
    for (const g of this.goresan) { if (g.isi) { x.fillStyle = WARNA[g.warna][1]; x.beginPath(); g.titik.forEach(([a, b], i) => (i ? x.lineTo(a, b) : x.moveTo(a, b))); x.closePath(); x.fill(); } for (let i = 0; i < g.titik.length; i++) this.ruas(g, i, x); }
  }
  lukis() {          // garis putus-putus menandai batas bidangnya
    const { x } = this; x.clearRect(0, 0, L, H); x.save(); x.fillStyle = "rgba(255,254,250,.42)"; x.fillRect(0, 0, L, H); x.setLineDash([16, 13]); x.strokeStyle = "rgba(42,36,48,.5)"; x.lineWidth = 3.5; x.strokeRect(5, 5, L - 10, H - 10); x.restore(); this._isi(x); this.peta.needsUpdate = true;
  }

  // Goresan Tsumii: muncul pelan-pelan seperti digambar tangan. x, y, besar dalam persen lebar dan tinggi bidangnya.
  bertamu({ bentuk, x, y, besar, warna }) {
    const isi = CORETAN[bentuk]; if (!isi || !this.aktif) return false; const s = besar / 100 * L, cx = min(L - s * .5, max(s * .5, x / 100 * L)), cy = min(H - s * .5, max(s * .5, y / 100 * H)); this._ingat();
    for (const [titik, lain, terbuka] of isi) { const a = titik[0], b = titik.at(-1), tutup = !terbuka && titik.length > 4 && hypot(a[0] - b[0], a[1] - b[1]) < .02; this.tamu.push({ g: { warna: lain ?? warna, tebal: max(8, min(18, s * .05)), isi: false, titik: [] }, tutup, sumber: titik.map(([p, q]) => [cx + p * s, cy + q * s]) }); }
    return true;
  }
  // Ujung pensil Tsumii di dunia, atau null kalau dia tidak sedang menggores.
  langkah(dt) {
    this.lembar.material.color.copy(cahaya.value); let sisa = dt * 760; const u = this.tamu[0]; if (!u) return null;
    if (!this.goresan.includes(u.g)) this.goresan.push(u.g);
    while (sisa > 0 && u.sumber.length) { const p = u.g.titik.at(-1), q = u.sumber[0]; if (!p) { u.g.titik.push(u.sumber.shift()); continue; } const j = hypot(q[0] - p[0], q[1] - p[1]); if (j <= sisa) { u.g.titik.push(u.sumber.shift()); sisa -= j + 1; } else { u.g.titik.push([p[0] + (q[0] - p[0]) * sisa / j, p[1] + (q[1] - p[1]) * sisa / j]); sisa = 0; } this.ruas(u.g, u.g.titik.length - 1); }
    const [x, y] = u.g.titik.at(-1); if (!u.sumber.length) { u.g.isi = u.tutup; this.tamu.shift(); this.lukis(); } return this.lembar.localToWorld(new T.Vector3(x / L - .5, .5 - y / H, 0));
  }
  selesaikanTamu() { while (this.tamu.length) this.langkah(9); }

  foto() { const c = document.createElement("canvas"); c.width = 640; c.height = 480; const x = c.getContext("2d"); x.fillStyle = "#f4f2ea"; x.fillRect(0, 0, 640, 480); x.scale(640 / L, 480 / H); x.lineCap = x.lineJoin = "round"; this._isi(x); return c.toDataURL("image/jpeg", .82).split(",")[1]; }
  // Untuk server: satuan dunia, tanah di y = 0 (tegak) atau tengah bidang (datar).
  rancangan() { const [l, t] = this.ukuran; return this.goresan.filter((g) => g.titik.length).map((g) => ({ warna: g.warna, tebal: +(g.tebal / L * l).toFixed(3), isi: g.isi, titik: ringkas(g.titik, 1.3).map(([x, y]) => [+((x / L - .5) * l).toFixed(3), +((this.datar ? .5 - y / H : 1 - y / H) * t).toFixed(3)]) })); }
}

// Kuda-kuda dengan gambar dari versi sebelumnya, yang masih tersimpan di laptopnya.
export function kudaKuda(foto) {
  const o = { garis: 2.2, sudut: 52, goyang: .5 }, kayu = { ...o, lain: { coret: 0x94633d, rapat: 4 } }, akar = new T.Group(), m = new T.MeshBasicMaterial({ color: 0xffffff }), g = new Image();
  g.onload = () => { m.map = new T.CanvasTexture(g); m.map.colorSpace = T.SRGBColorSpace; m.map.needsUpdate = true; m.needsUpdate = true; }; g.src = "data:image/jpeg;base64," + foto;
  akar.add(taruh(new T.Mesh(new T.PlaneGeometry(3.2, 2.4), m), 0, 1.78, .075), taruh(benda(kotak(3.36, 2.56, .1), K.kertas, o), 0, 1.78, 0), taruh(benda(kotak(3.7, .12, .3), K.abu, kayu), 0, .44, .08),
    ...[-1, 1].map((s) => taruh(benda(kotak(.13, 3.35, .13), K.abu, kayu), s * 1.12, 1.62, -.12, 0, 0, s * .07)), taruh(benda(kotak(.13, 3.2, .13), K.abu, kayu), 0, 1.5, -.62, .3));
  akar.userData.cahaya = () => m.color.copy(cahaya.value); return akar;
}
