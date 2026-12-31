// Apa yang sedang Tsumii lakukan di dunianya, dan di mana. Tidak tahu apa-apa soal gambar, jadi bisa diuji sendiri (uji/dunia.mjs).
// Satuan: tinggi Tsumii kira-kira 2,6. x ke kanan, z ke arah kamera. arah = 0 menghadap kamera.
const { PI, sin, cos, abs, hypot, atan2, max, min, exp } = Math;
export const PULAU = 13.2;               // sejauh ini dia boleh berjalan dari tengah
const BADAN = .62;

// jari: yang tidak bisa ditembus. di: tempat dia berdiri atau duduk, dan ke mana dia menghadap (titik).
export const TEMPAT = {
  tenda:    { x: -1.2, z: -9.2, jari: 2.1, di: [-1.2, -6.5], lihat: [-1.2, 0], sebut: "tenda tempat tidurmu" },
  pohon:    { x: -8.2, z: -4.6, jari: 1.0, di: [-6.3, -3.4], lihat: [-4, 4], sebut: "pohon besar dengan tumpukan buku" },
  gramofon: { x: -8.4, z: 4.2, jari: .8, di: [-6.6, 4.9], lihat: [-8.4, 4.2], sebut: "pemutar piringan hitam" },
  meja:     { x: 7.4, z: 3.6, jari: 1.0, di: [5.7, 3.4], lihat: [7.4, 3.8], sebut: "meja teh" },
  kolam:    { x: 7.4, z: -3.6, jari: 3.0, di: [3.55, -2.15], lihat: [7.4, -3.6], sebut: "kolam ikan dengan batu pijakan" },
  ayunan:   { x: 5.2, z: 9.0, jari: 0, di: [5.2, 9.0], lihat: [5.2, 14], sebut: "ayunan" },
  teropong: { x: 3.6, z: -9.6, jari: .5, di: [3.2, -8.5], lihat: [4.6, -13], sebut: "teropong bintang" },
};
const TIANG = [[3.45, 9.0, .16], [6.95, 9.0, .16]];         // kaki ayunan
export const BATU = [[4.9, -3.0], [6.3, -3.9], [7.6, -3.1], [8.9, -4.0], [10.4, -3.3]];
// Yang tidak menghalangi jalan, tapi jangan sampai tertimpa bangunan: coretan lantai, lentera, tumpukan buku, ujung batu pijakan.
const SISAKAN = [[-4.1, 7.6, 1.9], [1.6, 6.3, .9], [3.1, 5.0, .5], [-3.6, -7.2, .3], [10.9, 2.6, .3], [-8.6, 7.4, .3], [1.6, -11.2, .3], [-5.3, -4.6, .5], [3.7, -2.0, .7], [11.4, -2.2, .7], [-11.6, 1, .8], [11.2, 6.4, .7], [9.6, -9, .9], [-6, -11, .7], [-10.8, 7.6, .6], [0, 12.6, .5]];
// Barangnya sendiri, yang bisa kamu sembunyikan: letaknya sehari-hari (sama dengan saga/sembunyi.py), dan kegiatan yang memakainya.
export const BARANG = { buku: { rumah: [-5.3, -4.6], tinggi: .55, kegiatan: "buku" }, boneka: { rumah: [-4.7, -3.5], tinggi: 0, kegiatan: "boneka" }, cangkir: { rumah: [7.0, 3.2], tinggi: .63, kegiatan: "teh" } };
export const HALANGAN = [...Object.values(TEMPAT).filter((t) => t.jari).map((t) => [t.x, t.z, t.jari]), ...TIANG];

