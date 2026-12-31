// Yang dibangun Tsumii, dan yang kamu gambar atau taruh sendiri. Rancangannya hanya data (daftar bentuk dari saga/bangunan.py); di sini data itu digambar dengan pensil
// warna yang garis dan arsirannya digambar ulang beberapa kali sedetik ("line boil"), dan muncul bagian demi bagian selagi dia menggambar.
import * as T from "../pustaka/three.js";
import { TINTA, acakan, bola, cahaya, garisTepi, layar, lembar, siapkanLuar, tabung } from "./gambar.js";
const { PI, sin, cos, abs, min, max, hypot } = Math;
export const WARNA = { merah: 0xe35d4a, jambu: 0xf08bab, jingga: 0xf0934a, kuning: 0xf0bf3f, hijau: 0x4fa77c, toska: 0x43a7a3, biru: 0x4a9fd8, ungu: 0x8f6fcb, coklat: 0xa9774f, abu: 0xaaa8ab, gelap: 0x57525f, putih: 0xf7f3ea };
const GERAK = { ayun: 1, putar: 2, apung: 3, kibar: 4 }, NYALA = 1, AIR = 2, PEKAT = 3;
export const kocok = { value: 0 }, waktu = { value: 0 }, malam = { value: 0 };

// --- bentuk: semuanya berdiri di atas titik alasnya, menghadap ke depan (+z) ---
const naik = (g, y) => (g.translate(0, y, 0), g), jejak = (titik) => new T.Shape(titik.map(([x, y]) => new T.Vector2(x, y)));
const pelat = (titik, tebal) => { const g = new T.ExtrudeGeometry(jejak(titik), { depth: tebal, bevelEnabled: false }); g.translate(0, 0, -tebal / 2); return g; };
const lingkar = (n, f) => Array.from({ length: n }, (_, i) => f(i / n * 2 * PI, i));
const daunan = [[0, .5, 0, .62], [-.42, .34, .1, .44], [.42, .36, .06, .46], [.06, .3, .4, .42], [-.04, .33, -.4, .42]];
// nama: (ukuran, warna) -> [[geometri, warna, { rupa, tepi, gerak }]]
const BENTUK = {
  kotak: ([l, t, d]) => [[naik(new T.BoxGeometry(l, t, d), t / 2)]],
  tabung: ([b, t, a = b]) => [[naik(new T.CylinderGeometry(a / 2, b / 2, t, 16), t / 2)]],
  kerucut: ([l, t]) => [[naik(new T.ConeGeometry(l / 2, t, 14), t / 2)]],
  bola: ([l, t = l, d = l]) => [[naik(bola(.5, l, t, d, 14), t / 2), 0, { tepi: 0 }]],
  cincin: ([l, t]) => [[naik(new T.TorusGeometry(max(.02, l / 2 - t / 2), t / 2, 7, 26), l / 2), 0, { tepi: 0 }]],
  atap: ([l, t, d]) => [[pelat([[-l / 2, 0], [l / 2, 0], [0, t]], d)]],
  bintang: ([l, d]) => [[naik(pelat(lingkar(10, (a, i) => { const r = l / 2 * (i % 2 ? .46 : 1); return [sin(a) * r, cos(a) * r]; }), d), l / 2)]],
  hati: ([l, d]) => [[naik(pelat(lingkar(28, (a) => [sin(a) ** 3 * l / 2, (13 * cos(a) - 5 * cos(2 * a) - 2 * cos(3 * a) - cos(4 * a)) * l / 34]), d), l / 2)]],
  bulan: ([l, d]) => { const r = l / 2, luar = Array.from({ length: 17 }, (_, i) => { const a = .55 + i / 16 * (2 * PI - 1.1); return [cos(a) * r, sin(a) * r]; }), [ux, uy] = luar[0], c = r * .62, q = hypot(ux - c, uy), a0 = Math.atan2(uy, ux - c), dalam = Array.from({ length: 11 }, (_, i) => { const a = 2 * PI - a0 - (i + 1) / 12 * (2 * PI - 2 * a0); return [c + cos(a) * q, sin(a) * q]; }); return [[naik(pelat([...luar, ...dalam], d), r)]]; },
  semak: ([l, t, d]) => daunan.map(([x, y, z, r]) => { const g = bola(r * .62, l, t * 1.05, d, 10); g.translate(x * l * .72, y * t * 1.18 - t * .02, z * d * .72); return [g, 0, { tepi: 0 }]; }),
  rumput: ([l, t]) => lingkar(6, (a, i) => { const s = l * .16, x = cos(a) * l * .22, z = sin(a) * l * .22, h = t * (.7 + .3 * abs(sin(i * 2.3))), g = lembar([[x - s * .5, 0, z], [x + s * .5, 0, z], [x + s * .5 + cos(a) * l * .1, h * .55, z + sin(a) * l * .1], [x + cos(a) * l * .3, h, z + sin(a) * l * .3], [x - s * .4 + cos(a) * l * .08, h * .5, z + sin(a) * l * .08]]); return [g, 0, { tepi: 0, luar: false, gerak: "ayun" }]; }),
  bunga: ([l, t]) => {
    const r = l / 2, o = { tepi: 0, gerak: "ayun" }, isi = [[naik(tabung(.016 + l * .015, .022 + l * .02, t, 5), t / 2), "hijau", o]], miring = (g) => { g.rotateX(.5); g.translate(0, t, 0); return g; };
    for (let i = 0; i < 6; i++) { const a = i / 6 * 2 * PI, g = bola(r * .42, .8, .3, 1.15, 8); g.translate(0, 0, r * .58); g.rotateX(-.22); g.rotateY(a); isi.push([miring(g), 0, o]); }
    const tengah = bola(r * .3, 1, .8, 1, 8); tengah.translate(0, r * .1, 0); isi.push([miring(tengah), "kuning", o]);
    for (const s of [-1, 1]) { const g = bola(l * .2 + .02, 1.5, .25, .6, 7); g.rotateZ(s * .5); g.translate(s * (l * .24 + .03), t * (s > 0 ? .4 : .28), 0); isi.push([g, "hijau", o]); }
    return isi;
  },
  air: ([l, d]) => { const g = new T.CircleGeometry(.5, 30); g.rotateX(-PI / 2); g.scale(l, 1, d); g.translate(0, .03, 0); return [[g, 0, { rupa: AIR, tepi: 1, luar: false }]]; },
  kain: ([l, t]) => [[naik(new T.PlaneGeometry(l, t, 10, 6), t / 2), 0, { tepi: 1, luar: false, gerak: "kibar" }]],
  kincir: ([l]) => lingkar(4, (a) => { const r = l / 2; const g = lembar([[0, 0, 0], [r * .09, r * .2, 0], [r * .34, r * .3, .05], [r * .3, r, .05], [0, r, 0]]); g.rotateZ(a); return [g, 0, { tepi: 1, luar: false, gerak: "putar", sumbu: [0, 0, 1] }]; }),
};
const batang = (dari, ke, tebal) => { const a = new T.Vector3(...dari), b = new T.Vector3(...ke), v = b.clone().sub(a), g = tabung(tebal, tebal, max(.02, v.length()), 7); g.translate(0, v.length() / 2, 0); g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), v.normalize())); return g; };

