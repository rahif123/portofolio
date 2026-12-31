// Tempat tinggalnya, digambar di atas kertas: benda-benda abu-abu bergaris tinta, dan warna hanya dari krayon.
// Sengaja sederhana; benda baru tinggal ditambah di sini dan di laku.js.
import * as T from "../pustaka/three.js";
import { K, TINTA, bahan, benda as bendaDasar, bola, cahaya, goresan, kanvas, kelompok, kotak, lembar, lengkung, putaran, tabung, taruh, untai } from "./gambar.js";
import { Buatan, kocok, malam as gelapnya, waktu as jamnya } from "./buatan.js";
import { BARANG, BATU, PULAU, TEMPAT } from "./laku.js";
const { PI, sin, cos, abs, max, min, floor } = Math;
// Tempat kupu-kupu suka singgah: tutup teko, corong gramofon, puncak lentera, tumpukan buku, batu
const SINGGAH = [[7.5, 1.2, 3.55], [-5.3, .58, -4.6], [-3.6, 1.95, -7.2], [10.9, 1.95, 2.6], [-8.6, 1.95, 7.4], [5.2, 3.98, 9.0], [0, .5, 12.6], [-10.8, .55, 7.6]];
const benda = (g, w, o = {}) => bendaDasar(g, w, { garis: 2.2, sudut: 52, goyang: .5, ...o }), dua = { side: T.DoubleSide };

// langit atas, langit bawah, kertas di tanah, warna cahaya untuk bendanya
const SUASANA = { pagi: [0xfcf3e8, 0xf9f1e6, 0xf6eee3, 0xfff6ea], siang: [0xf7f6f0, 0xf5f4ee, 0xf3f2ec, 0xffffff], sore: [0xf9e5d2, 0xf8ecdc, 0xf4e8d8, 0xffefdf], malam: [0xa9aac6, 0xc3c3d8, 0xbdbdd2, 0xd2d2ea] };
export const waktu = (j) => j < 5 || j >= 18 ? "malam" : j < 9 ? "pagi" : j < 16 ? "siang" : "sore";

export class Tempat {
  constructor(adegan) {
    this.adegan = adegan; this.isi = new T.Group(); adegan.add(this.isi); this.t = 0; this.hujan = 0; this.tujuHujan = 0; this.pelangi = 0; this.gelap = 0; this.riak = []; this.w = null;
    this.warna = SUASANA.siang.map((x) => new T.Color(x));
    // Lampunya hanya menentukan mana yang teduh; warnanya diatur bahan kertasnya sendiri.
    this.matahari = new T.DirectionalLight(0xffffff, PI); this.matahari.position.set(-9, 17, 11); this.matahari.castShadow = true;
    const b = this.matahari.shadow; b.mapSize.set(1536, 1536); b.camera.left = b.camera.bottom = -16; b.camera.right = b.camera.top = 16; b.camera.far = 50; b.bias = -.0012; b.normalBias = .03;
    adegan.add(this.matahari);
    this.buatan = new Map(); this.pudar = []; this.langit(); this.tanah(); this.perabot(); this.kupu_kupu(); this.cuaca(); this.barang_barang();
  }