// kegiatan: [tempat, pose, detik paling sebentar, paling lama]
export const KEGIATAN = {
  buku: ["pohon", "duduk", 28, 60], teh: ["meja", "duduk", 22, 45], musik: ["gramofon", "goyang", 20, 40], boneka: ["pohon", "duduk", 16, 32], rebah: ["tenda", "rebah", 25, 55],
  tidur: ["tenda", "rebah", 60, 120], kolam: ["kolam", "jongkok", 14, 28], ayunan: ["ayunan", "ayun", 18, 40], tengok: [null, "jongkok", 4, 6], kantuk: [null, "kantuk", 26, 50], langit: [null, "dongak", 7, 10], sembunyi: ["pohon", "sembunyi", 9, 15], ngambek: [null, "ngambek", 8, 14], menjauh: [null, "berdiri", 3, 6], diam: [null, "berdiri", 4, 8], teropong: ["teropong", "intip", 12, 24],
  gambar: [null, "gambar", 600, 600], buatan: [null, "berdiri", 14, 30], tonton: [null, "berdiri", 900, 900],
  hapus: [null, "gambar", 60, 60], pindah: [null, "berdiri", 60, 60],          // jahil: barangmu dihapus, atau diangkat ke tempat yang dia suka
  cari: [null, "jongkok", 2.1, 3.2],                                         // barangnya hilang: satu tempat yang sedang dia periksa
  batu: ["kolam", "berdiri", 1, 2], kupu: [null, "berdiri", 9, 16], jalan: [null, "berdiri", 2, 6], dekati: [null, "berdiri", 5, 11], berputar: [null, "putar", 2.4, 2.4], regang: [null, "regang", 2.6, 2.6],
};
// Memakai buatannya sendiri: cara -> pose. Yang "duduk" naik ke dudukannya.
const CARA = { duduk: "duduk", jongkok: "jongkok", lihat: "berdiri", sentuh: "berdiri", dongak: "dongak", goyang: "goyang", bercermin: "berdiri" };
export const SENDIRI = { jalan: 4, kolam: 2, kantuk: .8, ayunan: 1.5, langit: 1.2, diam: 2, kupu: 3, dekati: 3, buku: 2, teh: 1.5, musik: 1.5, boneka: 1, teropong: 1, batu: 2, berputar: .7, regang: .7, rebah: .5 };
// Yang belum diselesaikan mengubah pilihannya: ngambek berarti menyendiri membelakangimu, murung berarti melamun.
const MERAJUK = { ngambek: 6, menjauh: 1.5, sembunyi: 1, kolam: 1.2, langit: .7, diam: 1 }, MURUNG = { kolam: 3, langit: 2.5, rebah: 1.5, ayunan: 1, diam: 1.5, ngambek: 0 };
export const GERAK = ["lompat", "putar", "regang", "angguk", "geleng", "lambai", "tunjuk", "hentak", "sembunyi_muka", "bersin", "miring", "sentuh", "mundur", "mengintip"];
export const LAMA_GERAK = { lompat: .7, putar: 1.1, regang: 2.4, angguk: 1.3, geleng: 1.4, lambai: 2, tunjuk: 2.2, hentak: 1.3, sembunyi_muka: 2.6, bersin: 1.7, miring: 2, sentuh: 1.8, mundur: .8, mengintip: 2.2 };

const jepit = (x, a, b) => min(b, max(a, x));
export const beda = (a, b) => ((((a - b + PI) % (2 * PI)) + 2 * PI) % (2 * PI)) - PI;

export class Laku {
  constructor(acak = Math.random) {
    this.acak = acak;
    this.x = 0; this.z = 1; this.y = 0; this.vy = 0;
    this.arah = 0; this.laju = 0; this.fase = 0; this.t = 0;
    this.kegiatan = "jalan"; this.pose = "berdiri"; this.sampai = 1.5; this.tujuan = null; this.lari = false;
    this.rute = []; this.loncat = null;                  // batu pijakan yang sedang dilompati
    this.gerak = null; this.gerak_sejak = 0;             // isyarat singkat di atas pose
    this.bicara = this.dengar = false;                   // sedang mengobrol: dia berhenti dan menghadap kamu
    this.kamera = [0, 18];                               // letak kamera di tanah, tempat "kamu" berada
    this.kupu = [3, 2];
    this.sasaran = null;                                 // [x, z] yang sedang dia periksa
    this.malam = this.mengantuk = false;
    this.buatan = []; this.benda = null;                 // yang dibangunnya sendiri, dan yang sedang digambar atau dipakai
    this.halangan = HALANGAN; this.alas = 0; this.lanjut = null;    // alas: tinggi dudukan yang sedang dinaikinya
    this.rajuk = 0; this.murung = false;                 // 0 tidak, 1 mulai luluh, 2 ngambek sampai dibujuk
    this.papan = null; this.sisi = 1;                    // bidang tempat kamu sedang menggambar: { x, z, arah, lebar, aktif }, dan di sisi mana dia menemani
    this.bawa = null; this.ke_mana = null; this.angkat = 0; this.terusik = null;      // barangmu yang sedang diangkatnya, dan mau ditaruh di mana
    this.kuda = null; this.tembus = -1; this.buntu = 0;  // kuda-kuda dari versi lama; sampai kapan dia sedang melompati benda yang mengurungnya
    this.lalu = []; this.macet = 0; this.dekat_lalu = 1e9; this.putar_sisi = 1;
    this.lahan = null;                                   // lingkaran kapur proyek kalian: [x, z]; tempatnya hanya untuk proyek itu
    this.hilang = null; this.kantong = null; this.hafal = [];       // barangnya yang kamu sembunyikan: { id, apa, x, z, tahu, curiga }; yang sedang dibawanya pulang; dan tempat-tempat kamu pernah menyembunyikannya
    this.siap = [];                                      // yang perlu diketahui halaman: "sampai", "mulai", "cebur"
  }

  // Yang sudah berdiri di dunianya: [{ id, x, z, arah, maju, oleh, rancangan: { jari, pakai, datar, tapak } }]
  aturBuatan(daftar) {
    this.buatan = daftar; this.halangan = [...HALANGAN, ...(this.kuda ? [[this.kuda.x, this.kuda.z, 1.5]] : []), ...daftar.filter((b) => b !== this.bawa).flatMap((b) => this.tapak(b))];
    if (this.benda && !daftar.includes(this.benda)) { this.benda = null; this.alas = 0; if (["gambar", "buatan", "hapus", "pindah"].includes(this.kegiatan)) { this.bangun(); this.sampai = this.t; } }
    if (!this.tujuan && !this.alas && !this.loncat && this.pose === "berdiri" && this.kegiatan !== "tonton" && this.halangan.some((h) => h[3] && hypot(h[0] - this.x, h[1] - this.z) < h[2] + .1)) this.mulai("jalan");      // ada yang ditaruh tepat di tempatnya berdiri
  }
  // Yang tidak bisa ditembus dari sebuah benda. Gambarmu tipis, jadi yang menghalangi hanya bagian yang menyentuh tanah; yang rebah di tanah boleh diinjak.
  tapak(b) { const { jari, datar, tapak } = b.rancangan, m = b.oleh ? 1 : 0; return datar ? [] : tapak ? tapak.map((x) => [b.x + x * cos(b.arah), b.z - x * sin(b.arah), .36, m]) : [[b.x, b.z, jari, m]]; }