// Goresan pensilmu diberi tebal: garisnya menjadi batang yang ujungnya bulat, dan bentuk yang diwarnai menjadi pelat. Goresan yang belakangan
// sedikit lebih tebal, jadi urutannya tetap terlihat dari depan maupun dari belakang.
function batangGoresan(titik, r, dalam) {
  const p = titik.filter((q, i) => !i || hypot(q[0] - titik[i - 1][0], q[1] - titik[i - 1][1]) > .004), n = p.length; if (n < 2) p[1] = [p[0][0] + .01, p[0][1]];
  const arah = (i) => { const a = p[max(0, i)], b = p[min(p.length - 1, i + 1)], l = hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; }, S = 8, lingkaran = [];
  const tambah = ([x, y], [tx, ty], maju, lebar) => lingkaran.push([x + tx * maju, y + ty * maju, -ty, tx, lebar]);
  p.forEach((q, i) => {
    const a = arah(max(0, i - 1)), b = arah(min(i, p.length - 2)); let v = [a[0] + b[0], a[1] + b[1]]; const l = hypot(...v); v = l < .2 ? b : [v[0] / l, v[1] / l]; const siku = l < .2 ? 1 : min(1.5, 2 / l);
    if (!i) for (const k of [1.5, 1.1, .6]) tambah(q, b, -sin(k) * r, cos(k)); tambah(q, v, 0, siku); if (i === p.length - 1) for (const k of [.6, 1.1, 1.5]) tambah(q, a, sin(k) * r, cos(k));
  });
  const titikan = [], idx = []; lingkaran.forEach(([x, y, nx, ny, w], i) => { for (let s = 0; s < S; s++) { const a = s / S * 2 * PI; titikan.push(x + nx * cos(a) * r * w, y + ny * cos(a) * r * w, sin(a) * dalam * min(1, w)); if (i) { const u = (i - 1) * S, v = i * S, e = (s + 1) % S; idx.push(u + s, v + s, u + e, u + e, v + s, v + e); } } });
  const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(titikan, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
function goresan(rancangan) {
  const n = rancangan.bagian.length, [awal, tambah] = rancangan.datar ? [.035, min(.006, .09 / n)] : [.055, min(.007, .13 / n)];
  return rancangan.bagian.flatMap((b, i) => {
    const d = awal + tambah * i, isi = [batangGoresan(b.titik, b.tebal / 2, d + .008)]; if (b.isi) isi.push(pelat(b.titik.slice(0, -1), d * 2));
    return isi.map((g) => { if (rancangan.datar) g.rotateX(-PI / 2); return { g, warna: b.warna[0] === "gelap" ? TINTA : WARNA[b.warna[0]], nomor: i, tepi: 0, luar: true, rupa: PEKAT, gerak: GERAK[b.gerak] ?? 0, poros: [0, 0, 0], sumbu: [0, 1, 0], fase: 0 }; });
  });
}

// Rancangan -> daftar potongan yang sudah pada tempatnya. Ulangan ("ulang") dijabarkan di sini.
function potongan(rancangan) {
  if (rancangan.bagian[0].bentuk === "goresan") return goresan(rancangan);
  const hasil = [], acak = acakan(rancangan.bagian.length * 97 + 13);
  rancangan.bagian.forEach((b, nomor) => {
    const u = b.ulang ?? {}, n = u.n ?? 1, q = new T.Quaternion().setFromEuler(new T.Euler(...(b.putar ?? [0, 0, 0]).map((x) => x * PI / 180), "YXZ")), pilihan = b.warna;
    for (let i = 0; i < n; i++) {
      const a = i / n * 2 * PI, d = [...b.di], p = q.clone(); let skala = 1;
      if (u.lingkar) { d[0] += sin(a) * u.lingkar; d[2] += cos(a) * u.lingkar; p.premultiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 1, 0), a)); }
      else if (u.sebar) { const r = Math.sqrt((i + .5) / n), s = i * 2.39996; d[0] += cos(s) * r * u.sebar[0]; d[2] += sin(s) * r * u.sebar[1]; skala = .8 + acak() * .4; p.premultiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 1, 0), acak() * 6)); }
      else if (u.geser) u.geser.forEach((x, k) => { d[k] += x * i; });
      const isi = b.bentuk === "cermin" ? [] : b.bentuk === "batang" ? [[batang(b.di, b.ke, b.ukuran[0] / 2).translate(...d), 0, { tepi: 0 }]] : BENTUK[b.bentuk](b.ukuran), M = b.bentuk === "batang" ? new T.Matrix4() : new T.Matrix4().compose(new T.Vector3(...d), p, new T.Vector3(skala, skala, skala));
      for (const [g, w, o = {}] of isi) {
        g.applyMatrix4(M); const gerak = b.gerak ?? o.gerak, keliling = gerak === "putar" && u.lingkar && !o.sumbu;
        hasil.push({ g, warna: WARNA[w || pilihan[i % pilihan.length]], nomor: nomor + i / n, tepi: o.tepi ?? 32, luar: o.luar !== false, rupa: b.nyala ? NYALA : o.rupa ?? 0, gerak: GERAK[gerak] ?? 0, poros: keliling ? b.di : d, sumbu: new T.Vector3(...(o.sumbu ?? [0, 1, 0])).applyQuaternion(p).toArray(), fase: nomor * 1.7 + i * 2.1 });
      }
    }
  });
  return hasil;
}