  langit() {
    this.bahanLangit = new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, uniforms: { atas: { value: new T.Color() }, bawah: { value: new T.Color() }, gelap: { value: 0 } },
      vertexShader: "varying vec3 v; void main(){ v = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }",
      fragmentShader: "varying vec3 v; uniform vec3 atas, bawah; uniform float gelap; void main(){ gl_FragColor = linearToOutputTexel(vec4(mix(bawah, atas, smoothstep(-.05, .5, normalize(v).y)) * (1. - gelap * .55), 1.)); }" });
    this.isi.add(Object.assign(new T.Mesh(new T.SphereGeometry(70, 24, 14), this.bahanLangit), { renderOrder: -9 }));
    // coretan di langit: awan dan matahari di siang hari, bulan dan bintang di malam hari
    const di = (l, t, lukis, besar, arah, tinggi) => { const s = new T.Sprite(new T.SpriteMaterial({ map: kanvas(l, t, lukis), transparent: true, opacity: 0, depthWrite: false })); s.scale.set(besar, besar * t / l, 1); s.position.set(sin(arah) * 60, tinggi, cos(arah) * 60); s.renderOrder = -8; this.isi.add(s); return s; };
    const awan = (x) => goresan(x, [...lengkung(90, 120, 42, PI * .75, PI * 1.55, 8), ...lengkung(165, 85, 55, PI * 1.1, PI * 1.9, 9), ...lengkung(250, 115, 42, PI * 1.35, PI * 2.3, 9), [160, 154], [62, 151]], 4, "#8f8c94", 2);
    this.siang = [di(340, 200, awan, 10, PI * .8, 9), di(340, 200, awan, 7, PI * 1.36, 12), di(340, 200, awan, 9, PI * .35, 10), di(340, 200, awan, 8, -PI * .12, 11), di(300, 300, (x) => { x.globalAlpha = .9; goresan(x, Array.from({ length: 60 }, (_, i) => [150 + cos(i * .7) * (6 + i * .8), 150 + sin(i * .7) * (6 + i * .8)]), 7, "#e6ae2b", 2); for (let i = 0; i < 11; i++) { const a = i / 11 * 2 * PI; goresan(x, [[150 + cos(a) * 74, 150 + sin(a) * 74], [150 + cos(a) * (104 + i % 2 * 16), 150 + sin(a) * (104 + i % 2 * 16)]], 8, "#e6ae2b", 2); } }, 8, PI * 1.17, 11)];
    const bintang = (x) => goresan(x, Array.from({ length: 11 }, (_, i) => { const a = i / 10 * 2 * PI - PI / 2, r = i % 2 ? 15 : 38; return [48 + cos(a) * r, 48 + sin(a) * r]; }), 6, "#fff3c0", 1.6);
    this.malam = [di(260, 260, (x) => { const t = [...lengkung(130, 130, 82, PI * .35, PI * 1.65, 20), ...lengkung(172, 130, 72, PI * 1.55, PI * .45, 16)]; x.save(); x.beginPath(); t.forEach(([a, b], i) => i ? x.lineTo(a, b) : x.moveTo(a, b)); x.closePath(); x.clip(); for (let i = 0; i < 22; i++) goresan(x, [[20 + i * 10, 40], [-20 + i * 10, 230]], 6, "#ffe9a6", 2); x.restore(); goresan(x, [...t, t[0]], 7, "#fff3c0", 1.6); }, 7, PI * 1.12, 11), ...Array.from({ length: 26 }, (_, i) => di(96, 96, bintang, 1.1 + i * 7 % 5 * .3, i * 2.399, 5 + i * 11 % 23))];
  }

  tanah() {
    this.bahanTanah = bahan(0xfffffe, { titik: .2, flatShading: false });
    const t = new T.Mesh(new T.CylinderGeometry(PULAU + 1.5, PULAU + 1.1, .5, 72), this.bahanTanah); t.position.y = -.25; t.receiveShadow = true; t.name = "tanah";
    const bawah = benda(putaran([[0, -5.4], [2.6, -4.7], [6.4, -3.1], [11, -1.4], [PULAU + 1.1, -.45], [PULAU + 1.05, -.3]], 22), K.abu, { bayang: false }), pinggir = benda(new T.CylinderGeometry(PULAU + 1.5, PULAU + 1.1, .5, 72), this.bahanTanah, { bayang: false, sudut: 0, goyang: .2 }); pinggir.position.y = -.251;
    this.isi.add(t, bawah, pinggir); this.lantai = t;
    // rumpun rumput: tiga goresan pena, digambar sekaligus
    const g = lembar([[-.022, 0, 0], [.022, 0, 0], [.03, .14, .01], [.05, .3, .03]]), n = 270, m = new T.InstancedMesh(g, bahan(K.gelap, { titik: 0, side: T.DoubleSide }), n), o = new T.Object3D(); let r = 7; const acak = () => (r = (r * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < n; i += 3) { let x, z; do { const a = acak() * 2 * PI, j = Math.sqrt(acak()) * PULAU; x = cos(a) * j; z = sin(a) * j; } while (Math.hypot(x - 7.4, z + 3.6) < 3.6); const a = acak() * 6, s = .7 + acak() * .55; for (const k of [0, 1, 2]) { o.position.set(x + (k - 1) * .05 * cos(a), 0, z - (k - 1) * .05 * sin(a)); o.rotation.set(0, a + (k === 0 ? PI : 0), k === 1 ? .1 : -.12); o.scale.setScalar(s * (k === 1 ? 1.25 : .85)); o.updateMatrix(); m.setMatrixAt(i + k, o.matrix); } }
    this.isi.add(m);
    for (const [x, z, s] of [[-11.6, 1, 1], [11.2, 6.4, .8], [9.6, -9, 1.2], [-6, -11, .9], [-10.8, 7.6, .7], [0, 12.6, .6]]) this.isi.add(taruh(benda(bola(.7 * s, 1.25, .62, 1, 9), K.abu, { sudut: 0 }), x, .1, z, 0, x));
    // coretan Tsumii di lantai: engklek, kucing, dan bintang
    const coretan = (l, t, lukis, besar, x, z, putar) => { const c = new T.Mesh(new T.PlaneGeometry(besar, besar * t / l), new T.MeshBasicMaterial({ map: kanvas(l, t, lukis), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1 })); c.renderOrder = -2; this.isi.add(taruh(c, x, .012, z, -PI / 2, 0, putar)); };
    coretan(360, 760, (x) => {
      const petak = (a, b, l = 110, t = 110) => goresan(x, [[a, b], [a + l, b], [a + l, b + t], [a, b + t], [a, b]], 7, "#2a2430", 2.4), angka = (s, a, b) => { x.font = '700 58px "Segoe Print","Comic Sans MS",cursive'; x.textAlign = "center"; x.fillStyle = "#4a434f"; x.fillText(s, a, b); };
      [[125, 620, "1"], [125, 510, "2"], [70, 400, "3"], [180, 400, "4"], [125, 290, "5"], [70, 180, "6"], [180, 180, "7"]].forEach(([a, b, s]) => { petak(a, b); angka(s, a + 55, b + 76); }); goresan(x, [[70, 180], ...lengkung(180, 180, 110, PI, 2 * PI, 14, 130), [290, 180]], 7, "#2a2430", 2.4); goresan(x, [[180, 118], ...lengkung(180, 118, 22, -PI * .1, PI * 1.6, 9)], 6, "#e8604c", 1.6);
    }, 2.5, -4.1, 7.6, .5);
    coretan(320, 280, (x) => { goresan(x, [[80, 120], [76, 52], [120, 84], [198, 84], [244, 50], [240, 124], ...lengkung(160, 148, 86, -.2, PI + .2, 16, 74), [80, 120]], 7, "#2a2430", 2); for (const a of [126, 194]) goresan(x, lengkung(a, 142, 13, -PI * .95, -PI * .05, 6), 6); goresan(x, [[150, 166], [160, 174], [170, 166]], 6, "#e8604c", 1); for (const s of [-1, 1]) for (const b of [0, 16]) goresan(x, [[160 + s * 62, 160 + b], [160 + s * 118, 152 + b * 1.5]], 5); }, 1.7, 1.6, 6.3, -.35);
    coretan(200, 200, (x) => goresan(x, Array.from({ length: 11 }, (_, i) => { const a = i / 10 * 2 * PI - PI / 2, r = i % 2 ? 34 : 82; return [100 + cos(a) * r, 104 + sin(a) * r]; }), 8, "#e6ae2b", 2.4), .8, 3.1, 5.0, .4);
  }

  perabot() {
    this.adang = [];
    const di = (n, ...isi) => { const g = taruh(kelompok(...isi), TEMPAT[n].x, 0, TEMPAT[n].z); this.isi.add(g); this.adang.push([g, { tenda: 2.3, pohon: 1.7, gramofon: .8, meja: 0, teropong: .5 }[n] ?? 0]); return g; }, alas = (x, z, r) => { const m = new T.Mesh(new T.CircleGeometry(r, 26), bahan(0xdfdfd7, { titik: .3, flatShading: false })); m.receiveShadow = true; this.isi.add(taruh(m, x, .008, z, -PI / 2)); };
    alas(TEMPAT.tenda.x, TEMPAT.tenda.z + .6, 3.5); alas(TEMPAT.meja.x - .4, TEMPAT.meja.z, 2.3);
    // tenda tidur, dengan bendera krayon di puncaknya
    const tenda = benda(new T.LatheGeometry([[2.25, 0], [1.6, 1.25], [.8, 2.6], [.08, 3.8]].map(([x, y]) => new T.Vector2(x, y)), 9, .52, 2 * PI - 1.04), bahan(0xecebe5, dua), { sudut: 25 });
    tenda.scale.set(1.18, 1.1, 1.18);
    di("tenda", tenda, taruh(benda(bola(1.35, 1, .16, 1.15, 12), K.abu, { sudut: 0 }), 0, .1, .5), taruh(benda(bola(.5, 1.25, .42, .75, 9), bahan(K.kertas, { coret: K.jambu, rapat: 7 }), { sudut: 0 }), 0, .36, -.35), benda(lembar([[0, 4.95, 0], [.04, 4.42, 0], [1.05, 4.62, .05]]), bahan(K.kertas, { coret: K.jambu, rapat: 8, titik: 0, ...dua }), { garis: 0, sudut: 1 }), ...[-.16, .12].map((k) => taruh(benda(tabung(.05, .05, 1.1, 6), K.abu, { sudut: 65 }), k, 4.35, 0, 0, 0, k * 2.6)));
    // pohon berdaun krayon, dan buku-bukunya
    const p = di("pohon", benda(putaran([[.95, 0], [.6, .35], [.44, 1.2], [.4, 2.6], [.5, 3.4]], 8), K.abu, { sudut: 0 }));
    this.daun = kelompok(...[[0, 4.6, 0, 1.75], [-1.35, 4.1, .5, 1.2], [1.3, 4.2, .4, 1.25], [.3, 4.0, 1.25, 1.1], [-.2, 5.6, -.2, 1.15], [.2, 4.2, -1.2, 1.2]].map(([x, y, z, r]) => taruh(benda(bola(r, 1, .86, 1, 11), bahan(K.kertas, { coret: K.hijau, rapat: 4.2 }), { sudut: 0, garis: 2.2 }), x, y, z))); p.add(this.daun);
    [[K.merah, 0], [K.biru, .13], [K.kuning, .26], [K.ungu, .39]].forEach(([w, y], i) => this.isi.add(taruh(benda(kotak(.62, .12, .46), bahan(K.kertas, { coret: w, rapat: 7 }), { garis: 1.6 }), -5.3, .07 + y, -4.6, 0, i * .5)));
    // pemutar piringan hitam
    const g = di("gramofon", taruh(benda(kotak(1.15, .7, .95), K.abu), 0, .36), taruh(benda(tabung(.42, .42, .06, 18), K.gelap, { sudut: 65 }), 0, .76), taruh(benda(tabung(.13, .13, .07, 10), K.merah, { sudut: 0, garis: 1.2 }), 0, .775)), corong = benda(putaran([[.06, 0], [.1, .45], [.24, .8], [.62, 1.12]], 9), bahan(K.kertas, { coret: K.kuning, rapat: 5, ...dua }), { sudut: 25 }); g.add(taruh(corong, -.3, .75, -.2, .75, .4)); g.rotation.y = 1.1; this.piring = g.children[1];
    // meja teh
    const m = di("meja", taruh(benda(tabung(1.0, .95, .12, 14), K.abu, { sudut: 65 }), 0, .56), taruh(benda(tabung(.14, .3, .5, 8), K.abu2, { sudut: 65 }), 0, .26), taruh(benda(bola(.27, 1, .85, 1, 9), K.kertas, { sudut: 0 }), .1, .82, 0), taruh(benda(bola(.07, 1, 1, 1, 6), K.merah, { garis: 1.4, sudut: 0 }), .1, 1.08), taruh(benda(untai([[.3, .82, 0], [.42, .82, 0], [.46, .92, 0], [.52, 1, 0]], .05, .05, [0, 0, 1], (q) => q > .95 ? .05 : 1.3 - .6 * q, 6), K.kertas, { garis: 1.4, sudut: 0 })));
    m.rotation.y = .3; this.isi.add(taruh(benda(bola(.72, 1, .2, 1, 11), bahan(K.kertas, { coret: K.merah, rapat: 4 }), { sudut: 0 }), 5.7, .06, 3.4));
    // kolam
    const [kx, kz] = [TEMPAT.kolam.x, TEMPAT.kolam.z]; this.air = bahan(0xe3edf2, { coret: K.biru, rapat: 1.7, titik: .2 });
    this.isi.add(taruh(new T.Mesh(new T.CircleGeometry(2.95, 40), this.air), kx, .03, kz, -PI / 2), taruh(benda(new T.TorusGeometry(3.0, .13, 5, 30), K.abu, { sudut: 0 }), kx, .04, kz, PI / 2));
    for (const [x, z] of BATU.slice(1, -1)) this.isi.add(taruh(benda(tabung(.52, .58, .16, 9), K.abu, { sudut: 65 }), x, .06, z));
    this.ikan_ikan();
    // ayunan
    const a = di("ayunan", ...[-1.75, 1.75].map((x) => taruh(benda(tabung(.09, .12, 3.9, 7), K.abu, { sudut: 65 }), x, 1.95)), taruh(benda(tabung(.09, .09, 3.9, 7), K.abu, { sudut: 65 }), 0, 3.85, 0, 0, 0, PI / 2));
    this.ayun = taruh(new T.Group(), 0, 3.85); a.add(this.ayun);
    this.ayun.add(taruh(benda(kotak(1.5, .09, .8), K.abu), 0, -3.52), ...[-.7, .7].map((x) => taruh(benda(tabung(.022, .022, 3.5, 5), K.gelap, { garis: 1, sudut: 0 }), x, -1.75)));
    // teropong
    const t = di("teropong", ...[0, 2.1, 4.2].map((q) => taruh(benda(tabung(.035, .045, 1.5, 5), K.abu2, { garis: 1.6, sudut: 0 }), sin(q) * .28, .7, cos(q) * .28, -cos(q) * .38, 0, sin(q) * .38))); t.add(taruh(kelompok(benda(tabung(.17, .13, 1.2, 9), K.abu, { sudut: 65 }), taruh(benda(tabung(.2, .2, .14, 9), K.kuning, { sudut: 65 }), 0, .6)), 0, 1.55, 0, -1.05, -.3));
    // lentera: malam hari ada coretan cahaya kuning di sekelilingnya
    const sinar = kanvas(256, 256, (x) => { for (let i = 0; i < 14; i++) { const q = i / 14 * 2 * PI; goresan(x, [[128 + cos(q) * 46, 128 + sin(q) * 46], [128 + cos(q) * (78 + i % 2 * 24), 128 + sin(q) * (78 + i % 2 * 24)]], 7, "#ffd45e", 1.6); } });
    this.lentera = [[-3.6, -7.2], [10.9, 2.6], [-8.6, 7.4], [1.6, -11.2]].map(([x, z]) => {
      const nyala = new T.MeshBasicMaterial({ color: K.kertas }), s = taruh(new T.Sprite(new T.SpriteMaterial({ map: sinar, transparent: true, opacity: 0, depthWrite: false })), 0, 1.66); s.scale.setScalar(1.5);
      const g = taruh(kelompok(taruh(benda(tabung(.05, .07, 1.5, 6), K.abu2, { sudut: 0 }), 0, .75), taruh(benda(kotak(.34, .06, .34), K.abu2, { garis: 1.6 }), 0, 1.88), taruh(benda(bola(.19, 1, 1.15, 1, 8), nyala, { garis: 1.8, bayang: false, sudut: 0 }), 0, 1.66), s), x, 0, z); this.isi.add(g); this.adang.push([g, .4]); return { nyala, s };
    });
  }

  // Ikan koi: badan lonjong berbercak krayon, ekornya mengibas; sesekali ada yang melompat.
  ikan_ikan() {
    const bercak = (w, dasar) => kanvas(256, 128, (x) => { x.fillStyle = dasar; x.fillRect(0, 0, 256, 128); let r = w.length * 7 + 3; const a = () => (r = (r * 16807 + 11) % 65521) / 65521; for (let i = 0; i < 7; i++) { const c = 20 + i * 33 + a() * 18, y = 20 + a() * 88, l = 13 + a() * 15; goresan(x, Array.from({ length: 9 }, (_, k) => [c - l + k * l / 4, y + (k % 2 ? 1 : -1) * l * .8]), 9, w, 2.5); } });
    const badan = () => { const g = new T.SphereGeometry(.2, 14, 10), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const z = p.getZ(i) / .2, k = z < 0 ? 1 + z * .55 : 1; p.setXYZ(i, p.getX(i) * .72 * k, p.getY(i) * .74 * k, z * .42); } g.computeVertexNormals(); return g; };
    this.ikan = [["#e8604c", "#fffaf0"], ["#e6ae2b", "#fffaf0"], ["#2f2a36", "#fff3e6"], ["#f08a3c", "#ffe3c4"], ["#e8604c", "#fff3e6"]].map(([w, dasar], i) => {
      const kulit = bahan(0xffffff, { titik: 0, flatShading: false, map: bercak(w, dasar) }), sirip = bahan(new T.Color(w).getHex(), { titik: 0, ...dua }), g = new T.Group(), o = { garis: 1.4, sudut: 0, bayang: false, goyang: .15 }, tepi = { garis: 0, sudut: 1, goyang: .15, bayang: false };
      const ekor = taruh(kelompok(benda(lembar([[0, 0, 0], [.02, .13, -.2], [.02, .17, -.36], [0, .03, -.27], [-.02, -.13, -.36], [-.02, -.1, -.2]]), sirip, tepi)), 0, 0, -.36); ekor.children[0].rotation.z = PI / 2 - .5;
      const samping = [-1, 1].map((k) => taruh(benda(lembar([[0, 0, .05], [.2 * k, -.02, -.06], [.17 * k, -.02, -.17], [0, 0, -.07]]), sirip, tepi), .1 * k, -.02, .12));
      g.add(benda(badan(), kulit, o), ekor, ...samping, taruh(benda(lembar([[0, 0, .1], [0, .11, -.04], [0, .07, -.16], [0, -.02, -.14]]), sirip, tepi), 0, .12, 0), ...[-1, 1].map((k) => taruh(benda(bola(.02, 1, 1, 1, 6), TINTA, { garis: 0, sudut: 0, bayang: false }), .098 * k, .05, .27)));
      g.scale.setScalar(1.05 + i % 3 * .16); this.isi.add(g); return { g, ekor, samping, a: i * 1.26, r: 1.1 + i * .33, laju: (.24 + i % 3 * .07) * (i % 2 ? -1 : 1), lompat: 0, f: i * 2 };
    });
    this.lompatNanti = 9; this.ikanLompat = null;
  }
  // Seekor ikan melompat: tinggi, lalu jatuh lagi dengan cipratan.
  lompatkan(i = floor(Math.random() * this.ikan.length)) { const q = this.ikan[i]; if (q.lompat > 0) return; q.lompat = 1; this.ikanLompat = q; this.cipratan(q.g.position.x, q.g.position.z); }
  langkah_ikan(dt, t) {
    if ((this.lompatNanti -= dt) < 0) { this.lompatNanti = 11 + Math.random() * 24; if (this.hujan < .5) this.lompatkan(); }
    for (const q of this.ikan) {
      const cepat = q.lompat > 0 ? 3.4 : 1 + .5 * sin(t * .4 + q.f); q.a += dt * q.laju * cepat; const r = q.r + .18 * sin(t * .5 + q.f), x = TEMPAT.kolam.x + cos(q.a) * r, z = TEMPAT.kolam.z + sin(q.a) * r, l = Math.atan2(-sin(q.a) * q.laju, cos(q.a) * q.laju);
      let y = .06, angguk = 0; if (q.lompat > 0) { const u = 1 - q.lompat; q.lompat -= dt / .95; y = .06 + 1.25 * 4 * u * (1 - u); angguk = -(1 - 2 * u) * 1.05; if (q.lompat <= 0) { this.cipratan(x, z); setTimeout(() => this.cipratan(x, z), 160); } }
      const kibas = sin(t * (q.lompat > 0 ? 24 : 6.5) + q.f); q.g.position.set(x, y, z); q.g.rotation.set(angguk, l + .16 * kibas, 0, "YXZ"); q.ekor.rotation.y = -.55 * kibas; q.samping.forEach((s, i) => { s.rotation.z = (i ? 1 : -1) * (.1 + .3 * sin(t * 4 + q.f)); });
    }
  }

  // Kupu-kupu: sayap atas dan bawah berarsir krayon, tiap ekor lain warna dan ukuran.
  kupu_kupu() {
    const sayapnya = (w, w2) => kanvas(256, 256, (x) => {
      const atas = [[14, 128], [40, 74], [96, 26], [168, 10], [226, 22], [240, 62], [214, 106], [150, 134], [70, 140], [14, 128]], bawah = [[14, 132], [84, 138], [158, 146], [196, 176], [190, 220], [150, 244], [104, 226], [58, 178], [14, 132]];
      for (const [b, c, n] of [[bawah, w2, 13], [atas, w, 16]]) { x.save(); x.beginPath(); b.forEach(([p, q], i) => i ? x.lineTo(p, q) : x.moveTo(p, q)); x.closePath(); x.fillStyle = "#fffdf6"; x.fill(); x.clip(); x.globalAlpha = .38; x.fillStyle = c; x.fill(); x.globalAlpha = 1; for (let i = 0; i < n; i++) goresan(x, [[i * 19 - 30, 250], [i * 19 + 34, 0]], 8, c, 2.5); x.restore(); goresan(x, b, 7, "#2a2430", 1.6); }
      for (const [a, b, r] of [[196, 48, 12], [160, 72, 8], [152, 200, 10]]) { x.fillStyle = "#fffdf6"; x.beginPath(); x.arc(a, b, r, 0, 2 * PI); x.fill(); goresan(x, lengkung(a, b, r, 0, 2 * PI, 10), 4, "#2a2430", .8); }
    });
    const bidang = [-1, 1].map((s) => { const g = new T.PlaneGeometry(.42, .42); g.rotateX(-PI / 2); if (s < 0) { const u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setX(i, 1 - u.getX(i)); } g.translate(.2 * s, 0, 0); return g; });
    this.kupu = [["#e8604c", "#e6ae2b"], ["#e6ae2b", "#f08a3c"], ["#4aa9dc", "#8d63c9"], ["#ee86a4", "#8d63c9"], ["#43a382", "#4aa9dc"], ["#8d63c9", "#ee86a4"], ["#4aa9dc", "#4aa9dc"]].map(([w, w2], i) => {
      const g = new T.Group(), kulit = new T.MeshBasicMaterial({ map: sayapnya(w, w2), alphaTest: .4, ...dua }), sayap = [0, 1].map((k) => { const h = new T.Group(); h.add(new T.Mesh(bidang[k], kulit)); g.add(h); return h; });
      g.add(benda(bola(.026, 1, 1, 5, 7), TINTA, { garis: 0, sudut: 0, bayang: false })); for (const s of [-1, 1]) g.add(benda(untai([[0, 0, .1], [.02 * s, .03, .17], [.05 * s, .08, .21], [.1 * s, .1, .23]], .008, .008, [0, 1, 0], () => 1, 3, 3), TINTA, { garis: 0, sudut: 0, bayang: false }));
      g.scale.setScalar([1.15, .95, 1.25, .85, 1, .8, 1.1][i]); this.isi.add(g); return { g, sayap, f: i * 2.4, x: 3 - i * 2, y: 1.6, z: 2 + i % 3, hinggap: 0, singgah: 6 + i * 5, bunga: null };
    });
  }

  // Lingkaran kapur di tanah: tempat proyek yang kalian bangun berdua.
  aturProyek(p) {
    if (this.lahan?.id === p?.id) return; if (this.lahan) { this.lahan.pudar = true; this.lahanLalu = this.lahan; } this.lahan = null; if (!p || p.x === null) return;
    const lukisan = kanvas(900, 900, (x) => {
      for (let i = 0; i < 26; i++) { const a = i / 26 * 2 * PI; goresan(x, lengkung(450, 450, 400, a, a + .15, 5), 11, "#8d63c9", 3); }
      x.font = '700 50px "Segoe Print","Comic Sans MS",cursive'; x.textAlign = "center"; x.fillStyle = "#6a49a5"; x.fillText(p.nama, 450, 790);
    }), m = new T.Mesh(new T.PlaneGeometry(9.4, 9.4), new T.MeshBasicMaterial({ map: lukisan, transparent: true, opacity: 0, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1 })); m.renderOrder = -2; this.isi.add(taruh(m, p.x, .014, p.z, -PI / 2)); this.lahan = { id: p.id, m };
  }
  atur_lahan(dt) {
    if (this.lahan) { const o = this.lahan.m.material; o.opacity = min(.85, o.opacity + dt * .5); }
    const q = this.lahanLalu; if (q && (q.m.material.opacity -= dt * .4) <= 0) { q.m.removeFromParent(); q.m.geometry.dispose(); q.m.material.map.dispose(); q.m.material.dispose(); this.lahanLalu = null; }
  }

  // Barangnya sendiri, yang bisa kamu sembunyikan; bentuknya sama dengan yang dipegangnya.
  barang_barang() {
    const w = (coret) => bahan(K.kertas, { coret, rapat: 7 }), kucing = kelompok(taruh(benda(bola(.24, 1, .9, .8, 9), K.kertas, { sudut: 0 }), 0, .2), taruh(benda(bola(.2, 1.1, .9, .9, 9), K.kertas, { sudut: 0 }), 0, .47, .04));
    for (const k of [-1, 1]) kucing.add(taruh(benda(new T.ConeGeometry(.07, .14, 4), K.kertas, { garis: 1.4 }), .13 * k, .65, .03, 0, 0, -.25 * k), taruh(benda(bola(.026, 1, 1, 1, 6), TINTA, { garis: 0, sudut: 0 }), .07 * k, .49, .215));
    this.barang = {
      buku: kelompok(taruh(benda(kotak(.56, .11, .42), w(0x2f9a92), { garis: 1.8 }), 0, .06), taruh(benda(kotak(.5, .07, .4), K.kertas, { garis: 1 }), .04, .06, .02), taruh(benda(bola(.055, 1, .5, 1, 6), K.kuning, { garis: 1, sudut: 0 }), 0, .12)),
      boneka: kucing,
      cangkir: kelompok(benda(putaran([[0, 0], [.11, 0], [.18, .2], [.145, .2], [.1, .05], [0, .05]], 10), K.kertas, { garis: 1.8, sudut: 0 }), taruh(benda(new T.TorusGeometry(.065, .022, 5, 9), K.kertas, { garis: 1.2, sudut: 0 }), .2, .1)) };
    for (const [n, g] of Object.entries(this.barang)) { taruh(g, BARANG[n].rumah[0], BARANG[n].tinggi, BARANG[n].rumah[1], 0, { buku: .5, boneka: .6, cangkir: .4 }[n]); this.isi.add(g); }
  }
  atur_barang(d, dt) {
    for (const [n, g] of Object.entries(this.barang)) {
      const h = d.hilang?.apa === n ? d.hilang : null, [x, z] = h ? [h.x, h.z] : BARANG[n].rumah, y = h ? 0 : BARANG[n].tinggi, p = g.position; g.visible = d.kantong !== n && (!!h || !d.pakai(n));
      if (Math.hypot(p.x - x, p.z - z) > .01) { g.scale.setScalar(max(.01, g.scale.x - dt * 5)); if (g.scale.x < .05) { p.set(x, y, z); this.cipratan(x, z); } } else { p.y = y; g.scale.setScalar(min(1, g.scale.x + dt * 5)); }        // lenyap di sini, muncul di sana
    }
  }

  cuaca() {
    const n = 320; this.tetes = [];
    for (let i = 0; i < n; i++) this.tetes.push([(Math.random() - .5) * 32, Math.random() * 13, (Math.random() - .5) * 32]);
    const g = new T.BufferGeometry(); g.setAttribute("position", new T.BufferAttribute(new Float32Array(n * 18), 3)); this.air_hujan = new T.Mesh(g, new T.MeshBasicMaterial({ color: 0x8a8f9c, transparent: true, opacity: 0, side: T.DoubleSide, depthWrite: false })); this.air_hujan.frustumCulled = false; this.isi.add(this.air_hujan);
    const b = new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, uniforms: { ada: { value: 0 } }, vertexShader: "varying vec2 v; void main(){ v = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }",
      fragmentShader: "varying vec2 v; uniform float ada; void main(){ float r = length(v - vec2(.5, 0.)) * 2.; float k = (r - .72) / .26; float a = atan(v.y, v.x - .5), pita = floor(k * 6.), g = sin(a * 95. + pita * 2.1 + sin(a * 13. + pita) * 2. + fract(k * 6.) * 5.); vec3 w = pita < 1. ? vec3(.55, .39, .79) : pita < 2. ? vec3(.29, .6, .87) : pita < 3. ? vec3(.3, .7, .53) : pita < 4. ? vec3(.93, .74, .25) : pita < 5. ? vec3(.94, .58, .3) : vec3(.91, .4, .34); gl_FragColor = vec4(w, ada * (.5 + .32 * smoothstep(-.5, .3, g)) * step(0., k) * step(k, 1.) * smoothstep(0., .06, v.y) * smoothstep(.0, .12, fract(k * 6.))); }" });
    this.busur = taruh(new T.Mesh(new T.PlaneGeometry(44, 22), b), -14, 9, -34, 0, .3); this.isi.add(this.busur);
  }

  // Bangunannya sendiri: daftar dari server, digambar sejauh mana dia sudah mengerjakannya.
  aturBuatan(daftar) {
    const dibawa = new Map([...this.buatan].filter(([, q]) => q.dibawa).map(([id, q]) => [id, q.akar]));        // sedang diturunkan: lanjutkan dari ketinggiannya
    for (const [id, q] of [...this.buatan]) { const b = daftar.find((x) => x.id === id); if (b === q.b) continue; this.buatan.delete(id); if (b && b.maju >= 1) q.buang(); else this.pudar.push(q); }        // yang hanya dipindah atau diubah langsung diganti
    for (const b of daftar) if (!this.buatan.has(b.id)) { const q = new Buatan(b); this.buatan.set(b.id, q); this.isi.add(q.akar); if (b.baru) q.tumbuh = 0; const a = dibawa.get(b.id); if (a) { q.akar.position.copy(a.position); q.akar.scale.copy(a.scale); q.dibawa = true; } }
    this.singgah = [...SINGGAH, ...[...this.buatan.values()].flatMap((q) => q.b.maju >= 1 ? q.hinggapan : [])];
  }

  // Yang berdiri di antara kamera dan dia disembunyikan sebentar.
  singkirkan(kamera, d) {
    const sasaran = d.sorot ? [d, d.sorot] : d.papan?.aktif ? [d, d.papan] : [d], halang = d.tinjau ? () => false : (x, z, r) => sasaran.some((q) => { const ax = q.x - kamera.x, az = q.z - kamera.z, p2 = ax * ax + az * az || 1, s = ((x - kamera.x) * ax + (z - kamera.z) * az) / p2; return Math.hypot(x - kamera.x, z - kamera.z) < r + 1.9 || s > 0 && s < .93 && Math.hypot(kamera.x + ax * s - x, kamera.z + az * s - z) < r + (q === d ? .55 : (q.lebar ?? 3.4) / 2); });
    const [m] = [TEMPAT.ayunan];
    for (const [g, r] of this.adang) g.visible = r ? r === 1.7 && d.kegiatan === "sembunyi" || !halang(g.position.x, g.position.z, r) : g.position.x !== m.x || g.position.z !== m.z || d.kegiatan === "ayunan" || ![-1.75, 1.75].some((x) => halang(m.x + x, m.z, .3));
    for (const q of this.buatan.values()) q.akar.visible = q.b === d.benda || q.dibawa || q.b.rancangan.datar || !halang(q.b.x, q.b.z, q.b.rancangan.jari * (q.b.rancangan.tapak ? .45 : .75));
    for (const q of this.kupu) q.g.visible = Math.hypot(q.x - kamera.x, q.y - kamera.y, q.z - kamera.z) > 5.2 && !(d.papan?.aktif && Math.hypot(q.x - d.papan.x, q.z - d.papan.z) < 3);
  }

  suasana(jam, seketika) { const w = waktu(jam); if (w === this.w) return; this.w = w; if (seketika) this.warna.forEach((x, i) => x.set(SUASANA[w][i])); if (seketika) this.baru = true; }
  cipratan(x, z) { const m = taruh(new T.Mesh(new T.RingGeometry(.86, 1, 28), new T.MeshBasicMaterial({ color: 0x4a434f, transparent: true, depthWrite: false })), x, .06, z, -PI / 2); this.isi.add(m); this.riak.push({ m, t: 0 }); }

  langkah(dt, d, kamera) {
    this.t += dt; const t = this.t, tuju = SUASANA[this.w], k = 1 - Math.exp(-dt * .8), c = new T.Color();
    tuju.forEach((x, i) => this.warna[i].lerp(c.set(x), k));
    this.hujan += (this.tujuHujan - this.hujan) * (1 - Math.exp(-dt * .7)); this.gelap += ((d.kegiatan === "tidur" && d.lelap ? 1 : 0) - this.gelap) * (1 - Math.exp(-dt * .5));
    const malam = this.w === "malam", redup = (1 - .07 * this.hujan) * (1 - .55 * this.gelap), abu = c.set(malam ? 0x8b8ca8 : 0xdcdee2), u0 = this.bahanLangit.uniforms;
    u0.atas.value.copy(this.warna[0]).lerp(abu, this.hujan * .8); u0.bawah.value.copy(this.warna[1]).lerp(abu, this.hujan * .5); u0.gelap.value = this.gelap;
    cahaya.value.copy(this.warna[3]).multiplyScalar(redup);
    this.bahanTanah.color.setRGB(this.warna[2].r / this.warna[3].r, this.warna[2].g / this.warna[3].g, this.warna[2].b / this.warna[3].b);
    const kk = this.baru ? 1 : k; this.baru = false; for (const [isi, ada] of [[this.siang, malam ? 0 : 1 - .75 * this.hujan], [this.malam, malam ? (1 - this.hujan) * (1 - .3 * this.gelap) : 0]]) isi.forEach((s) => { const o = s.material; o.opacity += (ada - o.opacity) * kk; s.visible = o.opacity > .01; });
    for (const { nyala, s } of this.lentera) { const v = malam ? .85 + .08 * sin(t * 5) : 0; nyala.color.set(malam ? 0xffdf86 : K.kertas); s.material.opacity += (v - s.material.opacity) * min(1, kk * 2); s.visible = s.material.opacity > .01; }
    this.daun.rotation.set(.012 * sin(t * .9), 0, .014 * sin(t * .7)); if (d.kegiatan === "musik" && !d.tujuan) this.piring.rotation.y += dt * 3;
    this.ayun.rotation.x = d.pose === "ayun" ? this.sudutAyun ?? 0 : (this.sudutAyun = (this.sudutAyun ?? 0) * Math.exp(-dt * .5)) * cos(t * 1.9);
    this.atur_barang(d, dt); this.atur_lahan(dt); this.langkah_ikan(dt, t); jamnya.value = t; gelapnya.value += ((malam ? 1 : 0) - gelapnya.value) * kk;
    for (const q of this.buatan.values()) {
      q.atur(q.b.maju);
      if (q.b === d.bawa || q.dibawa) {               // diangkat di atas kepalanya; yang besar mengecil sedikit supaya muat di tangannya
        const angkat = q.b === d.bawa, m = 1 - Math.exp(-dt * 9), s = angkat ? min(1, 1.15 / q.b.rancangan.jari) : 1, p = q.akar.position; q.dibawa = true;
        p.x += ((angkat ? d.x : q.b.x) - p.x) * (angkat ? min(1, m * 2.5) : m); p.z += ((angkat ? d.z : q.b.z) - p.z) * (angkat ? min(1, m * 2.5) : m); p.y += ((angkat ? 2.75 + d.y + .05 * sin(t * 11) : 0) - p.y) * m; q.akar.scale.setScalar(q.akar.scale.x + (s - q.akar.scale.x) * m);
        q.akar.rotation.set(0, angkat ? d.arah : q.b.arah, angkat ? .07 * sin(t * 7) : 0); if (!angkat && p.y < .01) { p.set(q.b.x, 0, q.b.z); q.akar.scale.setScalar(1); q.dibawa = false; }
      }
      if (q.tumbuh === undefined) continue;            // milikmu yang baru: gambarnya mengembang jadi benda, yang ditaruh melenting
      const s = q.tumbuh = min(1, q.tumbuh + dt / .9), pegas = max(.02, 1 - Math.exp(-6 * s) * cos(s * 11) * (1 - s)), gambar = q.b.rancangan.tapak; q.akar.scale.set(gambar ? 1 : pegas, gambar ? 1 : pegas, pegas); if (s >= 1) { q.akar.scale.setScalar(1); delete q.tumbuh; }
    }
    for (const q of [...this.pudar]) { q.atur(q.jadi.value - dt / 2.4); if (q.jadi.value <= 0) { q.buang(); this.pudar.splice(this.pudar.indexOf(q), 1); } }        // dihapus: gambarnya hilang dari yang terakhir digores
    // Tiap kupu-kupu berkeliling sendiri, dan sesekali singgah di salah satu benda untuk membuka-tutup sayapnya.
    this.singgah ??= SINGGAH; this.kupu.forEach((q, i) => {
      q.f += dt * (q.hinggap || q.bunga ? .8 : 1); const tampak = !malam && this.hujan < .3; let kepak = 17, m = 1 - Math.exp(-dt * .9), tuju;
      if (q.hinggap > 0) { q.hinggap -= dt; q.x = d.x; q.z = d.z; q.y = this.tinggiKepala ?? 2.3; kepak = 3; }
      else {
        if ((q.singgah -= dt) < 0) { q.bunga = q.bunga || !i || !tampak ? null : this.singgah[floor(Math.random() * this.singgah.length)]; q.singgah = q.bunga ? 9 + Math.random() * 9 : 12 + Math.random() * 22; }
        if (!tampak) q.bunga = null;
        if (q.bunga) { tuju = q.bunga; const j = Math.hypot(tuju[0] - q.x, tuju[1] - q.y, tuju[2] - q.z); if (j < .25) { kepak = 2.4; m = 1 - Math.exp(-dt * 5); } else m = 1 - Math.exp(-dt * 1.3); }
        else { const a = q.f * (.33 - i * .018) * (i % 2 ? -1 : 1) + i * .9, r = 4 + i * .75 + 2.6 * sin(q.f * .21 + i); tuju = [cos(a) * r, tampak ? 1.5 + i % 3 * .5 + .5 * sin(q.f * 1.7) : 14, 1.2 + sin(a * 1.3) * r]; }
        if (Math.hypot(tuju[0] - q.x, tuju[2] - q.z) > .3) q.arah = Math.atan2(tuju[0] - q.x, tuju[2] - q.z);
        q.x += (tuju[0] - q.x) * m; q.y += (tuju[1] - q.y) * m; q.z += (tuju[2] - q.z) * m;
      }
      const diam = kepak < 5; q.g.position.set(q.x, q.y + (diam ? 0 : .12 * sin(t * 9 + i)), q.z); q.g.rotation.set(diam ? 0 : -.25, q.arah ?? 0, 0); const s = diam ? .55 + .5 * sin(t * kepak + i) : sin(t * kepak + i) * .95 + .15; q.sayap[0].rotation.z = -s; q.sayap[1].rotation.z = s;
    });
    const a = this.air_hujan; a.material.opacity = .55 * this.hujan; a.visible = this.hujan > .02;
    if (a.visible) { const p = a.geometry.attributes.position, kx = kamera.x, kz = kamera.z, l = Math.hypot(kx, kz) || 1, sx = (kz / l) * .014, sz = (-kx / l) * .014; this.tetes.forEach((q, i) => { q[1] -= dt * 15; if (q[1] < 0) q[1] += 13; const [x, , z] = q, n = i * 6, y = Math.hypot(x - kx, z - kz) < 5 ? -9 : q[1]; p.setXYZ(n, x - sx, y, z - sz); p.setXYZ(n + 1, x + sx, y, z + sz); p.setXYZ(n + 2, x + sx, y + .5, z + sz); p.setXYZ(n + 3, x - sx, y, z - sz); p.setXYZ(n + 4, x + sx, y + .5, z + sz); p.setXYZ(n + 5, x - sx, y + .5, z - sz); }); p.needsUpdate = true; if (Math.random() < dt * 5 * this.hujan) { const w = Math.random() * 2 * PI, r = Math.random() * 2.5; this.cipratan(TEMPAT.kolam.x + cos(w) * r, TEMPAT.kolam.z + sin(w) * r); } }
    this.pelangi = max(0, this.pelangi - dt); const u = this.busur.material.uniforms.ada; u.value += ((this.pelangi > 0 ? 1 : 0) - u.value) * (1 - Math.exp(-dt * .9)); this.busur.visible = u.value > .01;
    for (const r of [...this.riak]) { r.t += dt; r.m.scale.setScalar(.1 + r.t * .6); r.m.material.opacity = max(0, .8 - r.t); if (r.t > .8) { this.isi.remove(r.m); r.m.geometry.dispose(); r.m.material.dispose(); this.riak.splice(this.riak.indexOf(r), 1); } }
  }
}