  aturPapan(p) { this.papan = p; this.aturBuatan(this.buatan); if (!p && this.kegiatan === "tonton") this.sampai = this.t; }

  // Lahan kosong untuk sesuatu selebar ini, sedekat mungkin dengan yang diinginkannya. null kalau dunianya sudah penuh.
  cariTempat(jari, dekat = null) {
    const proyek = Array.isArray(dekat), t = proyek ? null : TEMPAT[dekat], mau = proyek ? dekat : t ? [t.x, t.z] : dekat ? this.buatan.filter((b) => b.id === dekat).map((b) => [b.x, b.z])[0] : null, putar = this.acak() * 6; let baik = null, nilai = 1e9;
    for (let r = 0; r <= PULAU - jari - .1; r += .55) for (let i = 0, n = max(1, Math.round(r * 5)); i < n; i++) {
      const a = putar + i / n * 2 * PI, x = cos(a) * r, z = sin(a) * r, j = (p) => hypot(p[0] - x, p[1] - z);
      if (!proyek && this.lahan && j(this.lahan) < jari + 4) continue;
      if (this.halangan.some((h) => j(h) < h[2] + jari + (proyek ? 1.25 : 1.45)) || SISAKAN.some((h) => j(h) < h[2] + jari) || Object.values(TEMPAT).some((p) => j(p.di) < jari + 1.1) || this.buatan.some((b) => j(this.depan(b)) < jari + .8 || (b.rancangan.datar || b.rancangan.tapak) && j([b.x, b.z]) < jari + b.rancangan.jari + .4)) continue;
      if (this.halangan.some((h) => hypot(h[0] - x + sin(atan2(-x, -z)) * -(jari + 1), h[1] - z + cos(atan2(-x, -z)) * -(jari + 1)) < h[2] + .7)) continue;   // depannya harus bisa didatangi
      const n1 = (mau ? j(mau) : abs(r - 5.5) * .7) + this.acak() * 1.6 + (r < 2.6 ? 3 : 0); if (n1 < nilai) { nilai = n1; baik = { x, z, arah: r < .5 ? 0 : atan2(-x, -z) }; }
    }
    return baik;
  }

