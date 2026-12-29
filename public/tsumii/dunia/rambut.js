// Fisika rambut: tiap helai adalah rantai RUAS titik. Akarnya menempel di kepala; makin ke ujung makin lentur, jadi ujungnya
// tertinggal saat dia bergerak, mengayun saat dia berhenti, dan tetap jatuh ke bawah saat kepalanya miring. Tanpa three.js supaya bisa diuji.
const { min, max, sqrt, exp, sin, cos, atan2, hypot, ceil } = Math;
export const RUAS = 7;
const halus = (x) => { x = min(1, max(0, x)); return x * x * (3 - 2 * x); };
const kali = (m, x, y, z, w, o) => { o[0] = m[0] * x + m[4] * y + m[8] * z + m[12] * w; o[1] = m[1] * x + m[5] * y + m[9] * z + m[13] * w; o[2] = m[2] * x + m[6] * y + m[10] * z + m[14] * w; return o; };
// Kepala sebagai elips. Tiap helai menjaga jaraknya sendiri ke kepala dan baju, supaya lapisan dalam tidak menyembul keluar.
const elips = (x, y, z) => hypot(x / .6, y / .64, z / .58);

export class Rambut {
  // helai: [{ titik: RUAS x [x, y, z] di ruang kepala, lentur: 0..1 }]; jari(y): jari-jari bajunya; tinggi: letak kepala di ruang badan
  constructor(helai, jari = () => 0, tinggi = 1.63) {
    const n = helai.length * RUAS; this.jumlah = helai.length; this.asal = new Float32Array(n * 3); this.p = new Float64Array(n * 3); this.v = new Float64Array(n * 3); this.geser = new Float32Array(n * 3);
    this.f = new Float32Array(n); this.panjang = new Float32Array(n); this.dalam = new Float32Array(n); this.sela = new Float32Array(n); this.siap = false; this.t = 0;
    helai.forEach(({ titik, lentur = 1 }, h) => {
      const terurai = titik.at(-1)[1] < -.6;
      titik.forEach(([x, y, z], i) => {
        const k = h * RUAS + i; this.asal.set([x, y, z], k * 3); this.dalam[k] = min(1.25, elips(x, y, z) * .995); this.sela[k] = min(.22, max(-.12, hypot(x, z) - jari(y + tinggi)) * .9);
        this.f[k] = i ? lentur * (terurai ? halus((.18 - y) / .75) : .65 * halus((i / (RUAS - 1) - .25) / .75)) : 0;
        if (i) this.panjang[k] = hypot(x - titik[i - 1][0], y - titik[i - 1][1], z - titik[i - 1][2]);
      });
    });
  }