// Semua potongan disatukan, jadi satu bangunan cukup beberapa kali gambar walau bunganya banyak.
function satukan(daftar, sifat) {
  const isi = Object.fromEntries(sifat.map(([n]) => [n, []])), idx = []; let mulai = 0;
  for (const [g, nilai] of daftar) {
    const n = g.attributes.position.count;
    for (const [nama, l] of sifat) { const a = g.attributes[nama]; if (a) for (let i = 0; i < n * l; i++) isi[nama].push(a.array[i]); else for (let i = 0; i < n; i++) isi[nama].push(...(typeof nilai[nama] === "function" ? nilai[nama](g, i) : nilai[nama])); }
    if (g.index) for (const i of g.index.array) idx.push(i + mulai); else for (let i = 0; i < n; i++) idx.push(i + mulai);
    mulai += n;
  }
  const o = new T.BufferGeometry(); for (const [nama, l] of sifat) o.setAttribute(nama, new T.Float32BufferAttribute(isi[nama], l)); o.setIndex(idx); o.computeBoundingSphere(); return o;
}

const HIDUP = `attribute vec4 poros, sumbu; attribute vec3 urut; uniform float waktu, kocok; varying vec3 vUrut, letak;
  vec3 hidup(vec3 p){ vec3 o = p - poros.xyz; float g = poros.w, f = sumbu.w; if (g < .5) return p;
    if (g < 1.5) { float h = min(abs(o.y), 3.); o.x += sin(waktu * 1.5 + f) * .075 * h; o.z += cos(waktu * 1.1 + f) * .05 * h; }
    else if (g < 2.5) { float a = waktu * .9; vec3 k = normalize(sumbu.xyz); o = o * cos(a) + cross(k, o) * sin(a) + k * dot(k, o) * (1. - cos(a)); }
    else if (g < 3.5) o.y += sin(waktu * 1.4 + f) * .1; else { float s = sin(waktu * 3. + o.x * 3.5 - o.y * 2. + f) * .07 * min(1., abs(o.x) * 1.5 + abs(o.y) * .4); o += vec3(-sumbu.x, 0., 1.) * s; }
    return poros.xyz + o; }`;