  // --- barangnya hilang ---
  aturHilang(h, hafal = []) {
    this.hafal = hafal;
    if (!h || h.id === this.ketemu) { if (!h && this.kegiatan === "cari") { this.bangun(); this.sampai = this.t + 1; } this.hilang = null; return; }
    this.hilang = this.hilang?.id === h.id ? Object.assign(this.hilang, h) : { ...h, sadar: this.t + 28 + this.acak() * 40, urut: null, tunjuk: null };
  }
  pakai(apa) { return !this.tujuan && !this.loncat && this.pose === "duduk" && this.kegiatan === BARANG[apa].kegiatan; }        // sedang di tangannya
  // Kamu mau menyembunyikannya di sini: { x, z } yang tidak di dalam benda, atau { gagal } kalau terlalu dekat, sedang dipakai, atau dia melihatnya.
  sembunyikan(apa, x, z) {
    const [rx, rz] = BARANG[apa].rumah, melihat = (a, b) => !this.lelap && hypot(this.x - a, this.z - b) < 2.6;
    for (let i = 0; i < 6; i++) for (const [hx, hz, hj] of this.halangan) { const j = hypot(x - hx, z - hz), perlu = hj + .4; if (j < perlu) { const a = j > .01 ? atan2(z - hz, x - hx) : 0; x = hx + cos(a) * perlu; z = hz + sin(a) * perlu; } }
    return hypot(x - rx, z - rz) < 2.5 ? { gagal: "dekat" } : this.pakai(apa) ? { gagal: "dipakai" } : melihat(rx, rz) || melihat(x, z) ? { gagal: "terlihat" } : { x, z };
  }
  // Tempat yang diperiksanya satu per satu: yang pernah kamu pakai dulu, lalu acak. Sesudah tiga tempat dia mendatangimu, dan akhirnya selalu ketemu.
  _urutan() {
    const h = this.hilang, [rx, rz] = BARANG[h.apa].rumah, calon = [...Object.values(TEMPAT).map((t) => t.di), ...this.buatan.filter((b) => b.maju >= 1).map((b) => this.depan(b))].filter(([x, z]) => hypot(x - rx, z - rz) > 3 && hypot(x - h.x, z - h.z) > 3);
    for (let i = calon.length - 1; i > 0; i--) { const j = Math.floor(this.acak() * (i + 1)); [calon[i], calon[j]] = [calon[j], calon[i]]; }
    const urut = [...this.hafal, ...calon]; return [...urut.slice(0, 3), ...(h.curiga ? [] : ["curiga"]), ...urut.slice(3, 5 + Math.floor(this.acak() * 2)), [h.x, h.z]];
  }
  _mencari() {
    const h = this.hilang; h.urut ??= this._urutan();
    if (h.di_sini) return this._ketemu();
    if (h.diuji) { h.diuji = false; this.siap.push("kosong"); }
    if (h.menuduh) this._tuduh();
    if (h.tunjuk) { const p = h.tunjuk; h.tunjuk = null; h.diuji = true; return this.mulai("cari", 0, p); }
    const n = h.urut.shift() ?? [h.x, h.z]; if (n !== "curiga") return this.mulai("cari", 0, n);
    if (h.curiga) return this._mencari();
    h.menuduh = true; return this.mulai("dekati", 10);
  }
  _tuduh() { this.hilang.menuduh = false; this.siap.push("curiga"); }
  // Petunjukmu: nama tempat atau nomor benda; benar atau tidak baru dia ketahui sesudah sampai di sana.
  tunjukkan(apa) {
    const h = this.hilang, t = TEMPAT[apa], b = t ? null : this.buatan.find((x) => x.id === apa); if (!h?.tahu || !t && !b) return false;
    const [x, z, jari] = t ? [t.x, t.z, t.jari] : [b.x, b.z, b.rancangan.jari]; h.tunjuk = hypot(h.x - x, h.z - z) < jari + 2.8 ? [h.x, h.z] : t ? t.di : this.depan(b); this.disuruh = false; return this._mencari();
  }
  panas(ya) {
    const h = this.hilang; if (!h?.tahu) return false; h.urut ??= this._urutan();
    if (ya) { const a = this.acak() * 2 * PI; h.urut = [[h.x + cos(a) * 3.2, h.z + sin(a) * 3.2], [h.x, h.z]]; } else { const jauh = h.urut.filter((n) => n === "curiga" || hypot(n[0] - this.x, n[1] - this.z) > 5); h.urut = [...jauh.slice(-3), [h.x, h.z]]; }
    return this._mencari();
  }
  _sadar() { const h = this.hilang; h.tahu = true; h.di_sini = false; this.tujuan = null; this.pose = "berdiri"; this.kegiatan = "diam"; this.sampai = this.t + 4.5; this.gerak = "mundur"; this.gerak_sejak = this.t; this.siap.push("hilang"); }
  _ketemu() { const { apa, id } = this.hilang; this.ketemu = id; this.hilang = null; this.kantong = apa; this.siap.push("ketemu"); this.bangun(); this.kegiatan = "diam"; this.sampai = this.t + 2.6; this.vy = 5; return true; }

  // Titik di sekeliling sebuah buatan. samping: sudut dari depannya.
  depan(b, samping = 0, jauh = .95) { const a = b.arah + samping, r = (b.rancangan.tapak ? min(1.4, b.rancangan.jari) : b.rancangan.jari) + jauh; return [b.x + sin(a) * r, b.z + cos(a) * r]; }
  kursi(b) { const [x, y, z] = b.rancangan.pakai.di, s = sin(b.arah), c = cos(b.arah); return [b.x + x * c + z * s, b.z - x * s + z * c, y]; }

  pilih(daftar) {
    const isi = Object.entries(daftar), semua = isi.reduce((j, [, b]) => j + b, 0);
    let r = this.acak() * semua;
    for (const [n, b] of isi) if ((r -= b) <= 0) return n;
    return isi[0][0];
  }

