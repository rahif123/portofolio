// Kuas: dunianya digambar seperti di atas kertas. Garis tinta yang sedikit goyah, bidang bersegi, bayangan titik-titik, dan krayon.
import * as T from "../pustaka/three.js";
export const TINTA = 0x2a2430;
// Warna Tsumii
export const W = { rambut: 0x625c97, rambut2: 0x453f74, kulit: 0xfbf1e1, jaket: 0x454159, toska: 0x4fa8a3, kemeja: 0xfffaf5, rok: 0x7d76a8, dasi: 0x57507a, merah: 0xf59ab3, emas: 0xffd98a };
// Warna dunianya: kertas dan abu-abu. Warna hanya datang dari krayon.
export const K = { kertas: 0xf9f7f1, abu: 0xe0e0d9, abu2: 0xcdcdc6, gelap: 0x5c575f, merah: 0xe8604c, kuning: 0xe6ae2b, biru: 0x4aa9dc, hijau: 0x43a382, ungu: 0x8d63c9, jambu: 0xee86a4 };

// Dipakai bersama semua bahan: ukuran layar, kerapatan piksel, warna cahaya, dan detak goyangan garis.
export const layar = { value: new T.Vector2(1000, 700) }, skala = { value: 1 }, cahaya = { value: new T.Color(1, 1, 1) }, detak = { value: 0 };
const cat = new Map();
// titik: kepekatan bayangan titik-titik. coret: warna krayon yang diarsirkan di atas dasarnya. rapat: kerapatan arsirannya.
// lukis: warnanya dari titik model, dengan bayangan lembut bersapuan kuas (dipakai badan Tsumii).
export function bahan(warna, { titik = .42, coret = null, rapat = 3.2, lukis = false, ...lain } = {}) {
  if (lukis) { titik = 0; lain = { vertexColors: true, flatShading: false, ...lain }; }
  const k = [warna, titik, coret, rapat, lukis, JSON.stringify(lain)].join();
  if (cat.has(k)) return cat.get(k);
  const m = new T.MeshLambertMaterial({ color: warna, flatShading: true, ...lain }), u = { layarSkala: skala, cahaya, titik: { value: titik }, krayon: { value: new T.Color(coret ?? 0) }, rapat: { value: rapat } };
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, u);
    s.vertexShader = s.vertexShader.replace("#include <common>", `#include <common>\nvarying vec3 letak;${lukis === "rambut" ? " attribute vec3 asal;" : ""}`).replace("#include <begin_vertex>", `#include <begin_vertex>\nletak = ${lukis === "rambut" ? "asal" : "position"};`);
    s.fragmentShader = s.fragmentShader.replace("#include <common>", `#include <common>
      varying vec3 letak; uniform float layarSkala, titik, rapat; uniform vec3 cahaya, krayon;
      float acak(vec3 p){ return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453); }
      float kabut(vec3 p){ vec3 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(mix(acak(i), acak(i + vec3(1, 0, 0)), f.x), mix(acak(i + vec3(0, 1, 0)), acak(i + vec3(1, 1, 0)), f.x), f.y), mix(mix(acak(i + vec3(0, 0, 1)), acak(i + vec3(1, 0, 1)), f.x), mix(acak(i + vec3(0, 1, 1)), acak(i + vec3(1, 1, 1)), f.x), f.y), f.z); }
      float arsir(vec3 p){ vec2 q = vec2(p.x * .8 + p.y * .5 + p.z * .4, p.y * .85 - p.x * .5 + p.z * .35) * rapat; q.y += .2 * sin(q.x * 1.7) + .1 * sin(q.x * 4.9 + 1.);
        float g = abs(fract(q.y) - .5) * 2., n = floor(q.y), t = .33 + .12 * sin(q.x * 2.6 + n * 1.9) + .07 * sin(q.x * 31. + n * 5.) * sin(q.x * 17. - n * 3.), w = fwidth(q.y) * 2.; return mix(1. - smoothstep(t - w - .05, t + w + .05, g), .36, smoothstep(.7, 2., w)); }`)
      .replace("#include <lights_lambert_fragment>", "#include <lights_lambert_fragment>\nmaterial.diffuseColor = vec3(1.);")
      .replace("#include <opaque_fragment>", `
      float terang = reflectedLight.directDiffuse.r, gelap = 1. - smoothstep(.08, .3, terang); vec3 rupa = diffuseColor.rgb;
      ${coret === null ? "" : "rupa = mix(rupa, krayon, arsir(letak) * .92);"}
      ${lukis === "kulit" ? "rupa *= mix(vec3(.97, .935, .925), vec3(1.), smoothstep(.0, .5, terang)) * mix(vec3(.95, .925, .925), vec3(1.), smoothstep(-.5, -.1, letak.y));" : lukis ? `float sapu = kabut(letak * vec3(9., 5., 9.) + kabut(letak * 6.) * 2.) * .65 + kabut(letak * vec3(26., 13., 26.)) * .35 - .5, siang = smoothstep(.02, .62, terang + sapu * .32); rupa *= mix(vec3(.74, .67, .86), vec3(1.05, 1.03, 1.), siang) * (1. + sapu * .3);` : ""}
      rupa *= titik > 0. ? mix(.86, 1., smoothstep(.0, .6, terang)) : 1.;
      vec2 kisi = mat2(.7071, .7071, -.7071, .7071) * gl_FragCoord.xy / (layarSkala * 4.4); float jari = .33 * gelap, halus = .8 / (layarSkala * 4.4);
      rupa *= 1. - titik * step(.02, gelap) * (1. - smoothstep(jari - halus, jari + halus, length(fract(kisi) - .5)));
      outgoingLight = rupa * cahaya;
      #include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => "kertas" + (coret === null ? 0 : 1) + (lukis || "");
  cat.set(k, m); return m;
}

const goyah = "float goyah(vec3 p, float s){ return sin(p.x * 9. + p.y * 7. + p.z * 8. + s) * .6 + sin(p.x * 21. - p.y * 17. + p.z * 13. + s * 2.3) * .4; }";
const bahanGaris = new Map();
function tinta(tebal, goyang, tepi, warna = TINTA) {
  const k = `${tebal},${goyang},${tepi},${warna}`;
  if (!bahanGaris.has(k)) bahanGaris.set(k, new T.ShaderMaterial({
    side: tepi ? T.DoubleSide : T.BackSide, uniforms: { layar, detak, tebal: { value: tebal }, goyang: { value: goyang }, warna: { value: new T.Color(warna) } },
    vertexShader: tepi ? `attribute vec3 ujung; attribute vec2 sisi; uniform vec2 layar; uniform float tebal, goyang, detak; ${goyah}
      void main(){ vec4 a = modelViewMatrix * vec4(position, 1.), b = modelViewMatrix * vec4(ujung, 1.); if (a.z > -.12 || b.z > -.12) { gl_Position = vec4(2., 2., 2., 1.); return; }
        a.xyz *= .996; b.xyz *= .996; vec4 A = projectionMatrix * a, B = projectionMatrix * b; vec2 arah = normalize((B.xy / B.w - A.xy / A.w) * layar + 1e-4), n = vec2(-arah.y, arah.x);
        vec4 p = mix(A, B, sisi.y); vec3 q = mix(position, ujung, sisi.y); float g = goyah(q, detak);
        p.xy += (n * (sisi.x * tebal * .5 * (1. + .5 * goyang * g) + goyang * goyah(q.zxy, detak + 2.) * .9) + arah * (sisi.y * 2. - 1.) * (.4 + .9 * goyang)) * clamp(15. / p.w, .5, 1.9) * 2. / layar * p.w; gl_Position = p; }`
      : `attribute vec3 luar; uniform vec2 layar; uniform float tebal, goyang, detak; ${goyah}
      void main(){ vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 1.); vec3 n = normalize(normalMatrix * luar);
        p.xy += n.xy * tebal * (1. + goyang * .55 * goyah(position, detak)) * clamp(15. / p.w, .5, 1.9) * 2. / layar * p.w; gl_Position = p; }`,
    fragmentShader: "uniform vec3 warna; void main(){ gl_FragColor = linearToOutputTexel(vec4(warna, 1.)); }",
  }));
  return bahanGaris.get(k);
}

// Normal yang dirata-ratakan menurut letak titik, supaya garis di sudut yang tajam tidak putus.
export function siapkanLuar(g) {
  if (g.attributes.luar) return;
  const p = g.attributes.position, n = g.attributes.normal, isi = new Map(), kunci = (i) => `${p.getX(i).toFixed(3)},${p.getY(i).toFixed(3)},${p.getZ(i).toFixed(3)}`;
  for (let i = 0; i < p.count; i++) { const k = kunci(i), v = isi.get(k) ?? [0, 0, 0]; v[0] += n.getX(i); v[1] += n.getY(i); v[2] += n.getZ(i); isi.set(k, v); }
  const o = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) { const v = isi.get(kunci(i)), l = Math.hypot(...v) || 1; o.set(v.map((x) => x / l), i * 3); }
  g.setAttribute("luar", new T.BufferAttribute(o, 3));
}

// Garis di lipatan yang tajam dan di tepi yang terbuka: tiap ruas menjadi pita tipis yang selalu menghadap layar.
export function garisTepi(g, sudut) {
  const p = new T.EdgesGeometry(g, sudut).attributes.position, a = [], b = [], s = [], ix = []; if (!p?.count) return null;
  for (let i = 0; i < p.count; i += 2) {
    const u = [p.getX(i), p.getY(i), p.getZ(i)], v = [p.getX(i + 1), p.getY(i + 1), p.getZ(i + 1)], n = Math.min(8, Math.ceil(Math.hypot(u[0] - v[0], u[1] - v[1], u[2] - v[2]) / .45)) || 1, di = (t) => u.map((x, k) => x + (v[k] - x) * t);
    for (let j = 0; j < n; j++) { const m = a.length / 3, A = di(j / n), B = di((j + 1) / n); for (const [x, y] of [[-1, 0], [1, 0], [-1, 1], [1, 1]]) { a.push(...A); b.push(...B); s.push(x, y); } ix.push(m, m + 1, m + 2, m + 2, m + 1, m + 3); }
  }
  const o = new T.BufferGeometry(); o.setAttribute("position", new T.Float32BufferAttribute(a, 3)); o.setAttribute("ujung", new T.Float32BufferAttribute(b, 3)); o.setAttribute("sisi", new T.Float32BufferAttribute(s, 2)); o.setIndex(ix);
  return o;
}

// garis: tebal garis luar. sudut: lipatan setajam ini (derajat) ikut digaris. goyang: seberapa goyah tangannya.
export function benda(g, warna, { garis = 2, bayang = true, lain, sudut = 0, goyang = .35, tinta: wt } = {}) {
  const m = new T.Mesh(g, typeof warna === "number" ? bahan(warna, lain) : warna), tambah = (x, b) => { const l = new T.Mesh(x, b); l.raycast = () => {}; l.userData.garis = true; m.add(l); };
  m.castShadow = bayang; m.receiveShadow = bayang;
  if (garis) { siapkanLuar(g); tambah(g, tinta(garis, goyang, false, wt)); }
  if (sudut) { const t = garisTepi(g, sudut); if (t) tambah(t, tinta(Math.max(1.4, garis * .95), goyang, true)); }
  return m;
}
// Acak yang selalu sama untuk benih yang sama
export const acakan = (r) => () => (r = (r * 16807) % 2147483647) / 2147483647;
export const taruh = (m, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => { m.position.set(x, y, z); m.rotation.set(rx, ry, rz); return m; };
export const kelompok = (...isi) => { const g = new T.Group(); g.add(...isi); return g; };

export const bola = (r, sx = 1, sy = 1, sz = 1, n = 10) => { const g = new T.SphereGeometry(r, n, Math.max(4, Math.ceil(n * .6))); g.scale(sx, sy, sz); g.computeVertexNormals(); return g; };
export const tabung = (a, b, t, n = 8) => new T.CylinderGeometry(a, b, t, n, Math.max(1, Math.round(t / .6)));
export const putaran = (titik, n = 10, dari = 0, sejauh = Math.PI * 2) => new T.LatheGeometry((titik[0][1] > titik.at(-1)[1] ? [...titik].reverse() : titik).map(([x, y]) => new T.Vector2(x, y)), n, dari, sejauh);
export const kotak = (x, y, z) => new T.BoxGeometry(x, y, z);
// Permukaan dari titik dan segitiga
export function jaring(titik, segitiga) { const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(titik.flat(), 3)); g.setIndex(segitiga.flat()); g.computeVertexNormals(); return g; }
// Selembar kertas potongan: titik tepinya berurutan
export const lembar = (titik) => jaring(titik, titik.slice(2).map((_, i) => [0, i + 1, i + 2]));

// Sebilah: potongan pipih yang mengikuti lengkung kepala. baris = [sudut kiri, sudut kanan, tinggi], dari atas ke ujungnya. jari(sudut, tinggi) = letaknya.
export function bilah(baris, jari, tebal = .06) {
  const p = [], t = [], n = baris.length, di = (a, y, r) => { const [rx, rz] = jari(a, y); return [Math.sin(a) * (rx + r), y, Math.cos(a) * (rz + r)]; };
  for (const [a, b, y, maju = 0] of baris) { const c = (a + b) / 2, l = y === baris.at(-1)[2] ? tebal * .25 : tebal; p.push(di(a, y, maju), di(c, y, maju + l * .6), di(b, y, maju), di(a, y, maju - l), di(b, y, maju - l)); }
  for (let i = 0; i < n - 1; i++) { const A = i * 5, B = A + 5; for (const [q, r] of [[0, 1], [1, 2], [2, 4], [4, 3], [3, 0]]) t.push([A + q, B + q, A + r], [A + r, B + q, B + r]); }
  const z = (n - 1) * 5; t.push([0, 1, 3], [1, 4, 3], [1, 2, 4], [z, z + 3, z + 1], [z + 1, z + 3, z + 4], [z + 1, z + 4, z + 2]);
  return jaring(p, t);
}

// Seuntai: kurva Bezier (4 titik) dengan penampang lonjong yang meruncing di ujung.
export function untai(p, lebar, tebal, luar = [0, 0, 1], profil = (t) => Math.min(1, .72 + t * 1.2) * Math.pow(Math.max(0, 1 - Math.pow(t, 2.3)), .75), ruas = 7, sisi = 5) {
  const [a, b, c, d] = p.map((v) => new T.Vector3(...v)), pos = [], idx = [], arahLuar = new T.Vector3(...luar);
  for (let i = 0; i <= ruas; i++) {
    const t = i / ruas, u = 1 - t;
    const q = new T.Vector3().addScaledVector(a, u * u * u).addScaledVector(b, 3 * u * u * t).addScaledVector(c, 3 * u * t * t).addScaledVector(d, t * t * t);
    const s = new T.Vector3().addScaledVector(b.clone().sub(a), u * u).addScaledVector(c.clone().sub(b), 2 * u * t).addScaledVector(d.clone().sub(c), t * t).normalize();
    const kiri = new T.Vector3().crossVectors(s, arahLuar).normalize(), n = new T.Vector3().crossVectors(kiri, s).normalize(), w = profil(t);
    for (let j = 0; j < sisi; j++) { const f = (j / sisi) * Math.PI * 2, v = q.clone().addScaledVector(kiri, Math.cos(f) * lebar * w).addScaledVector(n, Math.sin(f) * tebal * w); pos.push(v.x, v.y, v.z); }
  }
  for (let i = 0; i < ruas; i++) for (let j = 0; j < sisi; j++) { const k = (j + 1) % sisi, A = i * sisi + j, B = i * sisi + k, C = A + sisi, D = B + sisi; idx.push(A, C, B, B, C, D); }
  pos.push(a.x, a.y, a.z); const z = pos.length / 3 - 1;
  for (let j = 0; j < sisi; j++) idx.push(z, j, (j + 1) % sisi);
  const g = new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  return g;
}

// --- gambar datar: kanvas yang ditempel ------------------------------------
export function kanvas(l, t, lukis) { const c = document.createElement("canvas"); c.width = l; c.height = t; const x = c.getContext("2d"); x.lineCap = x.lineJoin = "round"; lukis(x); const k = new T.CanvasTexture(c); k.colorSpace = T.SRGBColorSpace; k.anisotropy = 4; return k; }
// Garis tangan: melewati titik-titiknya dua kali, sedikit meleset
export function goresan(x, titik, tebal, warna = "#2a2430", meleset = 1.6) {
  if (x.pinggir) { tebal += x.pinggir; warna = "#fffefa"; }
  x.strokeStyle = warna;
  for (const k of [0, 1]) { x.lineWidth = tebal * (k ? .7 : 1); x.beginPath(); titik.forEach(([a, b], i) => { const p = a + Math.sin(i * 2.7 + k * 4) * meleset, q = b + Math.cos(i * 3.1 + k * 2) * meleset; if (i) x.lineTo(p, q); else x.moveTo(p, q); }); x.stroke(); }
}
export const lengkung = (cx, cy, r, a, b, n = 14, ry = r) => Array.from({ length: n + 1 }, (_, i) => { const q = a + (b - a) * i / n; return [cx + Math.cos(q) * r, cy + Math.sin(q) * ry]; });

// Tanda kecil di atas kepalanya, digambar tangan
const PI = Math.PI, hati = Array.from({ length: 25 }, (_, i) => { const t = i / 24 * 2 * PI; return [64 + 2.6 * 16 * Math.sin(t) ** 3, 60 - 2.6 * (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t))]; });
const isi = (x, titik, warna) => { x.fillStyle = x.pinggir ? "#fffefa" : warna; x.beginPath(); titik.forEach(([a, b], i) => i ? x.lineTo(a, b) : x.moveTo(a, b)); x.closePath(); x.fill(); };
const LUKIS = {
  "?": (x) => { goresan(x, [...lengkung(64, 42, 23, -PI * .95, PI * .32, 12), [66, 72], [65, 82]], 12); goresan(x, [[65, 104], [66, 105]], 14); },
  "!": (x) => { goresan(x, [[65, 18], [64, 50], [64, 78]], 13); goresan(x, [[64, 104], [65, 105]], 14); },
  "…": (x) => { for (const a of [32, 64, 96]) goresan(x, [[a, 66], [a + 1, 67]], 15); },
  "♪": (x) => { isi(x, lengkung(48, 98, 17, 0, 2 * PI, 14, 13), "#2a2430"); goresan(x, [[64, 96], [64, 58], [65, 20]], 8); goresan(x, [[65, 20], [80, 38], [92, 48], [90, 66]], 9); },
  "♥": (x) => { isi(x, hati, "#e8607e"); goresan(x, hati, 5, "#a93a57"); },
  "#": (x) => { for (const [a, b, u, v] of [[26, 26, 0, .5], [102, 26, .5, 1], [102, 102, 1, 1.5], [26, 102, 1.5, 2]]) goresan(x, lengkung(a, b, 27, u * PI, v * PI, 8), 11, "#7d1626"); },
  z: (x) => goresan(x, [[36, 34], [90, 33], [38, 94], [94, 94]], 12),
  "💧": (x) => { for (const [a, b, r] of [[28, 52, 12], [64, 70, 15], [100, 46, 11]]) { const t = [[a + r * .5, b - r * 2.1], ...lengkung(a, b, r, -PI * .15, PI * 1.05, 12)]; isi(x, t, "#8fd0ee"); goresan(x, [...t, t[0]], 4, "#3f8fb8"); } },
};
const tanda = new Map();
export function cap(teks) {
  if (!tanda.has(teks)) tanda.set(teks, new T.SpriteMaterial({ map: kanvas(128, 128, (x) => { const l = LUKIS[teks] ?? LUKIS["!"]; x.pinggir = 13; l(x); x.pinggir = 0; l(x); }), transparent: true, depthTest: false }));
  const s = new T.Sprite(tanda.get(teks).clone()); s.renderOrder = 9; return s;
}