const ACAK = "float acak(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); } float kabut(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(acak(i), acak(i + vec2(1, 0)), f.x), mix(acak(i + vec2(0, 1)), acak(i + vec2(1, 1)), f.x), f.y); }";
// jadi: 0..1 sejauh mana sudah digambar. Tiap potongan punya gilirannya: garisnya dulu, lalu diwarnai.
const GILIR = "varying vec3 vUrut, letak; uniform float jadi; float giliran(){ return clamp((jadi - vUrut.x) / vUrut.y, 0., 1.); }";
const arsiran = (u) => new T.ShaderMaterial({
  side: T.DoubleSide, uniforms: { jadi: u, waktu, kocok, cahaya, malam, skala: { value: 1 } },
  vertexShader: `attribute vec3 warna; attribute float rupa; varying vec3 vW, vN; varying float vR; ${HIDUP}
    void main(){ vec3 p = hidup(position); vUrut = urut; letak = position; vW = warna; vR = rupa; vN = mat3(modelMatrix) * normal; gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.); }`,
  fragmentShader: `varying vec3 vW, vN; varying float vR; uniform vec3 cahaya; uniform float waktu, kocok, malam; ${GILIR} ${ACAK}
    // Goresan pensil: sejajar, tebal-tipisnya tidak rata, dan sedikit berpindah tiap kali digambar ulang.
    float gores(vec2 q, float rapat, float tebal){ q *= rapat; q.y += .5 * sin(q.x * .16 + kocok * 1.3) + .3 * (kabut(vec2(q.x * .35, kocok * 5.)) - .5) + kocok * .37; float n = floor(q.y), g = abs(fract(q.y) - .5) * 2., t = tebal * (.72 + .56 * kabut(vec2(q.x * .22 + n * 7.3, n * 1.7 + kocok * 3.))), w = fwidth(q.y) * 1.3; return mix(1. - smoothstep(t - .3 - w, t + .22 + w, g), tebal * .9, smoothstep(.45, 1.3, w)); }
    void main(){ float p = giliran(), tepi = kabut(letak.xz * 9. + letak.y * 5.); if (p <= .001 || vUrut.z > p * 2.1) discard; bool polos = vUrut.z + tepi * .16 > p * 2.2 - 1.;     // garisnya sudah ada, warnanya belum
      vec3 n = normalize(gl_FrontFacing ? vN : -vN), kertas = vec3(.985, .975, .95); float terang = clamp(dot(n, normalize(vec3(-9., 17., 11.))) * .75 + .3, 0., 1.);
      vec3 a = abs(n); vec2 q = a.y > .7 ? letak.xz : a.x > a.z ? letak.zy : letak.xy; vec2 s = vec2(q.x * .82 + q.y * .57, q.y * .82 - q.x * .57);
      float serat = kabut(gl_FragCoord.xy * .62) * .65 + kabut(gl_FragCoord.xy * .23 + 9.) * .35;
      float isi = max(gores(s, 17., mix(.95, .66, terang)), gores(vec2(s.x * .94 + s.y * .34, s.y * .94 - s.x * .34), 12., .4) * .8); isi = (mix(.62, .5, terang) + .42 * isi) * (.74 + .4 * serat); if (vR > 2.5) isi = mix(isi, 1., .5); vec3 rupa = mix(kertas, vW, clamp(isi, 0., 1.));
      rupa = mix(rupa, vW * vec3(.42, .36, .5), gores(s.yx * vec2(1., -1.), 15., .5) * smoothstep(.5, .12, terang) * .5 * (.7 + .5 * serat));
      if (vR > 1.5 && vR < 2.5) { float r = length(letak.xz) * 5. - waktu * 1.1 + sin(letak.x * 3. + kocok) * .3; rupa = mix(mix(kertas, vW, .42 + .2 * serat), vW * .8, smoothstep(.72, .95, sin(r)) * .75); }
      if (polos) rupa = kertas * (.95 + .06 * serat);
      vec3 sinar = cahaya; if (vR > .5 && vR < 1.5) { rupa = mix(rupa, vec3(1., .9, .55), .35 + .45 * malam); sinar = mix(cahaya, vec3(1.12), malam); }
      gl_FragColor = linearToOutputTexel(vec4(rupa * sinar, 1.)); }`,
});
const goyah = "float goyah(vec3 p, float s){ return sin(p.x * 7. + p.y * 6. + p.z * 6.5 + s * 1.9) * .6 + sin(p.x * 17. - p.y * 14. + p.z * 11. + s * 3.1) * .4; }";
const PENSIL = `uniform vec3 warna; uniform float lapis, kocok; ${GILIR} ${ACAK}
  void main(){ float p = giliran(); if (p <= .001 || vUrut.z > p * 2.1) discard; float tekan = kabut(vec2(dot(letak, vec3(5., 4., 6.)) + kocok * 1.7 + lapis * 9., dot(letak, vec3(-3., 6., 2.)))); float serat = kabut(gl_FragCoord.xy * .7 + kocok * 3.);
    float pekat = smoothstep(lapis * .3 - .12, .3 + lapis * .3, tekan) * (.62 + .5 * serat) * (1. - lapis * .42); if (pekat < .04) discard; gl_FragColor = linearToOutputTexel(vec4(warna, min(.96, pekat))); }`;