  // Kerjakan ini: dari dia sendiri, dari batinnya (server), atau dari Claude. False kalau tidak dikenal.
  mulai(apa, lama = 0, sasaran = null) {
    if (GERAK.includes(apa)) { this.gerak = apa; this.gerak_sejak = this.t; if (apa === "lompat" && !this.y) this.vy = 5.2; return true; }
    if (this.alas || this.lanjut) { this.lanjut = [apa, lama, sasaran]; if (this.alas) this._turun(); return true; }       // turun dulu dari dudukannya
    if (this.bawa) { this.bawa = null; this.aturBuatan(this.buatan); }        // yang sedang dibawanya dilepas
    let dituju = null; const no = /^([bhp])(\d+)$/.exec(apa), asal = apa;
    if (no && no[1] !== "b") { dituju = this.buatan.find((b) => b.id === Number(no[2]) && b.maju >= 1); if (!dituju || no[1] === "p" && !this.ke_mana) return false; apa = no[1] === "h" ? "hapus" : "pindah"; }
    else if (apa === "hapus" || apa === "pindah") return false;
    else if (no) { dituju = this.buatan.find((b) => b.id === Number(no[2])); if (!dituju) return false; apa = dituju.maju < 1 && !dituju.oleh ? "gambar" : "buatan"; }
    else if (apa === "gambar") { dituju = this.buatan.find((b) => b.maju < 1 && !b.oleh); if (!dituju) return false; }
    else if (apa === "buatan") { const jadi = this.buatan.filter((b) => b.maju >= 1); dituju = jadi[Math.floor(this.acak() * jadi.length)]; if (!dituju) return false; }
    if (apa === "tonton" && !this.papan) return false;
    if (apa === "cari" && !sasaran) return this.hilang?.tahu ? this._mencari() : false;
    if (this.hilang) this.hilang.di_sini = false;
    const k = KEGIATAN[apa] ?? KEGIATAN[apa = Object.keys(KEGIATAN).find((n) => KEGIATAN[n][0] === apa)];
    if (!k) return false;
    if (this.loncat?.ke[2]) { this.lanjut = [asal, lama, sasaran]; return true; }      // sedang naik ke dudukan: selesaikan dulu
    if (this.kegiatan === apa && dituju === this.benda && !sasaran && this.pose === k[1] && !this.tujuan) { this.sampai = max(this.sampai, this.t + lama); return true; }
    this.lalu = [...this.lalu, apa].slice(-3);
    this.kegiatan = apa; this.lama = lama || k[2] + this.acak() * (k[3] - k[2]);
    this.bangun(); this.sasaran = sasaran; this.benda = dituju;
    if (this.loncat) return true;                        // selesaikan lompatan di batu dulu
    this.rute = [];
    if (sasaran) {                                       // berdiri di sisi yang paling dekat darinya, menghadap ke sana
      const [x, z] = sasaran, j = hypot(this.x - x, this.z - z) || 1;
      this.ke(x + ((this.x - x) / j) * 1.05, z + ((this.z - z) / j) * 1.05, apa === "cari" || apa === "tengok" && j > 4);
    } else if (apa === "sembunyi") {                     // ke sisi pohon yang tidak terlihat olehmu, tapi rambutnya kelihatan
      const p = TEMPAT.pohon, a = atan2(p.x - this.kamera[0], p.z - this.kamera[1]) + (this.acak() < .5 ? -1 : 1) * .5; this.ke(p.x + sin(a) * (p.jari + .75), p.z + cos(a) * (p.jari + .75), true);
    } else if (apa === "tonton") {                       // di sebelah bidangnya, tanpa menutupi gambarmu, di sisi yang kosong
      const p = this.papan, c = cos(p.arah), s = sin(p.arah), dekat = (this.x - p.x) * c - (this.z - p.z) * s >= 0 ? 1 : -1; let baik = null, nilai = 1e9;
      for (const q of [dekat, -dekat]) for (const maju of [.4, 1.3, 2.2]) for (const jauh of [.5, 1]) { const r = (p.lebar ?? 4) / 2 + jauh, x = p.x + c * q * r + s * maju, z = p.z - s * q * r + c * maju, n = (q === dekat ? 0 : 1.5) + maju + jauh + (hypot(x, z) > PULAU ? 20 : 0) + (this.halangan.some((h) => hypot(h[0] - x, h[1] - z) < h[2] + .5) ? 10 : 0); if (n < nilai) { nilai = n; baik = [x, z, q]; } }
      this.sisi = baik[2]; this.ke(baik[0], baik[1], true);
    } else if (dituju) this.ke(...this.depan(dituju, ["gambar", "hapus", "pindah"].includes(apa) ? .75 : dituju.rancangan.pakai.cara === "duduk" ? 0 : (this.acak() < .5 ? -1 : 1) * (dituju.rancangan.pakai.cara === "bercermin" ? .42 : .5)), this.acak() < .4);
    else if (k[0]) this.ke(...TEMPAT[k[0]].di, this.acak() < .22);
    else if (apa === "dekati") {
      const [kx, kz] = this.kamera, j = hypot(kx, kz) || 1, r = min(j - 3.4, 9.2);
      this.ke((kx / j) * r + (this.acak() - .5) * 1.6, (kz / j) * r, this.acak() < .3);
    } else if (apa === "jalan") { const a = this.acak() * 2 * PI, r = 2 + this.acak() * 9; this.ke(cos(a) * r, sin(a) * r, this.acak() < .2); }
    else if (apa === "menjauh") {                        // menjauh dari kamu, tapi tetap terlihat
      const [kx, kz] = this.kamera, a = atan2(this.x - kx, this.z - kz) + (this.acak() - .5) * .9; this.ke(this.x + sin(a) * 4.5, this.z + cos(a) * 4.5, this.acak() < .4);
    } else if (apa !== "kupu") this.duduki();
    else this.tujuan = null, this.sampai = this.t + this.lama;
    return true;
  }

  bangun() {
    if (this.pose === "ayun") { this.z += 1.2; }
    this.pose = "berdiri"; this.tujuan = null;
  }

  ke(x, z, lari = false) {
    const r = hypot(x, z);
    if (r > PULAU) { x *= PULAU / r; z *= PULAU / r; }
    for (const [hx, hz, hj] of this.halangan) {               // tujuannya tidak boleh di dalam benda
      const j = hypot(x - hx, z - hz), perlu = hj + BADAN + .05;
      if (j < perlu) { const a = j > .01 ? atan2(z - hz, x - hx) : 0; x = hx + cos(a) * perlu; z = hz + sin(a) * perlu; }
    }
    this.tujuan = [x, z]; this.lari = lari; this.macet = 0; this.dekat_lalu = 1e9;
  }

