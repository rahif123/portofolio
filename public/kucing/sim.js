// Dunia, badan kucing, dan otaknya. Dipakai sama persis oleh latihan di Node dan halaman di browser.
(function (root, make) {
  if (typeof module === "object" && module.exports) module.exports = make(require("planck"));
  else root.Sim = make(root.planck);
})(typeof self !== "undefined" ? self : this, function (pl) {
  "use strict";
  const V = pl.Vec2, DT = 1 / 60;
  const IN = 22, HID = 12, OUT = 8, GEN = (IN + 1) * HID + (HID + 1) * OUT;
  // irama (rad/dtk), kecepatan yang dihargai (m/dtk), kelembutan otot (0..1), batas cepat sendi, dan bobot penilaian
  const ATUR = { irama: 7.2, laju: 1.2, otot: 0.2, sendi: 12, langkah: 0.6, miring: 6, guncang: 0.05, lompat: 1, jongkok: 3, melayang: 0.8, tiru: 1.1, duluan: 0.07, pinggul: 0.5, lutut: 0.6, tinggi: 0.64, kuat: 4, kaku: 11 };
  const PAHA = 0.36, BETIS = 0.36, TINGGI = 0.78;
  // pangkal paha: depan-dekat, depan-jauh, belakang-dekat, belakang-jauh
  const KAKI = [[0.46, 1], [0.38, 1], [-0.46, -1], [-0.38, -1]];
  const acak = (s) => () => { s |= 0; s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  // Siklus jalan kucing empat ketukan: belakang kiri, depan kiri, belakang kanan, depan kanan. Tiap kaki menapak 64% waktu.
  // Dibuat sendiri dari pengamatan kucing berjalan. f = 0 saat telapak mendarat. x, y = telapak dari pangkal paha; c = pergelangan (kaki depan: lipatannya terhadap lengan bawah); d = telapak.
  const FASE = [0.75, 0.25, 0.5, 0], TAPAK = 0.64, pecah = (x) => x - Math.floor(x);
  const kurva = (K, f) => { let i = 0; while (i < K.length - 2 && f >= K[i + 1][0]) i++; const [a, u] = K[i], [b, v] = K[i + 1], q = Math.max(0, Math.min(1, (f - a) / (b - a))); return u + (v - u) * q * q * (3 - 2 * q); };
  const CD = { depan: { x: [0.26, -0.24], naik: 0.085, c: [[0, 0], [0.45, 0], [0.64, -0.12], [0.78, -0.32], [0.94, -0.04], [1, 0]], d: [[0, 0.05], [0.1, 0], [0.5, 0], [0.64, -0.55], [0.78, -0.85], [0.94, 0.08], [1, 0.05]] },
    belakang: { x: [0.2, -0.3], naik: 0.065, c: [[0, -0.1], [0.3, -0.18], [0.5, -0.42], [0.64, -0.85], [0.76, -0.75], [0.9, -0.15], [1, -0.1]], d: [[0, 0.05], [0.1, 0], [0.48, 0], [0.64, -0.65], [0.76, -0.95], [0.92, 0.1], [1, 0.05]] } };
  function jejak(depan, f) {
    const K = depan ? CD.depan : CD.belakang, [a, b] = K.x, H = ATUR.tinggi; let x, y = -H;
    if (f < TAPAK) x = a + ((b - a) * f) / TAPAK;
    else { const u = (f - TAPAK) / (1 - TAPAK), m = ((b - a) * (1 - TAPAK)) / TAPAK, u2 = u * u, u3 = u2 * u; x = (2 * u3 - 3 * u2 + 1) * b + (u3 - 2 * u2 + u) * m + (3 * u2 - 2 * u3) * a + (u3 - u2) * m; y += K.naik * Math.sin(Math.PI * Math.pow(u, 0.85)) ** 1.3; }
    return { x, y, c: kurva(K.c, f), d: kurva(K.d, f), napak: f < TAPAK };
  }
  /** Sudut pinggul dan lutut yang membawa telapak ke titik itu. */
  function sendi(arah, q) {
    const a = PAHA, b = BETIS - 0.03, d = Math.min(a + b - 0.002, Math.hypot(q.x, q.y)), A = Math.acos(Math.max(-1, Math.min(1, (a * a + d * d - b * b) / (2 * a * d)))), B = Math.acos(Math.max(-1, Math.min(1, (d * d - a * a - b * b) / (2 * a * b))));
    return [Math.atan2(q.x, -q.y) - arah * A, arah * B - 0.06];
  }
  const fase = (k, i, maju = 0) => pecah(((k.t + maju) * ATUR.irama) / (2 * Math.PI) + 0.06 - FASE[i]);
  const gauss = (r) => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(6.283185307 * r());

  /** Tinggi tanah tiap 0,25 m. 24 titik pertama (6 m) selalu datar untuk tempat mulai. */
  function medan(jenis, benih = 1, n = 420) {
    const r = acak(benih * 7919 + 13), h = new Array(n).fill(0);
    if (jenis === "bukit") { const a = r() * 6, b = r() * 6; for (let i = 24; i < n; i++) { const x = (i - 24) * 0.25, m = Math.min(1, x / 6); h[i] = m * (0.32 * (Math.sin(x * 0.62 + a) - Math.sin(a)) + 0.16 * (Math.sin(x * 1.37 + b) - Math.sin(b))); } }
    if (jenis === "tangga") { let y = 0, i = 24; while (i < n) { const naik = r() < 0.6 ? 1 : -1, k = 2 + Math.floor(r() * 4); for (let q = 0; q < k && i < n; q++) { y += naik * (0.09 + r() * 0.07); const l = 4 + Math.floor(r() * 3); for (let z = 0; z < l && i < n; z++) h[i++] = y; } } }
    if (jenis === "kasar") for (let i = 24; i < n; i++) h[i] = h[i - 1] * 0.8 + (r() - 0.5) * 0.24;
    return h;
  }
  const tinggi = (h, x) => { const i = (x + 3) / 0.25, a = Math.max(0, Math.min(h.length - 2, Math.floor(i))); return h[a] + (h[a + 1] - h[a]) * Math.max(0, Math.min(1, i - a)); };

  function kucing(gen, h, opsi = {}) {
    const w = new pl.World(V(0, -10)), licin = opsi.licin ? 0.25 : 0.95;
    const tanah = w.createBody();
    tanah.createFixture(new pl.Chain(h.map((y, i) => V(i * 0.25 - 3, y)), false), { friction: licin, filterCategoryBits: 1 });
    const F = (d, f) => ({ density: d, friction: f, restitution: 0, filterCategoryBits: 2, filterMaskBits: 1 });
    const badan = w.createDynamicBody(V(0, TINGGI + 0.05));
    badan.createFixture(new pl.Box(0.56, 0.17), F(1.6, 0.4));
    badan.createFixture(new pl.Box(0.2, 0.18, V(0.74, 0.3), 0), F(0.7, 0.4));
    const kaki = KAKI.map(([x, arah]) => {
      const y = TINGGI - 0.02;
      const paha = w.createDynamicBody(V(x, y - PAHA / 2));
      paha.createFixture(new pl.Box(0.075, PAHA / 2), F(1.1, 0.4));
      const betis = w.createDynamicBody(V(x, y - PAHA - BETIS / 2));
      betis.createFixture(new pl.Box(0.05, BETIS / 2 - 0.03), F(1, 0.5));
      betis.createFixture(new pl.Circle(V(0.02, -BETIS / 2 + 0.03), 0.065), F(1, 1.3));
      const pinggul = w.createJoint(new pl.RevoluteJoint({ enableLimit: true, lowerAngle: -0.95, upperAngle: 0.95, enableMotor: true, maxMotorTorque: ATUR.kuat, motorSpeed: 0 }, badan, paha, V(x, y)));
      // Lutut belakang dan siku depan menekuk ke arah berlawanan, seperti kucing asli.
      const lutut = w.createJoint(new pl.RevoluteJoint({ enableLimit: true, lowerAngle: arah > 0 ? -0.15 : -1.5, upperAngle: arah > 0 ? 1.5 : 0.15, enableMotor: true, maxMotorTorque: ATUR.kuat * 0.8, motorSpeed: 0 }, paha, betis, V(x, y - PAHA)));
      return { paha, betis, pinggul, lutut, arah, napak: 0 };
    });
    const k = { w, badan, kaki, h, gen, t: 0, n: 0, hidup: true, jarak: 0, maju: 0, cocok: 0, otot: new Float32Array(OUT), masuk: new Float32Array(IN), hid: new Float32Array(HID), keluar: new Float32Array(OUT), jauh: 0, diam: 0, r: opsi.goyang === undefined ? null : acak(opsi.goyang * 104729 + 7) };
    // Gangguan kecil, supaya kucing tidak bisa menang dengan menghafal satu lari yang sama persis.
    if (k.r) { badan.setAngularVelocity((k.r() - 0.5) * 1.2); badan.setLinearVelocity(V((k.r() - 0.3) * 0.6, 0)); }
    w.on("begin-contact", (c) => sentuh(c, 1)); w.on("end-contact", (c) => sentuh(c, -1));
    function sentuh(c, d) {
      const a = c.getFixtureA().getBody(), b = c.getFixtureB().getBody(), o = a === tanah ? b : a;
      if (o === badan && d > 0) k.jatuh = true;
      for (const q of kaki) if (o === q.betis) q.napak += d;
    }
    return k;
  }
  function pikir(k) {
    const { masuk: m, hid, keluar: o, gen: g, badan, h } = k, p = badan.getPosition(), v = badan.getLinearVelocity();
    let i = 0;
    for (const q of k.kaki) { m[i++] = q.pinggul.getJointAngle(); m[i++] = q.lutut.getJointAngle() * q.arah - 0.6; }
    m[i++] = badan.getAngle() * 2; m[i++] = badan.getAngularVelocity() * 0.4; m[i++] = v.x * 0.5; m[i++] = v.y * 0.5;
    for (const q of k.kaki) m[i++] = q.napak > 0 ? 1 : 0;
    const y0 = tinggi(h, p.x); for (const d of [0.5, 0.9, 1.3, 1.8]) m[i++] = (tinggi(h, p.x + d) - y0) * 3;
    m[i++] = Math.sin(k.t * ATUR.irama); m[i++] = Math.cos(k.t * ATUR.irama);
    if (k.r) for (let q = 0; q < 20; q++) m[q] += (k.r() - 0.5) * 0.08;
    let a = 0;
    for (let j = 0; j < HID; j++) { let s = g[a++]; for (let q = 0; q < IN; q++) s += g[a++] * m[q]; hid[j] = Math.tanh(s); }
    for (let j = 0; j < OUT; j++) { let s = g[a++]; for (let q = 0; q < HID; q++) s += g[a++] * hid[q]; o[j] = Math.tanh(s); }
  }
  function gerakkan(k) {
    // Otak tidak menggerakkan kaki dari nol: ia menambah atau mengurangi siklus jalan bawaan.
    // Otot tidak bisa berubah arah seketika, jadi perintah otak diikuti pelan-pelan.
    for (let j = 0; j < OUT; j++) k.otot[j] += (k.keluar[j] - k.otot[j]) * ATUR.otot;
    k.kaki.forEach((q, j) => {
      const u = k.otot, dasar = sendi(q.arah, jejak(j < 2, fase(k, j, ATUR.duluan))), tp = dasar[0] + ATUR.pinggul * u[j * 2], tl = dasar[1] + q.arah * ATUR.lutut * u[j * 2 + 1];
      const jepit = (x) => Math.max(-ATUR.sendi, Math.min(ATUR.sendi, x));
      q.pinggul.setMotorSpeed(jepit((tp - q.pinggul.getJointAngle()) * ATUR.kaku)); q.lutut.setMotorSpeed(jepit((tl - q.lutut.getJointAngle()) * ATUR.kaku));
    });
  }
  function langkah(k) {
    if (!k.hidup) return;
    if (k.n % 2 === 0) pikir(k);
    gerakkan(k);
    if (k.r && k.n % 72 === 71) { const v = k.badan.getLinearVelocity(); k.badan.setLinearVelocity(V(v.x + (k.r() - 0.5) * 0.6, v.y + (k.r() - 0.5) * 0.4)); }
    k.w.step(DT, 8, 3); k.n++; k.t += DT;
    const x = k.badan.getPosition().x; k.jarak = x;
    // Langkah kucing: tiap kaki menapak pada gilirannya, dan geraknya tidak jauh dari siklus jalan.
    const v = k.badan.getLinearVelocity(), A = ATUR, N = k.kaki, nol = !N.some((q) => q.napak > 0); let c = 0, beda = 0;
    N.forEach((q, i) => { const f = fase(k, i), z = sendi(q.arah, jejak(i < 2, f)); c += (q.napak > 0) === (f < TAPAK) ? 0.25 : -0.25; beda += (q.pinggul.getJointAngle() - z[0]) ** 2 + 0.5 * (q.lutut.getJointAngle() - z[1]) ** 2; }); k.cocok += (c - k.cocok) * 0.05;
    const a = k.badan.getAngle(), jk = Math.max(0, 0.68 - (k.badan.getPosition().y - tinggi(k.h, x)));
    // Mutu gaya jalan, 0 sampai 1. Tiap meter dihargai sebesar mutunya.
    const mutu = (1 - A.langkah + A.langkah * Math.max(0, k.cocok)) * (nol ? 1 - A.melayang : 1) * Math.exp(-A.tiru * beda - A.miring * a * a - A.lompat * v.y * v.y - A.guncang * k.badan.getAngularVelocity() ** 2 - A.jongkok * jk);
    k.maju += Math.max(0, Math.min(v.x, A.laju)) * mutu * DT;
    if (x > k.jauh + 0.1) { k.jauh = x; k.diam = 0; } else k.diam += DT;
    if (k.jatuh || Math.abs(k.badan.getAngle()) > 1.2) { k.hidup = false; k.sebab = "jatuh"; }
    else if (k.diam > 2.5) { k.hidup = false; k.sebab = "diam"; }
  }
  /** Makin jauh makin bagus, asal kakinya melangkah bergantian. Badan miring, terguncang, melompat, atau jatuh mengurangi nilai. */
  const nilai = (k) => k.maju - (k.sebab === "jatuh" ? 0.5 : 0);
  function coba(gen, h, detik = 15, opsi) { const k = kucing(gen, h, opsi); while (k.hidup && k.t < detik) langkah(k); return k; }

  /** Seleksi: kucing terbaik jadi induk, anaknya diubah sedikit secara acak. */
  class Kawanan {
    constructor(n = 40, benih = 1) { this.r = acak(benih); this.n = n; this.ke = 1; this.s = 0.25; this.gen = Array.from({ length: n }, () => Float32Array.from({ length: GEN }, () => gauss(this.r) * 0.4)); }
    lanjut(skor) {
      const u = skor.map((s, i) => [s, i]).sort((a, b) => b[0] - a[0]).map((v) => this.gen[v[1]]), r = this.r, N = Math.max(4, Math.round(this.n / 5));
      const baru = [u[0], u[1]];
      while (baru.length < this.n) {
        const a = u[Math.floor(r() * r() * N)], b = u[Math.floor(r() * N)], silang = r() < 0.5, laju = r() < 0.5 ? 0.12 : 0.5, s = this.s * (r() < 0.3 ? 2 : r() < 0.5 ? 1 : 0.4);
        const c = new Float32Array(GEN);
        for (let i = 0; i < GEN; i++) c[i] = (silang && r() < 0.3 ? b[i] : a[i]) + (r() < laju ? gauss(r) * s : 0);
        baru.push(c);
      }
      this.gen = baru; this.ke++; this.s = Math.max(0.08, this.s * 0.995);
    }
  }
  return { medan, tinggi, kucing, langkah, pikir, nilai, coba, Kawanan, acak, GEN, IN, HID, OUT, DT, PAHA, BETIS, ATUR, FASE, TAPAK, jejak, sendi, fase };
});