// lapis 0: garis utama. lapis 1: garis kedua yang lebih tipis dan meleset, seperti orang mencari bentuknya.
const garisLuar = (u, lapis) => new T.ShaderMaterial({
  side: T.BackSide, transparent: true, depthWrite: false, uniforms: { jadi: u, waktu, kocok, layar, warna: { value: new T.Color(TINTA) }, lapis: { value: lapis } }, fragmentShader: PENSIL,
  vertexShader: `attribute vec3 luar; uniform vec2 layar; uniform float lapis; ${HIDUP} ${goyah}
    void main(){ vUrut = urut; letak = position; vec4 p = projectionMatrix * modelViewMatrix * vec4(hidup(position), 1.); vec3 n = normalize(normalMatrix * luar); float g = goyah(position, kocok + lapis * 5.);
      p.xy += (n.xy * (1.75 + lapis * 1.3 + .7 * g) + lapis * vec2(goyah(position.yzx, kocok + 3.), goyah(position.zxy, kocok + 7.)) * 1.5) * clamp(15. / p.w, .5, 1.9) * 2. / layar * p.w; p.z += lapis * .0004 * p.w; gl_Position = p; }`,
});
const garisLipat = (u, lapis) => new T.ShaderMaterial({
  side: T.DoubleSide, transparent: true, depthWrite: false, uniforms: { jadi: u, waktu, kocok, layar, warna: { value: new T.Color(TINTA) }, lapis: { value: lapis } }, fragmentShader: PENSIL,
  vertexShader: `attribute vec3 ujung; attribute vec2 sisi; uniform vec2 layar; uniform float lapis; ${HIDUP} ${goyah}
    void main(){ vUrut = urut; vec3 q = mix(position, ujung, sisi.y); letak = q; vec4 a = modelViewMatrix * vec4(hidup(position), 1.), b = modelViewMatrix * vec4(hidup(ujung), 1.); if (a.z > -.12 || b.z > -.12) { gl_Position = vec4(2., 2., 2., 1.); return; }
      a.xyz *= .995; b.xyz *= .995; vec4 A = projectionMatrix * a, B = projectionMatrix * b; vec2 arah = normalize((B.xy / B.w - A.xy / A.w) * layar + 1e-4), n = vec2(-arah.y, arah.x); vec4 p = mix(A, B, sisi.y); float g = goyah(q, kocok + lapis * 5.);
      p.xy += (n * (sisi.x * (1. - lapis * .35) * (1. + .3 * g) + goyah(q.zxy, kocok + 2. + lapis * 4.) * (.9 + lapis * 1.3)) + arah * (sisi.y * 2. - 1.) * (.8 + 2.2 * lapis)) * clamp(15. / p.w, .5, 1.9) * 2. / layar * p.w; gl_Position = p; }`,
});