  // Kamu mengeklik tanah: dia ke sana.
  panggil(x, z) { if (this.alas) { this._turun(); return; } this.lalu.push("jalan"); this.kegiatan = "jalan"; this.lama = 4; if (!this.loncat) { this.bangun(); this.rute = []; this.ke(x, z, hypot(x - this.x, z - this.z) > 7); } }

  duduki() {
    const k = KEGIATAN[this.kegiatan], h = this.hilang;
    if (h && BARANG[h.apa].kegiatan === this.kegiatan) { if (!h.tahu) return this._sadar(); this.tujuan = null; return void (this.sampai = this.t + 1.5); }       // mau dipakai, ternyata tidak ada
    if (h && this.kegiatan === "cari" && this.sasaran) h.di_sini = hypot(h.x - this.sasaran[0], h.z - this.sasaran[1]) < 1.6;
    if (this.kantong && BARANG[this.kantong].kegiatan === this.kegiatan) this.kantong = null;        // sudah di tempatnya lagi, dan langsung dipakai
    this.tujuan = null; this.pose = k[1]; this.sampai = this.t + this.lama; this.siap.push("mulai");
    if (this.kegiatan === "buatan" && this.benda) {
      const { cara, di } = this.benda.rancangan.pakai; this.pose = CARA[cara] ?? "berdiri";
      if (cara === "duduk" && di) { this.loncat = { dari: [this.x, this.z], ke: this.kursi(this.benda), t: 0, tunggu: .15 }; }
    }
    if (this.kegiatan === "batu") { this.rute = this.x < 7.4 ? [...BATU, [11.4, -2.2]] : [...BATU].reverse().concat([[3.7, -2.0]]); this._lompati(); }
    if (this.kegiatan === "pindah") { this.angkat = this.t + (this.bawa ? .5 : 1.1); this.gerak = "sentuh"; this.gerak_sejak = this.t; }
    if (this.kegiatan === "ayunan") { [this.x, this.z] = TEMPAT.ayunan.di; }
  }

  _lompati() {
    if (this.lanjut) { const l = this.lanjut; this.lanjut = this.loncat = null; this.rute = []; this.mulai(...l); return; }
    if (this.kegiatan === "buatan") { this.loncat = null; this.sampai = this.t + this.lama; return; }        // sudah duduk
    const n = this.rute.shift();
    this.loncat = n ? { dari: [this.x, this.z], ke: n, t: 0, tunggu: .18 + this.acak() * .25 } : null;
    if (!n) this.sampai = this.t + 1.2;
  }

  _turun() {
    const b = this.benda, [x, z] = b ? this.depan(b, 0, .75) : [this.x, this.z];
    this.pose = "berdiri"; this.tujuan = null; this.lanjut ??= ["diam", 2, null]; this.loncat = { dari: [this.x, this.z], ke: [x, z, 0], t: 0, tunggu: .1 };
  }

  _berikut() {
    if (this.papan?.aktif) return this.mulai("tonton");
    if (this.mengantuk) return this.mulai("tidur");
    if (this.rajuk > 1) { const c = { ...MERAJUK }; delete c[this.lalu.at(-1)]; const n = this.pilih(c); return this.mulai(n, n === "ngambek" ? 25 + this.acak() * 35 : 0); }
    if (this.murung && this.acak() < .75) { const c = { ...MURUNG }; for (const n of this.lalu.slice(-2)) delete c[n]; return this.mulai(this.pilih(c)); }
    if (this.hilang?.tahu) return this._mencari();
    if (this.kantong) return this.mulai(BARANG[this.kantong].kegiatan);
    if (this.buatan.some((b) => b.maju < 1 && !b.oleh)) return this.mulai("gambar");        // yang belum selesai diteruskan dulu
    const jadi = this.buatan.length;
    const calon = { ...SENDIRI, teropong: this.malam ? 5 : .3, kupu: this.malam ? .5 : 3 };
    if (jadi) calon.buatan = min(9, 3 + jadi * 1.5);
    for (const n of this.lalu) if (n !== "buatan" || jadi < 2 || this.lalu.at(-1) === n) delete calon[n];
    this.mulai(this.pilih(calon));
  }