  // M, Mi: matriks kepala dan kebalikannya; B, Bi: badan; jari(y): jari-jari bajunya di ruang badan
  langkah(dt, M, Mi, B, Bi, jari) {
    const { asal, p, v, f, panjang, dalam, sela } = this, a = [0, 0, 0], b = [0, 0, 0], q = [0, 0, 0], skala = hypot(M[4], M[5], M[6]);
    const pusat = [M[12], M[13], M[14]], lalu = this.pusat ?? pusat; this.pusat = pusat;
    if (!this.siap || dt > .25 || hypot(pusat[0] - lalu[0], pusat[1] - lalu[1], pusat[2] - lalu[2]) > .9) {      // baru muncul atau berpindah jauh
      for (let k = 0; k < f.length; k++) { kali(M, asal[k * 3], asal[k * 3 + 1], asal[k * 3 + 2], 1, a); p.set(a, k * 3); } v.fill(0); this.siap = true;
    }
    const arah = atan2(M[8], M[10]), ca = cos(arah), sa = sin(arah), n = max(1, ceil(dt * 120 - .01)), h = dt / n;
    for (let s = 1; s <= n && dt > 0; s++) {
      this.t += h; const t = this.t, hembus = .55 + .45 * sin(t * .37) * sin(t * .23 + 1);
      for (let k = 0; k < f.length; k++) {
        const j = k * 3, x = asal[j], y = asal[j + 1], z = asal[j + 2];
        if (k % RUAS === 0) {                                                  // akar: ikut kepala, dicicil per langkah kecil
          kali(M, x, y, z, 1, a); for (let i = 0; i < 3; i++) { const w = (a[i] - p[j + i]) / (n - s + 1); v[j + i] = w / h; p[j + i] += w; } continue;
        }
        const e = j - 3, dx = x - asal[e], dy = y - asal[e + 1], dz = z - asal[e + 2], l = f[k], r = panjang[k] * skala, ikut = l * .75;
        kali(M, dx, dy, dz, 0, a);                                             // arahnya bila kaku bersama kepala, dan bila jatuh karena berat
        b[0] = (dx * ca + dz * sa) * skala; b[1] = dy * skala; b[2] = (dz * ca - dx * sa) * skala;
        for (let i = 0; i < 3; i++) a[i] += (b[i] - a[i]) * ikut;
        const w = r / (hypot(a[0], a[1], a[2]) || 1); a[0] *= w; a[1] *= w; a[2] *= w;
        const pegas = 130 + 850 * (1 - l) ** 3, redam = 2 * (.38 + .3 * (1 - l)) * sqrt(pegas), g = 1.6 * l * hembus, u = t * 1.5 - (p[j] + p[j + 2]) * .9 + (k % RUAS) * .25;
        const angin = [.75 * g * sin(u), .15 * g * sin(u * 1.7), .6 * g * cos(u * .8 + 1)];
        for (let i = 0; i < 3; i++) { v[j + i] += h * ((p[e + i] + a[i] - p[j + i]) * pegas - (v[j + i] - v[e + i] * .8) * redam + angin[i]); q[i] = p[j + i] + v[j + i] * h; }
        // panjangnya tetap, dan tidak menekuk lebih dari kelenturannya
        let X = q[0] - p[e], Y = q[1] - p[e + 1], Z = q[2] - p[e + 2], L = hypot(X, Y, Z) || 1; X /= L; Y /= L; Z /= L;
        const c = (X * a[0] + Y * a[1] + Z * a[2]) / r, batas = cos(.08 + .36 * l);
        if (c < batas) { const m = (batas - c) / (1 - c + 1e-6); X += (a[0] / r - X) * m; Y += (a[1] / r - Y) * m; Z += (a[2] / r - Z) * m; L = hypot(X, Y, Z) || 1; X /= L; Y /= L; Z /= L; }
        q[0] = p[e] + X * r; q[1] = p[e + 1] + Y * r; q[2] = p[e + 2] + Z * r;
        // tidak menembus kepala, baju, dan tanah
        kali(Mi, q[0], q[1], q[2], 1, b); const d = elips(b[0], b[1], b[2]); if (d < dalam[k]) { const m = dalam[k] / (d || 1); kali(M, b[0] * m, b[1] * m, b[2] * m, 1, q); }
        if (l > .3) { kali(Bi, q[0], q[1], q[2], 1, b); const d = hypot(b[0], b[2]) || 1, u = jari(b[1]), m = u && u + sela[k]; if (d < m) kali(B, b[0] * m / d, b[1], b[2] * m / d, 1, q); if (q[1] < .05) q[1] = .05; }
        for (let i = 0; i < 3; i++) { v[j + i] = min(14, max(-14, (q[i] - p[j + i]) / h)); p[j + i] = q[i]; }
      }
    }
    for (let k = 0; k < f.length; k++) { const j = k * 3; kali(Mi, p[j], p[j + 1], p[j + 2], 1, a); for (let i = 0; i < 3; i++) this.geser[j + i] = a[i] - asal[j + i]; }
  }
}

