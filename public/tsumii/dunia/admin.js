// Kuasamu di dunianya: menggambar benda langsung di sana, menaruh yang sudah jadi, dan memindahkan, mengubah, atau menghapus apa pun
// yang dibangun, termasuk buatan Tsumii. Dia menemani dan ikut menggores. Bendanya sendiri dibuat dan disimpan server (saga/bangunan.py).
import * as T from "../pustaka/three.js";
import { Bidang, TEBAL, WARNA } from "./kertas.js";

const { PI, sin, cos, abs, min, max, hypot, exp, tan } = Math, jepit = (x, a, b) => min(b, max(a, x)), beda = (a, b) => ((((a - b + PI) % (2 * PI)) + 2 * PI) % (2 * PI)) - PI, acakDari = (a) => a[Math.floor(Math.random() * a.length)];
const MILIKNYA = { buku: "Buku", boneka: "Boneka kucing", cangkir: "Cangkir teh" }, NAMA = { pohon: "Pohon", bunga: "Bunga", lampu: "Lampu", bangku: "Bangku", rumah: "Rumah", kolam: "Kolam kecil", pagar: "Pagar", cermin: "Cermin", jamur: "Jamur", kincir: "Kincir angin" }, SIFAT = ["diam", "bergoyang", "melayang", "berputar"], DRAF = "tsumii-coretan";