  langkah(dt) {
    dt = jepit(dt, 0, .05); this.t += dt;
    this._antrean();
    const t = this.t, mengobrol = this.bicara || this.dengar;
    let hadap = null, tuju = 0;
    if (this.gerak && t - this.gerak_sejak > LAMA_GERAK[this.gerak]) this.gerak = null;
    if (this.vy || this.y > this.alas && !this.loncat) { this.vy -= 17 * dt; this.y = max(this.alas, this.y + this.vy * dt); if (this.y === this.alas) this.vy = 0; }

    const h = this.hilang;
    if (h && !h.tahu && t > h.sadar && !mengobrol && !this.lelap && !this.papan && !this.lanjut && !this.antre?.length && this.rajuk < 2 && !["gambar", "hapus", "pindah", "tidur"].includes(this.kegiatan)) { h.sadar = t + 25; this.mulai(BARANG[h.apa].kegiatan); }        // dia ingin memakainya
    if (h?.menuduh && this.kegiatan === "dekati" && !this.tujuan) this._tuduh();

    if (this.loncat) {
      const l = this.loncat; hadap = atan2(l.ke[0] - l.dari[0], l.ke[1] - l.dari[1]);
      if ((l.tunggu -= dt) <= 0) {
        l.t = min(1, l.t + dt / .5);
        const h = l.t * l.t * (3 - 2 * l.t);
        this.x = l.dari[0] + (l.ke[0] - l.dari[0]) * h; this.z = l.dari[1] + (l.ke[1] - l.dari[1]) * h; const a = l.alas ??= this.alas, b = l.ke[2] ?? 0; this.y = a + (b - a) * h + (b || a ? .55 : 1.05) * sin(PI * l.t);
        if (l.t >= 1) { this.y = this.alas = b; this._lompati(); }
      }
    } else if (this.kegiatan === "kupu" && !mengobrol) {   // mengejar kupu-kupu, melompat kalau sudah dekat
      const [kx, kz] = this.kupu, j = hypot(kx - this.x, kz - this.z);
      if (t > this.sampai) this._berikut();
      else { this.ke(kx, kz, j > 2.4); if (j < 1.1) { this.tujuan = null; hadap = atan2(kx - this.x, kz - this.z); if (!this.y && this.acak() < dt * 1.3) this.vy = 5.4; } }
    } else if (!this.tujuan && t > this.sampai && !mengobrol) {
      this.bangun(); this._berikut();
    }

    for (const b of this.buatan) if (b.oleh && b.maju < 1 && !(this.kegiatan === "hapus" && b === this.benda)) b.maju = min(1, b.maju + dt * 1.2);        // tidak jadi dihapus: gambarnya pulih
    if (this.kegiatan === "hapus" && this.pose === "gambar" && this.benda && !this.tujuan) {
      const b = this.benda; b.maju = max(0, b.maju - dt / 7.5);
      if (b.maju <= 0) { this.siap.push("terhapus"); this.bangun(); this.kegiatan = "diam"; this.terusik = b; this.benda = null; this.sampai = t + 4; this.vy = 4.6; }
    }
    if (this.kegiatan === "pindah" && this.benda && !this.tujuan && !this.loncat && t > this.angkat) {
      if (!this.bawa) { this.bawa = this.benda; this.aturBuatan(this.buatan); this.ke(...this.depan({ ...this.benda, ...this.ke_mana }, 0, .5)); this.disuruh = true; this.vy = 3.4; }
      else { const b = this.bawa; this.bawa = null; Object.assign(b, this.ke_mana); this.aturBuatan(this.buatan); this.siap.push("terpindah"); this.terusik = b; this.kegiatan = "buatan"; this.sampai = t + 5; this.vy = 3.4; }
    }
    if (this.kegiatan === "gambar" && this.pose === "gambar" && this.benda) {      // tangannya bekerja; sesekali dia pindah ke sisi lain
      const b = this.benda; if (!this.dengar) b.maju = min(1, b.maju + dt / b.rancangan.lama);
      const sisi = Math.floor(b.maju * 4), sudut = [.75, -.6, .35, -.95][sisi % 4];
      if (b.maju >= 1) { this.siap.push("jadi"); this.bangun(); this.kegiatan = "buatan"; this.sampai = t + 3.5; this.vy = 4.6; }
      else if (sisi !== this.sisi_gambar && !mengobrol) { this.sisi_gambar = sisi; this.pose = "berdiri"; this.ke(...this.depan(b, sudut)); }
    }
    if (this.tujuan && !(mengobrol && this.kegiatan !== "dekati" && !this.disuruh)) {
      const [gx, gz] = this.tujuan, dx = gx - this.x, dz = gz - this.z, j = hypot(dx, dz);
      if (j < .14) {
        this.disuruh = false; this.buntu = 0; this.siap.push("sampai");
        if (KEGIATAN[this.kegiatan][0] || this.sasaran || this.benda) this.duduki(); else { this.tujuan = null; this.sampai = t + this.lama; }
      } else {
        let ax = dx / j, az = dz / j;
        for (const [hx, hz, hj, milikmu] of this.halangan) {           // menyusuri pinggir benda, tidak menembusnya
          if (milikmu && t < this.tembus) { if (!this.y && hypot(this.x - hx, this.z - hz) < hj + 1) this.vy = 5; continue; }
          const ox = this.x - hx, oz = this.z - hz, o = hypot(ox, oz) || .01, aman = hj + BADAN + .55;
          if (o > aman || j < o - hj && j < .9) continue;
          const maju = -(ax * ox + az * oz) / o;
          if (maju <= 0) continue;
          const k = jepit((aman - o) / .55, 0, 1), sisi = (ax * -oz + az * ox) * this.putar_sisi >= 0 ? this.putar_sisi : -this.putar_sisi;
          ax += (ox / o) * k * maju * 1.1 + (-oz / o) * sisi * k * 1.25; az += (oz / o) * k * maju * 1.1 + (ox / o) * sisi * k * 1.25;
        }
        hadap = atan2(ax, az); tuju = (this.lari ? 4.3 : 1.9) * jepit(j / .5, .35, 1);
        const usil = ["hapus", "pindah"].includes(this.kegiatan); if (j < this.dekat_lalu - .05) { this.dekat_lalu = j; this.macet = 0; } else if ((this.macet += dt) > (usil ? 1.4 : 3.5)) { this.putar_sisi *= -1; this.macet = 0; if (++this.buntu > (usil ? 0 : 1)) { this.buntu = 0; this.tembus = t + j / 1.9 + 1.5; }        // terkurung barang-barangmu: dilompati saja
          if (!usil && this.dekat_lalu !== 1e9 && this.acak() < .4) this._berikut(); this.dekat_lalu = 1e9; }
      }
    }
    if (hadap === null) {
      const [kx, kz] = this.kamera, ke_kamu = atan2(kx - this.x, kz - this.z), tempat = KEGIATAN[this.kegiatan]?.[0];
      if (this.benda && !this.tujuan && (this.alas || this.pose !== "goyang")) hadap = this.alas ? this.benda.arah + (mengobrol ? jepit(beda(ke_kamu, this.benda.arah), -.7, .7) : 0) : mengobrol && this.kegiatan === "buatan" ? ke_kamu : atan2(this.benda.x - this.x, this.benda.z - this.z);
      else if (this.sasaran && this.pose !== "berdiri") hadap = atan2(this.sasaran[0] - this.x, this.sasaran[1] - this.z);
      else if (this.kegiatan === "tonton" && this.papan) hadap = this.papan.arah + this.sisi * (this.rajuk > 1 ? 1.9 : mengobrol ? -.3 : -.95);
      else if (this.pose === "ayun") hadap = 0;
      else if (this.pose === "ngambek") hadap = ke_kamu + PI * .8;
      else if (this.pose === "dongak") hadap = atan2(-6 - this.x, -14 - this.z);
      else if (this.pose !== "berdiri" && tempat && this.pose !== "goyang") hadap = atan2(TEMPAT[tempat].lihat[0] - this.x, TEMPAT[tempat].lihat[1] - this.z);
      else hadap = ke_kamu + (this.rajuk > 1 ? mengobrol ? .75 : 1.9 : 0);       // selagi ngambek dia tidak mau menatapmu lurus-lurus
      if (this.pose === "duduk" && mengobrol) hadap += jepit(beda(ke_kamu, hadap), -.7, .7);
    }
    const b = beda(hadap, this.arah);
    if (this.gerak === "mundur" && !this.tujuan && this.pose === "berdiri") { const v = 3.2 * (1 - (t - this.gerak_sejak) / .8); this.x -= sin(this.arah) * v * dt; this.z -= cos(this.arah) * v * dt; }
    this.arah += b * (1 - exp(-dt * (tuju ? 9 : 6)));
    this.laju += (tuju * max(.15, cos(jepit(b, -1.4, 1.4))) - this.laju) * (1 - exp(-dt * 9));
    if (this.laju > .02 && !this.loncat && this.pose === "berdiri") {
      this.x += sin(this.arah) * this.laju * dt; this.z += cos(this.arah) * this.laju * dt; this.fase += this.laju * dt * (this.lari ? 2.5 : 3.6);
    }
    if (!this.loncat && !this.alas && this.pose !== "ayun") {
      for (const [hx, hz, hj, milikmu] of this.halangan) { if (milikmu && t < this.tembus && this.tujuan) continue; let ox = this.x - hx, oz = this.z - hz, o = hypot(ox, oz); const perlu = hj + BADAN; if (o < .001) { ox = sin(this.arah) * .001; oz = cos(this.arah) * .001; o = .001; } if (o < perlu) { this.x = hx + (ox / o) * perlu; this.z = hz + (oz / o) * perlu; } }
      const r = hypot(this.x, this.z); if (r > PULAU) { this.x *= PULAU / r; this.z *= PULAU / r; }
    }
  }