// Cermin sungguhan: memantulkan dunianya, tapi pantulannya pun seperti gambar di atas kertas.
function cermin(b, u) {
  const [l, t] = b.ukuran, g = b.oval ? new T.CircleGeometry(.5, 40) : new T.PlaneGeometry(1, 1); g.scale(l, t, 1);
  const c = new T.Reflector(g, { textureWidth: 420, textureHeight: Math.round(420 * min(2, t / l)), multisample: 2, clipBias: .002, shader: {
    name: "cermin", uniforms: { color: { value: null }, tDiffuse: { value: null }, textureMatrix: { value: null }, jadi: { value: 0 }, kocok: { value: 0 } },
    vertexShader: "uniform mat4 textureMatrix; varying vec4 vUv; varying vec2 v; void main(){ v = uv; vUv = textureMatrix * vec4(position, 1.); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }",
    fragmentShader: `uniform sampler2D tDiffuse; uniform float jadi, kocok; varying vec4 vUv; varying vec2 v; ${ACAK}
      void main(){ float ada = smoothstep(.8, 1., jadi); if (ada < .02) discard; vec4 q = vUv; q.xy += (vec2(kabut(v * 14. + kocok * 3.), kabut(v * 14. + 40. + kocok * 3.)) - .5) * .006 * q.w; vec3 w = texture2DProj(tDiffuse, q).rgb; w = mix(vec3(.93, .96, .97), w * vec3(.95, .985, 1.), .93 * ada);
        float s = v.x + v.y * .55 + .01 * sin(v.y * 30. + kocok); float kilap = smoothstep(.028, .014, abs(s - .52)) + smoothstep(.014, .006, abs(s - .61)); w = mix(w, vec3(1.), kilap * .5 * step(.25, kabut(v * 22. + kocok))); gl_FragColor = linearToOutputTexel(vec4(w, 1.)); }` } });
  c.material.uniforms.jadi = u; c.material.uniforms.kocok = kocok; c.material.side = T.FrontSide;
  c.position.set(b.di[0], b.di[1] + t / 2, b.di[2] + .012); c.rotation.set(...(b.putar ?? [0, 0, 0]).map((x) => x * PI / 180), "YXZ");
  const pantul = c.onBeforeRender; let n = 0;           // digambar ulang tiap tiga bingkai saja, dan tidak di dalam pantulan cermin lain
  c.onBeforeRender = (gl, adegan, kamera) => { if (u.value < .8 || gl.getRenderTarget() || n++ % 3) return; pantul.call(c, gl, adegan, kamera); };
  return c;
}