export function pasangAdmin({ d, tubuh, tempat, kamera, sinar, arahkan, pandang, kirim, raut, sadar, konteks, sibuk, adegan, kanvas, kabari }) {
  const bidang = new Bidang(adegan), alat = document.getElementById("alat"), tombolBuka = document.getElementById("gambar"), mata = { reaksi: 0, lihat: -99, terakhir: 0, ujung: null, pensil: null, warna: "" };
  let mode = null, stempel = "pohon", umpet = "buku", pilih = null, datar = false, katalog = Object.keys(NAMA), kembali = null, pesan = "", geser = null, disita = [], proyek = null, contohProyek = [];
  const cincin = new T.Mesh(new T.RingGeometry(.93, 1, 48), new T.MeshBasicMaterial({ color: 0x2f7f7a, transparent: true, opacity: .9, depthWrite: false, side: T.DoubleSide })); cincin.rotation.x = -PI / 2; cincin.position.y = .07; cincin.visible = false; adegan.add(cincin);
  const terpilih = () => [...tempat.buatan.values()].find((q) => q.b.id === pilih) ?? null, simpanDraf = () => { try { if (bidang.aktif && !bidang.kosong) localStorage.setItem(DRAF, JSON.stringify({ goresan: bidang.goresan, datar: bidang.datar, di: d.papan })); else localStorage.removeItem(DRAF); } catch { /* penyimpanannya penuh atau dimatikan */ } };

  // --- alatnya: baris mode, lalu isi mode itu ---
  function susun() {
    const fokus = document.activeElement?.closest?.("#alat") ? document.activeElement.dataset.n : null; alat.replaceChildren(); alat.hidden = !mode; alat.className = bidang.aktif ? "" : "tumpuk"; tombolBuka.hidden = !!mode; kanvas.style.cursor = ["gambar", "taruh"].includes(mode) || mode === "umpet" && !d.hilang ? "crosshair" : "";
    if (!mode) return;
    const baris = (nama) => { const q = document.createElement("div"); q.setAttribute("role", "group"); q.setAttribute("aria-label", nama); alat.append(q); return q; };
    const tombol = (induk, nama, klik, { nyala = null, cat = null, utama = false } = {}) => { const b = document.createElement("button"); b.type = "button"; b.dataset.n = nama; if (cat) { b.className = cat[0]; b.style.setProperty(cat[1], cat[2]); b.setAttribute("aria-label", nama); b.title = nama; b.append(document.createElement("i")); } else b.textContent = nama; if (nyala !== null) b.setAttribute("aria-pressed", nyala); if (utama) b.classList.add("utama"); b.addEventListener("click", () => { klik(); susun(); }); induk.append(b); return b; };
    const petunjuk = (t) => { const p = document.createElement("p"); p.setAttribute("role", "status"); p.textContent = pesan || t; alat.append(p); };
    if (bidang.aktif) {
      const w = baris("Warna"), g = baris("Pensil"), a = baris("Gambar");
      for (const [n, [nama, kode]] of Object.entries(WARNA)) tombol(w, nama, () => { bidang.warna = n; bidang.hapus = false; }, { nyala: !bidang.hapus && bidang.warna === n, cat: ["cat", "--w", kode] });
      Object.entries(TEBAL).forEach(([n, [nama]], i) => tombol(g, nama, () => { bidang.tebal = n; bidang.hapus = false; }, { nyala: bidang.tebal === n, cat: ["cat garis", "--b", [7, 13, 21][i] + "px"] }));
      tombol(a, "Isi warna", () => { bidang.isi = !bidang.isi; }, { nyala: bidang.isi }); tombol(a, "Hapus garis", () => { bidang.hapus = !bidang.hapus; }, { nyala: bidang.hapus }); tombol(a, "Urungkan", urungkan); tombol(a, "Batal", batal); tombol(a, "Jadikan nyata", jadikan, { utama: true });
    } else {
      if (mode === "gambar") { petunjuk(datar ? "Ketuk tanah tempat kamu mau menggambar jalan, kolam, atau karpet." : "Ketuk tanah tempat gambarmu akan berdiri."); const b = baris("Letak gambar"); tombol(b, "Berdiri", () => { datar = false; }, { nyala: !datar }); tombol(b, "Di tanah", () => { datar = true; }, { nyala: datar }); }
      if (mode === "taruh") { petunjuk(`Ketuk tanah untuk menaruh ${NAMA[stempel].toLowerCase()}.`); const b = baris("Benda"); for (const n of katalog) tombol(b, NAMA[n] ?? n, () => { stempel = n; pesan = ""; }, { nyala: stempel === n }); }
      if (mode === "umpet") {
        const h = d.hilang, n = MILIKNYA[h?.apa ?? umpet].toLowerCase(); petunjuk(d.kantong ? `Ketemu. Tsumii sedang membawa pulang ${MILIKNYA[d.kantong].toLowerCase()}nya.` : !h ? `Ketuk tempat untuk menyembunyikan ${n} Tsumii.` : h.tahu ? `Tsumii sedang mencari ${n}nya. Kasih petunjuk lewat obrolan, atau pura-pura tidak tahu.` : `Tsumii belum sadar ${n}nya hilang.`);
        const b = baris("Barang Tsumii"); if (h) tombol(b, `Kembalikan ${n}`, () => kirim({ jenis: "barang", aksi: "kembali" })); else if (!d.kantong) for (const [k, v] of Object.entries(MILIKNYA)) tombol(b, v, () => { umpet = k; pesan = ""; }, { nyala: umpet === k });
      }
      if (mode === "proyek") {
        const milik = (s) => proyek.bagian.filter((q) => q.siapa === s).map((q) => q.apa + (q.selesai ? " ✓" : q.digarap ? " (sedang digambar)" : "")).join(", ");
        petunjuk(proyek ? `${proyek.nama[0].toUpperCase() + proyek.nama.slice(1)}. Tsumii: ${milik("tsumii")}. Kamu: ${milik("kamu")}.` : "Bangun sesuatu berdua dengan Tsumii. Bagiannya dibagi, dan dia mengerjakan satu bagian sehari.");
        const b = baris("Proyek");
        if (!proyek) for (const [k, nama] of contohProyek) tombol(b, nama[0].toUpperCase() + nama.slice(1), () => kirim({ jenis: "proyek", aksi: "mulai", apa: k }));
        else {
          for (const q of proyek.bagian) if (q.siapa === "kamu" && !q.selesai) { const siap = katalog.includes(q.apa); tombol(b, `${siap ? "Taruh" : "Gambar"} ${q.apa}`, () => { if (siap) { stempel = q.apa; ganti("taruh"); } else ganti("gambar"); pesan = `Ketuk di dalam lingkaran kapur untuk ${siap ? "menaruh" : "menggambar"} ${q.apa}.`; }); }
          tombol(b, "Sudahi proyek", () => kirim({ jenis: "proyek", aksi: "sudahi" }));
        }
      }
      if (mode === "atur") {
        const q = terpilih(); petunjuk(q ? `${q.b.nama[0].toUpperCase() + q.b.nama.slice(1)}${q.b.oleh ? "" : ", buatan Tsumii"}. Seret untuk memindahkannya.` : "Ketuk benda untuk memilihnya. Tenda, pohon besar, dan kolam ikan bawaan dunianya tidak bisa diubah."); const b = baris("Ubah benda");
        if (q) {
          const ubah = (x) => kirim({ jenis: "olah", aksi: "ubah", id: q.b.id, ...x }), gambar = q.b.rancangan.bagian.every((x) => x.bentuk === "goresan");
          tombol(b, "Putar", () => ubah({ arah: q.b.arah + PI / 6 })); tombol(b, "Besarkan", () => ubah({ kali: 1.18 })); tombol(b, "Kecilkan", () => ubah({ kali: 1 / 1.18 }));
          if (gambar && !q.b.rancangan.datar) { const kini = SIFAT.indexOf(q.b.sifat ?? "diam"); tombol(b, `Gerak: ${SIFAT[max(0, kini)]}`, () => ubah({ sifat: SIFAT[(kini + 1) % SIFAT.length] })); }
          if (q.b.oleh) tombol(b, "Kunci", () => ubah({ kunci: !q.b.kunci }), { nyala: !!q.b.kunci });
          tombol(b, "Hapus", () => { kirim({ jenis: "olah", aksi: "hapus", id: q.b.id }); pilih = null; });
        }
        for (const x of disita) tombol(b, `Minta balik ${x.nama}`, () => kirim({ jenis: "olah", aksi: "ambil", id: x.id }));
        if (kembali) tombol(b, `Kembalikan ${kembali}`, () => kirim({ jenis: "olah", aksi: "kembalikan" }));
      }
      const m = baris("Kuasamu"); for (const [n, nama] of [["gambar", "Gambar"], ["taruh", "Taruh benda"], ["atur", "Atur"], ["umpet", "Umpetin"], ["proyek", "Proyek berdua"]]) tombol(m, nama, () => ganti(n), { nyala: mode === n }); tombol(m, "Tutup", tutup, { utama: true });
    }
    if (fokus) [...alat.querySelectorAll("button")].find((b) => b.dataset.n === fokus || fokus.startsWith("Gerak") && b.dataset.n.startsWith("Gerak"))?.focus();
  }
  function ganti(m) {
    if (!mode) { sadar(); konteks.resume(); pandang.semula ??= { y: 1.3, angkat: .27, jauh: jepit(pandang.jauh, 8, 16) }; if (d.rajuk < 2) { tubuh.muncul("?"); raut("penasaran", 3, false); } }
    mode = m; pilih = null; pesan = ""; if (m === "gambar") lanjutkanDraf(); susun();
  }
  function tutup() { if (bidang.aktif) batal(); mode = null; pilih = null; pesan = ""; mata.pamer = null; susun(); }

  // --- menggambar ---
  function bukaBidang(t, rebah) {
    bidang.buka(t, rebah); d.aturPapan({ ...t, lebar: bidang.ukuran[0], aktif: true }); Object.assign(mata, { reaksi: d.t + 3, lihat: d.t - 7, terakhir: d.t, ujung: null, pensil: null, warna: "" });
    if (!d.buatan.some((b) => b.maju < 1 && !b.oleh)) { d.antre = []; d.mulai("tonton"); } kirim({ jenis: "kertas", buka: true });         // kalau dia sendiri sedang menggambar sesuatu, dia meneruskannya: kalian menggambar bersama
  }
  function lanjutkanDraf() { try { const x = JSON.parse(localStorage.getItem(DRAF)); if (!x?.goresan?.length) return; datar = !!x.datar; bukaBidang({ x: x.di.x, z: x.di.z, arah: x.di.arah }, datar); bidang.goresan = x.goresan; bidang.lukis(); } catch { localStorage.removeItem(DRAF); } }
  function usai() { bidang.tutup(); d.aturPapan(null); simpanDraf(); mata.ujung = mata.pensil = null; }
  function batal() { if (!bidang.aktif) return; const ada = !bidang.kosong; usai(); kirim({ jenis: "kertas", buka: false }); if (ada && d.rajuk < 2 && !d.bicara) raut(acakDari(["cemberut", "bengong", "sinis"]), 3, false); }
  function jadikan() {
    if (!bidang.aktif) return; bidang.akhir(); bidang.selesaikanTamu(); if (bidang.kosong) return batal(); const p = d.papan;
    const terkirim = kirim({ jenis: "olah", aksi: "coret", goresan: bidang.rancangan(), datar: bidang.datar, x: p.x, z: p.z, arah: p.arah, foto: bidang.foto(), warna: bidang.dipakai }); if (terkirim === false) return kabari("Tsumii sedang terputus. Gambarmu masih ada; coba lagi sebentar lagi.");
    mata.pamer = { x: p.x, z: p.z, lebar: bidang.ukuran[0], y: bidang.datar ? .2 : 1.5, angkat: bidang.datar ? .8 : .22, putar: p.arah + .62, jauh: pandang.jauh * 1.12, sampai: d.t + 5 };
    usai(); d.dengar = true; tubuh.muncul("!"); raut("kagum", 3, false); d.sampai = d.t + 1;
  }
  function urungkan() { if (!bidang.urung()) return; mata.terakhir = d.t; simpanDraf(); if (d.rajuk < 2 && !d.bicara && Math.random() < .4) raut(acakDari(["sinis", "jahil"]), 2.2, false); }
  function perlihatkan() { mata.lihat = d.t; bidang.baru = 0; kirim({ jenis: "gambarku", selesai: false, foto: bidang.foto(), warna: bidang.dipakai }); }
  function menemani() {
    const t = d.t, sampai = d.kegiatan === "tonton" && !d.tujuan, diam = t - mata.terakhir;
    if (!sibuk() && !bidang.tamu.length && (!bidang.kini && diam > 1.5 && bidang.baru > 320 && t - mata.lihat > 14 || bidang.baru > 2600 && t - mata.lihat > 26)) perlihatkan();
    if (!sampai || d.gerak || d.bicara || t < mata.reaksi || mata.pensil) return; mata.reaksi = t + 3.5 + Math.random() * 4.5;
    if (d.rajuk > 1) { if (bidang.baru > 60) { d.mulai("mengintip"); raut("sinis", 2.4, false); } return; }
    if (diam > 9) { raut(acakDari(["bosan", "bengong", "penasaran"]), 3, false); return; }
    d.mulai(acakDari(["miring", "mengintip", "angguk", "tunjuk", "miring"])); raut(acakDari(["penasaran", "kagum", "jahil", "suka", "senyum"]), 3, Math.random() < .35);
  }
  function gores(e, mulai) {
    for (const x of mulai ? [e] : e.getCoalescedEvents?.().length ? e.getCoalescedEvents() : [e]) { arahkan(x); const q = bidang.kena(sinar); if (!q) { bidang.akhir(); mata.ujung = null; continue; } mata.ujung = q[2].point.clone(); mata.terakhir = d.t; if (bidang.kini) bidang.lanjut(q); else bidang.mulai(q); }
  }

  // --- menyembunyikan barangnya: tidak di dalam benda, tidak di tempat asalnya, dan tidak di depan matanya ---
  function sembunyikan(p) {
    if (d.hilang || d.kantong) return; const h = d.sembunyikan(umpet, ...p);
    if (!h.gagal) return kirim({ jenis: "barang", aksi: "sembunyi", apa: umpet, x: h.x, z: h.z });
    pesan = { dekat: "Itu terlalu dekat dengan tempat asalnya. Pilih tempat lain.", dipakai: "Sedang dipakai Tsumii. Tunggu dia selesai.", terlihat: "Tsumii melihatmu. Tunggu dia menjauh, lalu coba lagi." }[h.gagal];
    if (h.gagal !== "dekat") { tubuh.muncul("!"); raut("sinis", 3, false); kirim({ jenis: "barang", aksi: "ketangkap", apa: umpet }); } susun();
  }

  // --- mouse. true: sudah ditangani di sini ---
  const tanah = (e) => { arahkan(e); const q = sinar.intersectObject(tempat.lantai)[0]; return q && hypot(q.point.x, q.point.z) < 13.1 ? [q.point.x, q.point.z] : null; };
  const V = new T.Vector3();
  function kenaBenda(e) {          // yang tepat ditunjuk, atau benda terkecil yang bingkainya memuat penunjuknya: gambar garis sulit diketuk tepat
    arahkan(e); const isi = [...tempat.buatan.values()].filter((q) => q.isi && q.akar.visible && q.b.maju >= 1), a = sinar.intersectObjects(isi.map((q) => q.isi), false)[0]; if (a) return isi.find((q) => q.isi === a.object);
    const px = e.clientX / innerWidth * 2 - 1, py = 1 - e.clientY / innerHeight * 2; let baik = null, luas = 1e9;
    for (const q of isi) { q.isi.geometry.boundingBox ?? q.isi.geometry.computeBoundingBox(); const kotak = q.isi.geometry.boundingBox; let [x1, y1, x2, y2] = [9, 9, -9, -9]; for (let i = 0; i < 8; i++) { V.set(kotak[i & 1 ? "max" : "min"].x, kotak[i & 2 ? "max" : "min"].y, kotak[i & 4 ? "max" : "min"].z).applyMatrix4(q.akar.matrixWorld).project(kamera); x1 = min(x1, V.x); x2 = max(x2, V.x); y1 = min(y1, V.y); y2 = max(y2, V.y); } const l = (x2 - x1) * (y2 - y1); if (px > x1 && px < x2 && py > y1 && py < y2 && l < luas) { luas = l; baik = q; } }
    return baik;
  }
  let tekan = null;
  function turun(e) {
    if (!mode) return false; tekan = { x: e.clientX, y: e.clientY, geser: false, apa: "kosong" };
    if (bidang.aktif) { arahkan(e); if (bidang.kena(sinar)) { tekan.apa = "gores"; const awal = bidang.kosong; gores(e, true); if (d.rajuk < 2 && !d.bicara && (awal || bidang.warna !== mata.warna)) { tubuh.muncul("!"); raut(awal ? "penasaran" : "kagum", 2, false); } mata.warna = bidang.warna; } }
    else if (mode === "atur") { const q = kenaBenda(e); if (q) { const p = tanah(e); pilih = q.b.id; tekan.apa = "benda"; geser = p ? [q.b.x - p[0], q.b.z - p[1]] : [0, 0]; } susun(); }
    return true;
  }
  function gerak(e) {
    if (!mode || !tekan) return false; if (tekan.apa === "gores") { gores(e, false); return true; }
    if (!tekan.geser && hypot(e.clientX - tekan.x, e.clientY - tekan.y) > 5) tekan.geser = true; if (!tekan.geser) return true;
    if (tekan.apa === "benda") { const p = tanah(e), q = terpilih(); if (p && q) { const x = p[0] + geser[0], z = p[1] + geser[1], j = max(1, hypot(x, z) / 13); tekan.ke = [x / j, z / j]; q.akar.position.set(x / j, 0, z / j); } return true; }
    if (!bidang.aktif) { pandang.putar -= e.movementX * .0052; pandang.angkat = jepit(pandang.angkat + e.movementY * .0042, .12, 1.2); mata.bebas = true; } return true;
  }
  function naik(e, batal = false) {
    if (!mode || !tekan) return false; const k = tekan; tekan = null;
    if (k.apa === "gores") { bidang.akhir(); mata.ujung = null; mata.terakhir = d.t; simpanDraf(); }
    else if (k.apa === "benda") { if (k.ke) { if (batal) terpilih()?.akar.position.set(terpilih().b.x, 0, terpilih().b.z); else kirim({ jenis: "olah", aksi: "ubah", id: pilih, x: k.ke[0], z: k.ke[1] }); } }
    else if (!k.geser && !batal && !bidang.aktif) {
      const p = tanah(e); if (mode === "atur") { if (pilih !== null) { pilih = null; susun(); } return true; } if (!p) return true; pesan = "";
      if (mode === "umpet") { sembunyikan(p); return true; }
      if (mode === "gambar") { bukaBidang({ x: p[0], z: p[1], arah: pandang.putar }, datar); susun(); }
      else if (mode === "taruh") { kirim({ jenis: "olah", aksi: "taruh", benda: stempel, x: p[0], z: p[1], arah: beda(pandang.putar, 0) }); tempat.cipratan(...p); }
    }
    return true;
  }

  // --- kamera: seluruh dunianya selagi memilih tempat, dan lurus ke bidangnya selagi menggambar ---
  function mengarahkan(dt) {
    if (!mode) return false; const m = 1 - exp(-dt * 3), s = tan(kamera.fov * PI / 360), lebar = kamera.aspect;
    const q = kini.pamer; if (q) { for (const k of ["x", "y", "z", "angkat", "jauh"]) pandang[k] += (q[k] - pandang[k]) * m; pandang.putar += beda(q.putar, pandang.putar) * m * .7; return true; }
    if (!bidang.aktif) { mata.bebas ??= false; const jauh = jepit(15.6 / s / max(.8, min(1.7, lebar * 1.05)), 20, 50); for (const [k, v] of Object.entries({ x: 0, z: 0, y: lebar < 1.1 ? -3.4 : -2.1, ...(mata.bebas ? {} : { angkat: .62, jauh }) })) pandang[k] += (v - pandang[k]) * m; return true; }
    const p = d.papan, [l, t] = bidang.ukuran, tegak = lebar < 1.1, samping = (tegak ? .55 : .85) * d.sisi, tuju = bidang.datar ? { y: 0, angkat: 1.02, jauh: max((t * .9 + 1.6) / 2 / s, (l + (tegak ? 1.6 : 2.4)) / 2 / s / lebar) } : { y: t / 2 - (tegak ? 1.1 : .62), angkat: .035, jauh: max((t + 1.9) / 2 / s, (l + (tegak ? 1.6 : 2.3)) / 2 / s / lebar) };
    Object.assign(tuju, { x: p.x + cos(p.arah) * samping + (bidang.datar ? sin(p.arah) * .9 : 0), z: p.z - sin(p.arah) * samping + (bidang.datar ? cos(p.arah) * .9 : 0) }); for (const [k, v] of Object.entries(tuju)) pandang[k] += (v - pandang[k]) * m; pandang.putar += beda(p.arah, pandang.putar) * m; mata.bebas = false; return true;
  }

  function langkah(dt) {
    if (bidang.aktif) { const ujung = bidang.langkah(dt); if (ujung && !mata.pensil) { d.mulai("tunjuk"); raut(acakDari(["jahil", "senyum", "suka"]), 3, false); } else if (ujung && !d.gerak) d.mulai("sentuh"); if (mata.pensil && !ujung) { mata.terakhir = d.t; tubuh.muncul("♪"); simpanDraf(); } mata.pensil = ujung; menemani(); }
    if (mode === "umpet") { const g = tempat.barang[d.hilang?.apa ?? umpet]; cincin.visible = g.visible; cincin.position.set(g.position.x, g.position.y + .07, g.position.z); cincin.scale.setScalar(.75); return; }
    const q = mode === "atur" ? terpilih() : null; cincin.visible = !!q; if (q) { const r = max(.7, q.b.rancangan.jari) + .3; cincin.position.set(q.akar.position.x, .07, q.akar.position.z); cincin.scale.setScalar(r); }
  }
  tombolBuka.addEventListener("click", () => ganti("gambar"));
  addEventListener("keydown", (e) => {
    if (!mode) return; const menulis = document.activeElement?.id === "teks" && document.activeElement.value;
    if (e.key === "Escape") { if (!bidang.aktif) tutup(); else if (bidang.kosong) { batal(); susun(); } } else if (e.key.toLowerCase() === "z" && (e.ctrlKey || e.metaKey) && !menulis && bidang.aktif) { e.preventDefault(); urungkan(); }
    else if (e.key === "Delete" && !menulis && pilih !== null && mode === "atur") { kirim({ jenis: "olah", aksi: "hapus", id: pilih }); pilih = null; susun(); }
  });
  const kini = {
    bidang, mata, turun, gerak, naik, mengarahkan, langkah, ganti, tutup, jadikan, batal, tempatkan: (t, rebah = false) => { mode ??= "gambar"; datar = rebah; bukaBidang(t, rebah); susun(); }, pilih: (id) => { mode = "atur"; pilih = id; susun(); },
    get buka() { return !!mode; }, get pamer() { return mode && !bidang.aktif && !mata.bebas && mata.pamer && d.t < mata.pamer.sampai ? mata.pamer : null; }, get menggambar() { return bidang.aktif; }, get mode() { return mode; }, get lirik() { return mata.pensil ?? mata.ujung; }, get foto() { return bidang.aktif && !bidang.kosong ? bidang.foto() : null; },
    kabar(x) { if (x.katalog) katalog = x.katalog; disita = x.disita ?? []; if (x.kembali !== undefined) kembali = x.kembali; if (pilih !== null && !x.benda.some((b) => b.id === pilih)) pilih = null; if (mode && !bidang.aktif) susun(); },
    berproyek(x) { proyek = x.kini; contohProyek = x.contoh; if (mode === "proyek") susun(); }, segarkan() { if (mode === "umpet") susun(); },
    ditolak(x) { pesan = x.teks; susun(); }, bertamu: (x) => bidang.bertamu(x),
  };
  return kini;
}