  // Antrean gerakan: "hampiri, miring, sentuh" dikerjakan satu per satu, isyaratnya menunggu badannya sampai.
  susun(daftar) { this.antre = daftar.slice(0, 5); this.jeda = 0; }

  _antrean() {
    if (!this.antre?.length || this.tujuan || this.loncat || this.gerak) return;
    if (this.jeda > this.t) return;
    const a = this.antre.shift();
    if (GERAK.includes(a)) { this.mulai(a); this.jeda = this.t + LAMA_GERAK[a] * .8; this.sampai = max(this.sampai, this.jeda + 1.2); }
    else { this.disuruh = true; if (!this.mulai(a)) this.disuruh = false; this.jeda = this.t + .5; if (this.antre.length && !this.tujuan) this.jeda = this.t + 2.2; }
  }

  // Sedang terlelap, di tenda atau di mana saja?
  get lelap() { return !this.tujuan && (this.kegiatan === "tidur" && this.pose === "rebah" || this.pose === "kantuk" && this.t - (this.sampai - this.lama) > 5); }

  // Tempat terdekat, dengan kata yang dipahami Claude.
  get di() {
    if (this.benda && !this.tujuan) return `di dekat ${this.benda.nama} ${this.benda.oleh ? "buatan temanmu" : "buatanmu"}`;
    const [n, t] = Object.entries(TEMPAT).map(([k, v]) => [hypot(this.x - v.x, this.z - v.z) - v.jari, v]).sort((a, b) => a[0] - b[0])[0];
    return n < 2.4 ? `di dekat ${t.sebut}` : "di tengah padang rumput";
  }
}