export class Buatan {
  constructor(b) {
    this.b = b; this.hinggapan = []; this.jadi = { value: b.maju }; this.akar = new T.Group(); this.akar.position.set(b.x, 0, b.z); this.akar.rotation.y = b.arah;
    const p = potongan(b.rancangan), total = max(1, b.rancangan.bagian.length), lama = min(1, 1.6 / total), sebar = 1 - lama;
    const dasar = p.map((x) => { siapkanLuar(x.g); x.g.computeBoundingBox(); const k = x.g.boundingBox, t = max(.05, k.max.y - k.min.y), l = max(.05, k.max.x - k.min.x), datar = t < l * .3, mulai = x.nomor / total * sebar;
      const lokal = (y, q) => datar ? (q - k.min.x) / l : (y - k.min.y) / t; const c = new T.Color(x.warna);
      return { x, nilai: { warna: [c.r, c.g, c.b], rupa: [x.rupa], poros: [...x.poros, x.gerak], sumbu: [...x.sumbu, x.fase], urut: (g, i) => [mulai, lama, min(1, max(0, lokal(g.attributes.position.getY(i), g.attributes.position.getX(i))))] } }; });
    b.rancangan.bagian.forEach((x) => { if (x.bentuk === "bunga" && !x.ulang?.lingkar && !x.ulang?.geser) { const s = sin(b.arah), c = cos(b.arah); this.hinggapan.push([b.x + x.di[0] * c + x.di[2] * s, x.di[1] + x.ukuran[1] + .16, b.z - x.di[0] * s + x.di[2] * c]); } });
    const umum = [["position", 3], ["poros", 4], ["sumbu", 4], ["urut", 3]], tambah = (g, m) => { const o = new T.Mesh(g, m); o.userData.garis = m.side !== T.DoubleSide; this.akar.add(o); return o; };
    if (dasar.length) { this.isi = tambah(satukan(dasar.map(({ x, nilai }) => [x.g, nilai]), [...umum, ["normal", 3], ["warna", 3], ["rupa", 1]]), arsiran(this.jadi)); this.isi.name = "isi"; }
    const pejal = dasar.filter(({ x }) => x.luar), lipat = dasar.filter(({ x }) => x.tepi).map(({ x, nilai }) => [garisTepi(x.g, x.tepi), nilai]).filter(([g]) => g);
    if (pejal.length) { const g = satukan(pejal.map(({ x, nilai }) => [x.g, nilai]), [...umum, ["luar", 3]]); for (const k of [0, 1]) tambah(g, garisLuar(this.jadi, k)); }
    if (lipat.length) { const g = satukan(lipat, [...umum, ["ujung", 3], ["sisi", 2]]); for (const k of [0, 1]) tambah(g, garisLipat(this.jadi, k)); }
    this.cermin = b.rancangan.bagian.filter((x) => x.bentuk === "cermin").slice(0, 1).map((x) => { const c = cermin(x, this.jadi); this.akar.add(c); return c; })[0] ?? null;
    this.akar.traverse((o) => { if (o !== this.isi) o.raycast = () => {}; }); dasar.forEach(({ x }) => x.g.dispose());
    this.tinggi = b.rancangan.tinggi; this.segitiga = this.isi ? this.isi.geometry.index.count / 3 : 0; this.atur(b.maju);
  }
  atur(maju) { this.b.maju = this.jadi.value = min(1, max(0, maju)); if (this.isi) this.isi.castShadow = this.jadi.value > .55; }
  buang() { this.akar.removeFromParent(); this.akar.traverse((o) => { o.geometry?.dispose(); o.material?.dispose?.(); }); this.cermin?.getRenderTarget().dispose(); }
}