// Membaca helai-helai dari model (atribut _helai dan _t), lalu menggerakkannya mengikuti rantai: tiap cincin titik di sepanjang
// helai digeser dan diputar searah tekukannya, jadi tebalnya tetap walau tertekuk jauh.
export class HelaiModel {
  constructor(bagian, jari, tinggi) {          // [{ g: BufferGeometry, y: tinggi letaknya di kepala, lentur }]
    const helai = []; this.isi = []; this.cincin = [];
    for (const { g, y = 0, lentur = 1 } of bagian) {
      const p = g.attributes.position, id = g.attributes._helai, t = g.attributes._t, n = p.count, per = new Map(), milik = new Uint16Array(n);
      for (let i = 0; i < n; i++) { const h = Math.round(id.getX(i)), k = t.getX(i).toFixed(3); if (!per.has(h)) per.set(h, new Map()); const m = per.get(h), c = m.get(k) ?? { t: Number(k), c: [0, 0, 0], n: 0, anggota: [] }; c.c[0] += p.getX(i); c.c[1] += p.getY(i); c.c[2] += p.getZ(i); c.n++; c.anggota.push(i); m.set(k, c); }
      for (const [, m] of [...per].sort((a, b) => a[0] - b[0])) {
        const c = [...m.values()].sort((a, b) => a.t - b.t), nomor = helai.length; for (const x of c) x.c = x.c.map((v) => v / x.n);
        helai.push({ lentur, titik: Array.from({ length: RUAS }, (_, i) => { const u = i / (RUAS - 1), j = max(1, c.findIndex((x) => x.t >= u - 1e-4)), [a, b] = [c[j - 1], c[j]], w = min(1, (u - a.t) / (b.t - a.t)); return [0, 1, 2].map((k) => a.c[k] + (b.c[k] - a.c[k]) * w + (k === 1 ? y : 0)); }) });
        c.forEach((x, i) => {
          const a = c[max(0, i - 1)], b = c[min(c.length - 1, i + 1)], q = min(RUAS - 1.0001, x.t * (RUAS - 1)), j = Math.floor(q), u = q - j;
          for (const v of x.anggota) milik[v] = this.cincin.length;
          this.cincin.push({ c: x.c, arah: [0, 1, 2].map((k) => (b.c[k] - a.c[k]) / (b.t - a.t)), ruas: [0, 1, 2, 3].map((k) => (nomor * RUAS + min(RUAS - 1, max(0, j - 1 + k))) * 3),
            w: [-.5 * u + u * u - .5 * u ** 3, 1 - 2.5 * u * u + 1.5 * u ** 3, .5 * u + 2 * u * u - 1.5 * u ** 3, -.5 * u * u + .5 * u ** 3], dw: [-.5 + 2 * u - 1.5 * u * u, -5 * u + 4.5 * u * u, .5 + 4 * u - 4.5 * u * u, -u + 1.5 * u * u].map((v) => v * (RUAS - 1)) });
        });
      }
      this.isi.push({ p, n: g.attributes.normal, asal: g.attributes.asal.array, asalN: g.attributes.normal.array.slice(), milik });
    }
    this.rambut = new Rambut(helai, jari, tinggi); this.m = new Float32Array(this.cincin.length * 12);
  }
  langkah(...a) {
    this.rambut.langkah(...a); const d = this.rambut.geser, m = this.m;
    this.cincin.forEach(({ c, arah: [x, y, z], ruas, w, dw }, i) => {
      let gx = 0, gy = 0, gz = 0, X = x, Y = y, Z = z;
      for (let k = 0; k < 4; k++) { const j = ruas[k]; gx += d[j] * w[k]; gy += d[j + 1] * w[k]; gz += d[j + 2] * w[k]; X += d[j] * dw[k]; Y += d[j + 1] * dw[k]; Z += d[j + 2] * dw[k]; }
      const la = hypot(x, y, z) || 1, lb = hypot(X, Y, Z) || 1; x /= la; y /= la; z /= la; X /= lb; Y /= lb; Z /= lb;
      // putaran terpendek dari arah asalnya ke arah sekarang
      const vx = y * Z - z * Y, vy = z * X - x * Z, vz = x * Y - y * X, k = 1 / (1 + max(-.9, x * X + y * Y + z * Z)), o = i * 12, e = 1 / k - 1;
      m[o] = e + vx * vx * k; m[o + 1] = vx * vy * k - vz; m[o + 2] = vx * vz * k + vy; m[o + 3] = vx * vy * k + vz; m[o + 4] = e + vy * vy * k; m[o + 5] = vy * vz * k - vx; m[o + 6] = vx * vz * k - vy; m[o + 7] = vy * vz * k + vx; m[o + 8] = e + vz * vz * k;
      m[o + 9] = c[0] + gx - m[o] * c[0] - m[o + 1] * c[1] - m[o + 2] * c[2]; m[o + 10] = c[1] + gy - m[o + 3] * c[0] - m[o + 4] * c[1] - m[o + 5] * c[2]; m[o + 11] = c[2] + gz - m[o + 6] * c[0] - m[o + 7] * c[1] - m[o + 8] * c[2];
    });
    for (const { p, n, asal, asalN, milik } of this.isi) {
      const P = p.array, N = n.array;
      for (let i = 0, j = 0; i < p.count; i++, j += 3) {
        const o = milik[i] * 12, x = asal[j], y = asal[j + 1], z = asal[j + 2], u = asalN[j], v = asalN[j + 1], w = asalN[j + 2];
        for (let k = 0; k < 3; k++) { const q = o + k * 3; P[j + k] = m[q] * x + m[q + 1] * y + m[q + 2] * z + m[o + 9 + k]; N[j + k] = m[q] * u + m[q + 1] * v + m[q + 2] * w; }
      }
      p.needsUpdate = n.needsUpdate = true;
    }
  }
}
