// Dunia Tsumii: menggambar, menerima mouse dan ketikan, dan memberinya indra. Refleksnya terjadi di sini seketika;
// kata-kata dan keputusannya datang dari server (saga/dunia.py), sesudah badannya lebih dulu bereaksi.
import * as T from "../pustaka/three.js";
import { pasangAdmin } from "./admin.js";
import { kocok } from "./buatan.js";
import { detak, layar, skala } from "./gambar.js";
import { kudaKuda } from "./kertas.js";
import { BARANG, GERAK, Laku, PULAU } from "./laku.js";
import { Tempat, waktu } from "./tempat.js";
import { buatTubuh } from "./tubuh.js";

const $ = (i) => document.getElementById(i), { PI, sin, cos, abs, min, max, hypot, exp, atan2 } = Math, param = new URLSearchParams(location.search);
const jepit = (x, a, b) => min(b, max(a, x)), beda = (a, b) => ((((a - b + PI) % (2 * PI)) + 2 * PI) % (2 * PI)) - PI;
const TANDA = { kaget: ["!"], kesal: ["#", "#f0626c"], tertawa: ["♪"], senyum: ["♪", "#ffd98a"], khawatir: ["…"], malu: ["…", "#f59ab3"], suka: ["♥", "#f59ab3"], kagum: ["!", "#ffd98a"], penasaran: ["?"], cemberut: ["#", "#f0626c"], panik: ["💧"], sedih: ["…"], bengong: ["…"], jahil: ["♪"], melet: ["♪"], bangga: ["♪", "#ffd98a"] };
// Raut mukanya selagi asyik sendiri, bergantian tiap beberapa detik; null = menurut suasana hatinya.
const MUKA = {
  buku: ["penasaran", "kagum", null, "bengong", "suka"], teh: ["lega", "suka", null], musik: ["suka", "senyum", "lega"], boneka: ["suka", "jahil", "senyum", "bangga"], rebah: ["lega", "bosan", "bengong", null], kolam: ["penasaran", "kagum", "suka"], tengok: ["penasaran", "bengong"], cari: ["khawatir", "penasaran", "panik", "bengong"], ayunan: ["tertawa", "senyum", "suka"],
  teropong: ["penasaran", "kagum"], langit: ["kagum", "lega", "bengong", "suka"], batu: ["senyum", "kagum", "bangga"], kupu: ["senyum", "kagum", "jahil"], sembunyi: ["jahil", "kedip", "penasaran"], ngambek: ["cemberut", "sinis", "kesal"], menjauh: ["cemberut", "sinis"], mengintip: ["jahil", "penasaran"], gambar: ["penasaran", null, "senyum", "jahil"], hapus: ["jahil", "melet", "jahil", "kedip"], pindah: ["jahil", "bangga", "senyum"],
  tonton: ["penasaran", "kagum", null, "bengong", "jahil", "suka"], buatan: ["bangga", "suka", "kagum", "lega"], kantuk: ["ngantuk"], tidur: ["ngantuk"], diam: [null, null, "penasaran", "bengong", "jahil", "bosan", "sinis", "suka"], jalan: [null, "senyum", "penasaran", "suka"],
};
const RAJUK = [null, ["sinis", "malu", "cemberut", "bengong"], ["cemberut", "sinis", "kesal"]], SEDIH = ["sedih", "bengong", "sedih", "khawatir"];       // yang belum diselesaikan tetap terlihat di mukanya
const SISA = { kesal: ["cemberut", "sinis", "malu"], malu: ["sinis", "cemberut", "lega"], kaget: ["bengong", "penasaran"], tertawa: ["suka", "jahil"], senyum: ["suka", "jahil", "bangga"], jahil: ["kedip", "melet"], bangga: ["kedip", "malu"], cemberut: ["sinis", "malu"], khawatir: ["sedih", "lega"], panik: ["lega", "malu"], kagum: ["suka"] };       // sesudah selesai bicara
const acakDari = (a) => a[Math.floor(Math.random() * a.length)];
const EMOTE = { "?": ["?"], "!": ["!"], "...": ["…"], hati: ["♥", "#f59ab3"], nada: ["♪", "#ffd98a"], marah: ["#", "#f0626c"], keringat: ["💧"] };

const gl = new T.WebGLRenderer({ canvas: $("kanvas"), antialias: true, powerPreference: "low-power" });
gl.setPixelRatio(min(1.5, devicePixelRatio)); skala.value = gl.getPixelRatio(); gl.shadowMap.enabled = true; gl.shadowMap.type = T.PCFShadowMap; gl.outputColorSpace = T.SRGBColorSpace;
const adegan = new T.Scene(), kamera = new T.PerspectiveCamera(33, 1, .1, 160), d = new Laku(), tempat = new Tempat(adegan), tubuh = await buatTubuh();
adegan.add(tubuh.akar, tubuh.bayang);
function ukur() { gl.setSize(innerWidth, innerHeight, false); kamera.aspect = innerWidth / innerHeight; kamera.fov = innerWidth < innerHeight ? 42 : 33; if (param.has("demo") && innerWidth <= 1040) kamera.setViewOffset(innerWidth, innerHeight, 0, 62, innerWidth, innerHeight); else kamera.clearViewOffset(); kamera.updateProjectionMatrix(); layar.value.set(innerWidth, innerHeight); }
addEventListener("resize", ukur); ukur();
let jamPaksa = param.has("jam") ? Number(param.get("jam")) : null, demo = null;
const jam = () => jamPaksa ?? new Date().getHours(), sematan = param.has("demo") && window.parent !== window;        // sematan: di dalam halaman lain, yang harus tetap bisa digulir
tempat.suasana(jam(), true);

// --- kamera: mengikuti dengan santai, bisa diputar ------------------------
const pandang = { putar: .12, angkat: .27, jauh: 11.5, x: 0, z: 0, y: 1.3, diseret: -99, semula: null };
function letakKamera() {
  const r = pandang.jauh * cos(pandang.angkat); kamera.position.set(pandang.x + sin(pandang.putar) * r, pandang.y + pandang.jauh * sin(pandang.angkat), pandang.z + cos(pandang.putar) * r);
  kamera.lookAt(pandang.x, pandang.y + .12, pandang.z); d.kamera = [kamera.position.x, kamera.position.z];
}
function ikuti(dt) {
  if (admin?.mengarahkan(dt)) return letakKamera();
  if (pandang.semula) { const m = 1 - exp(-dt * 2.4), q = pandang.semula; for (const k of ["y", "angkat", "jauh"]) pandang[k] += (q[k] - pandang[k]) * m; if (abs(q.jauh - pandang.jauh) < .02 || d.t - pandang.diseret < 1) pandang.semula = null; }
  const m = 1 - exp(-dt * 1.9), b = d.benda && !d.tujuan ? d.benda : null, [px, pz] = b ? [d.x * .45 + b.x * .55, d.z * .45 + b.z * .55] : [d.x, d.z]; pandang.x += (px - pandang.x) * m; pandang.z += (pz - pandang.z) * m;
  // Menggambar atau memakai buatannya: dilihat dari depan bendanya, agak menyamping supaya dia tidak menutupinya; di cermin, dari arah pantulannya.
  if (b && d.t - pandang.diseret > 9) { const samping = beda(atan2(d.x - b.x, d.z - b.z), b.arah), tuju = b.arah + (d.alas ? .3 : d.kegiatan === "buatan" && b.rancangan.pakai.cara === "bercermin" ? -samping : samping > 0 ? samping - 1.0 : samping + 1.0); pandang.putar += beda(tuju, pandang.putar) * (1 - exp(-dt * .9)); }
  else if (!d.tujuan && !d.loncat && d.pose !== "ngambek" && d.rajuk < 2 && d.t - pandang.diseret > 9) {       // jangan lama-lama melihat punggungnya
    const c = beda(d.arah, pandang.putar); if (abs(c) > .75) pandang.putar += Math.sign(c) * (abs(c) - .7) * (1 - exp(-dt * .55));
  }
  letakKamera();
}

// --- balon ucapan: terketik pelan ----------------------------------------
const balon = { teks: "", asli: "", n: 0, sampai: 0 };
function tulis(teks, asli = "", lama = Infinity) { if (balon.teks !== teks) balon.n = 0; Object.assign(balon, { teks, asli, sampai: lama === Infinity ? Infinity : d.t + lama }); $("asli").textContent = asli; if (teks) $("balon").classList.add("ada"); }
function gambarBalon(dt) {
  if (balon.teks && d.t > balon.sampai) { balon.teks = ""; $("balon").classList.remove("ada"); }
  if (!balon.teks) return;
  if (balon.n < balon.teks.length) { balon.n = min(balon.teks.length, balon.n + dt * 27); $("ucapan").textContent = balon.teks.slice(0, Math.ceil(balon.n)); }
  const p = tubuh.puncak.project(kamera), b = $("balon"), l = b.offsetWidth, t = b.offsetHeight, x = jepit((p.x + 1) / 2 * innerWidth - l / 2, 10, innerWidth - l - 10), y = jepit((1 - p.y) / 2 * innerHeight - t - 12, 10, ($("tombol")?.offsetTop ?? (admin?.buka ? $("alat").offsetTop : innerHeight - 80)) - t - 10);
  b.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
}

// --- indra dan refleks ----------------------------------------------------
let santai = { apa: "", raut: null, sampai: 0 }, ws, wajah = "netral", rautSampai = 0, colek = [], ketik = -99, bersin = 40 + Math.random() * 90, tetes = 500 + Math.random() * 900, sepi = 0, zzz = 0, terakhirKabar = "", mendungAsli = null, dialami = {};
const kirim = (o) => ws?.readyState === 1 && ws.send(JSON.stringify(o));
function raut(r, lama = 3, tanda = true) { if (tanda && r !== tubuh.raut && TANDA[r]) tubuh.muncul(...TANDA[r]); tubuh.raut = r; rautSampai = d.t + lama; }
// Yang dia alami diberitahukan ke server; di sana diputuskan mau dikomentari atau tidak.
function alami(apa, jeda = 45) { if (d.t - (dialami[apa] ?? -999) < jeda) return; dialami[apa] = d.t; kirim({ jenis: "alami", apa }); }
function sadar() {                          // kamu bergerak saat dia terlelap
  if (d.pose !== "kantuk" || !d.lelap) return false;
  d.mulai("diam", 5); d.gerak = null; d.vy = 3.4; raut("kaget", 1.1); setTimeout(() => raut("malu", 4, false), 1100); alami("ketahuan", 5); return true;
}
function dicolek() {
  sadar(); colek = [...colek.filter((x) => d.t - x < 7), d.t];
  if (colek.length >= 4) { colek = []; raut("kesal", 9); d.antre = []; d.mulai("hentak"); d.susun(["hentak", Math.random() < .5 ? "ngambek" : "menjauh"]); alami("dicolek_terus", 8); }
  else { d.vy = d.y ? d.vy : 2.6; const r = colek.length === 1 ? "kaget" : acakDari(["kesal", "cemberut"]); raut(r, 2.6); if (colek.length < 3) setTimeout(() => { if (!d.bicara && colek.length < 3) raut(acakDari(["cemberut", "sinis", "malu", "melet"]), 3, false); }, 1300); if (!d.tujuan && d.pose === "berdiri") d.mulai(colek.length === 1 ? "miring" : "geleng"); kirim({ jenis: "sentuh", apa: "goda" }); }
}
function dielus() {
  if (d.rajuk > 1) { sadar(); raut(acakDari(["kesal", "cemberut"]), 3); if (!d.tujuan && d.pose === "berdiri") d.mulai(acakDari(["geleng", "mundur"])); return kirim({ jenis: "sentuh", apa: "elus" }); }       // belum dibujuk: ditepis
  sadar(); raut(acakDari(["elus", "elus", "malu", "lega"]), 3.2, false); tubuh.muncul("♥", "#f59ab3"); setTimeout(() => { if (!d.bicara) raut(acakDari(["suka", "malu", "cemberut"]), 3, false); }, 3000); kirim({ jenis: "sentuh", apa: "elus" }); }

// --- bangunannya: rancangannya datang dari server, tempatnya dicari di sini, lalu dia menggambarnya ---
let bangunan = [], majuLalu = {}, dikenal = false;
const tenang = matchMedia("(prefers-reduced-motion: reduce)").matches;
function terimaBangunan(daftar) {
  const lalu = new Map(bangunan.map((b) => [b.id, b]));
  bangunan = daftar.map((b) => { const l = lalu.get(b.id); if (l && l.versi === b.versi) return l; if (l && b.x === null) lalu.delete(b.id); return { ...b, baru: b.oleh === "kamu" && !l && dikenal && !tenang }; });
  d.aturBuatan(bangunan.filter((b) => b.x !== null));
  for (const b of bangunan) if (b.x === null) { const t = d.cariTempat(b.rancangan.jari, b.dekat); if (!t) { kirim({ jenis: "penuh", id: b.id }); continue; } Object.assign(b, t); kirim({ jenis: "tempatkan", id: b.id, ...t }); d.aturBuatan(bangunan.filter((x) => x.x !== null)); }
  bangunan = bangunan.filter((b) => b.x !== null); tempat.aturBuatan(bangunan);
  for (const b of bangunan) if (b.oleh && dikenal && !lalu.has(b.id)) { tempat.cipratan(b.x, b.z); if (!d.lelap && d.rajuk < 2 && d.kegiatan !== "gambar" && !admin?.menggambar) { tubuh.muncul("!"); d.antre = []; d.mulai("b" + b.id); d.lari = true; } }       // milikmu yang baru: dia berlari melihatnya
  dikenal = true;
  if (d.kegiatan !== "gambar" && !admin?.menggambar && !d.lelap && bangunan.some((b) => b.maju < 1 && !b.oleh && !lalu.has(b.id))) d.susun(["gambar"]);       // idenya masih hangat: langsung dikerjakan
}
let gayaPakai = 0;
function membangun(dt) {
  const b = d.benda; if (!b) return;
  if (d.kegiatan === "gambar" && d.pose === "gambar") { const m = b.maju >= 1 ? 1 : Math.floor(b.maju * 12) / 12; if (m > (majuLalu[b.id + "/" + b.versi] ?? 0)) { majuLalu[b.id + "/" + b.versi] = m; kirim({ jenis: "maju", id: b.id, maju: m }); } if (Math.random() < dt / 9) raut(acakDari(["senyum", "penasaran", "jahil", "bangga", "netral"]), 3, Math.random() < .4); }
  // menikmati buatannya, menurut cara yang dia rancang sendiri
  if (d.kegiatan === "buatan" && !d.tujuan && !d.loncat && !d.gerak && !d.bicara && d.pose === "berdiri" && d.t > gayaPakai) {
    gayaPakai = d.t + 2.6 + Math.random() * 2.5; const g = { bercermin: ["miring", "putar", "lambai", "miring", "sembunyi_muka"], sentuh: ["sentuh", "miring", "sentuh"] }[b.rancangan.pakai.cara] ?? ["miring", "angguk", "tunjuk", "mengintip"], p = g[Math.floor(Math.random() * g.length)];
    d.mulai(p); if (p === "sembunyi_muka") raut("malu", 3); else if (Math.random() < .7) raut(acakDari(b.rancangan.pakai.cara === "bercermin" ? ["kedip", "melet", "bangga", "jahil", "sinis", "suka", "cemberut"] : ["bangga", "suka", "kagum", "lega"]), 2.6, false);
  }
}
function selesaiMembangun(b) { majuLalu[b.id + "/" + b.versi] = 1; kirim({ jenis: "maju", id: b.id, maju: 1 }); tempat.aturBuatan(bangunan); tubuh.muncul("!"); raut("kagum", 1.6, false); setTimeout(() => { if (!d.bicara) raut("bangga", 4, false); }, 1600); setTimeout(() => tubuh.muncul("♪"), 700); }

// --- barangnya yang kamu sembunyikan: badannya yang mencari, server yang mengingat dan berkata-kata (saga/sembunyi.py) ---
function terimaBarang(x) {
  const tadi = d.hilang?.apa, sudah = !!d.hilang?.tahu; d.aturHilang(x.hilang, x.hafal);
  if (d.hilang?.tahu && !sudah) { d.antre = []; tubuh.muncul("!"); raut("kaget", 1.6, false); d.mulai("cari"); }
  if (x.petunjuk !== undefined && d.tunjukkan(x.petunjuk)) { d.antre = []; tubuh.muncul("?"); raut("sinis", 2.5, false); }
  if (x.panas !== undefined && d.panas(x.panas)) { d.antre = []; tubuh.muncul(x.panas ? "!" : "…"); }
  if (x.kembali && sudah && !d.lelap) { tubuh.muncul("!"); raut("lega", 2, false); d.antre = []; d.mulai(BARANG[tadi].kegiatan); d.lari = true; }
  admin?.segarkan();
}
// Proyek yang kalian bangun berdua: lahannya dicari di sini, lalu ditandai lingkaran kapur.
function terimaProyek(x) {
  const p = x.kini; d.lahan = p && p.x !== null ? [p.x, p.z] : null;
  if (p && p.x === null) { let t = null; for (const jari of [2.4, 1.8, 1.2, .7]) if (t = d.cariTempat(jari)) break; t ??= { x: 0, z: 2.5 }; kirim({ jenis: "proyek", aksi: "letak", x: t.x, z: t.z }); }
  tempat.aturProyek(p); admin?.berproyek(x);
}
function mencari(x) {
  const lalu = (r, ms) => setTimeout(() => { if (!d.bicara) raut(r, 3, false); }, ms); kirim({ jenis: "barang", aksi: x });
  if (x === "hilang") { tubuh.muncul("?"); raut("kaget", 1.4, false); lalu("khawatir", 1400); }
  else if (x === "curiga") { tubuh.muncul("#", "#f0626c"); raut("sinis", 5, false); }
  else if (x === "kosong") { tubuh.muncul("#", "#f0626c"); raut("kesal", 3, false); d.mulai("hentak"); }
  else if (x === "ketemu") { tubuh.muncul("!"); raut("kagum", 1.5, false); setTimeout(() => tubuh.muncul("♥", "#f59ab3"), 900); lalu("lega", 1500); admin?.segarkan(); }
}

// --- jahilnya: barangmu dihapus atau dipindahkan. Ketuk dia atau barangnya selagi beraksi, dan dia kepergok. ---
let ulah = null;
function mengusik(x) {
  if (x.batal) return kepergok(false);
  const b = bangunan.find((q) => q.id === x.id), gagal = () => kirim({ jenis: "usil", id: x.id, hasil: "batal" });
  if (!b || admin?.buka || d.lelap || d.kegiatan === "gambar" || document.hidden) return gagal();
  if (x.apa === "pindah") { const t = d.cariTempat(b.rancangan.jari, x.dekat) ?? (b.rancangan.tapak ? d.cariTempat(1.2, x.dekat) : null); if (!t) return gagal(); d.ke_mana = t; }
  d.antre = []; ulah = { id: x.id, apa: x.apa, sejak: d.t }; if (!d.mulai((x.apa === "hapus" ? "h" : "p") + x.id)) { ulah = null; return gagal(); }
  raut("jahil", 3, false); tubuh.muncul("♪");
}
function kepergok(kabari = true) {
  if (!ulah) return; const { id } = ulah; ulah = null; d.antre = []; d.mulai("diam", 3); d.gerak = null; d.vy = 4.2; raut("panik", 1.6); d.mulai("sembunyi_muka"); setTimeout(() => { if (!d.bicara) raut(acakDari(["malu", "melet", "sinis"]), 3, false); }, 1600);
  if (kabari) kirim({ jenis: "usil", id, hasil: "kepergok" });
}
function usaiMengusik(apa) {
  const b = d.terusik; d.terusik = null; if (!ulah || ulah.id !== b.id) return; ulah = null; tempat.cipratan(b.x, b.z); tubuh.muncul("♪"); raut(apa === "terhapus" ? "melet" : "bangga", 4, false); d.mulai(apa === "terhapus" ? "putar" : "angguk");
  kirim({ jenis: "usil", id: b.id, hasil: "selesai", x: b.x, z: b.z, arah: b.arah });
}
function awasiUlah() { if (ulah && !["hapus", "pindah"].includes(d.kegiatan) && !d.lanjut && !d.siap.length) { kirim({ jenis: "usil", id: ulah.id, hasil: "batal" }); ulah = null; } }

function rasakan(dt) {
  const t = d.t, bebas = !admin?.menggambar && d.rajuk < 2 && !d.bicara && !d.dengar && !d.tujuan && !d.loncat && !d.gerak;
  tempat.suasana(jam()); d.malam = tempat.w === "malam"; d.dengar = t - ketik < 2.2;
  if (t > rautSampai && !d.bicara) {
    const apa = d.gerak === "mengintip" ? "mengintip" : d.lelap ? "tidur" : d.kegiatan;
    if (apa !== santai.apa || t > santai.sampai) { const isi = apa === "tidur" || apa === "kantuk" ? MUKA[apa] : RAJUK[d.rajuk] ?? (d.murung ? SEDIH : MUKA[apa] ?? MUKA.jalan), p = isi.filter((x) => x !== santai.raut || x === null || isi.length === 1); santai = { apa, raut: acakDari(p.length ? p : [null]), sampai: t + 3.5 + Math.random() * 5 }; }
    tubuh.raut = santai.raut ?? wajah;
  }
  // terlelap: z melayang; sesekali dia tersentak sendiri
  if (d.lelap && t > zzz) { zzz = t + 1.7; tubuh.muncul("z", "#e5e1ff", 2.2); }
  // bersin
  if (t > bersin) { bersin = t + 150 + Math.random() * 320; if (bebas && d.pose === "berdiri") { d.mulai("bersin"); setTimeout(() => { tubuh.muncul("!"); alami("bersin", 60); }, 800); } }
  // kupu-kupu: dikejar, atau hinggap di kepalanya kalau dia diam
  const q = tempat.kupu[0]; d.kupu = [q.x, q.z];
  if (bebas && !q.hinggap && !d.malam && !d.lelap && hypot(q.x - d.x, q.z - d.z) < 1.5 && Math.random() < dt * .3) { q.hinggap = 7; tubuh.muncul("!"); d.mulai("diam", 7.5); tubuh.raut = "kaget"; rautSampai = t + 1.2; setTimeout(() => raut("bengong", 1.6, false), 1200); setTimeout(() => raut("suka", 4, false), 2800); alami("kupu", 150); }
  if (q.hinggap > 0 && (d.laju > .3 || d.y > .1)) q.hinggap = 0;
  if (q.hinggap < 0) q.hinggap = 0;
  // hujan dan pelangi
  if (mendungAsli === null && t > tetes) { tetes = t + (tempat.tujuHujan ? 1100 + Math.random() * 1500 : 60 + Math.random() * 60); cuaca(!tempat.tujuHujan); }
  // ikan melompat: dia terkejut lalu senang, kalau kebetulan melihatnya
  const lompat = tempat.ikanLompat; if (lompat) { tempat.ikanLompat = null; if (bebas && !d.lelap && hypot(lompat.g.position.x - d.x, lompat.g.position.z - d.z) < 7) { tubuh.muncul("!"); d.arah = atan2(lompat.g.position.x - d.x, lompat.g.position.z - d.z); raut("kaget", 1, false); setTimeout(() => raut("kagum", 4), 1000); alami("ikan", 240); } }
  // lama tidak ditemani: dia datang sendiri melihat kamu
  sepi += dt; if (sepi > 75 && bebas && !d.lelap && d.pose === "berdiri" && Math.random() < dt / 30) { sepi = 20; d.susun(["dekati", "mengintip"]); }
  // mata: ke kupu-kupu yang hinggap, ke yang sedang dibuka, atau ke mouse
  const l = admin?.lirik ? (V.copy(admin.lirik).project(kamera), [jepit((V.x - (tubuh.puncak.project(kamera).x)) * 1.6, -1.4, 1.4), jepit(.35 - V.y * 1.4, -1.2, 1.2)]) : q.hinggap > 0 ? [0, -1.3] : [penunjuk.x * .9, -penunjuk.y * .7]; tubuh.lirik[0] += (l[0] - tubuh.lirik[0]) * (1 - exp(-dt * 7)); tubuh.lirik[1] += (l[1] - tubuh.lirik[1]) * (1 - exp(-dt * 7));
  const kini = JSON.stringify({ laku: d.kegiatan, pose: d.tujuan ? d.lari ? "lari" : "jalan" : d.pose, di: d.di, benda: d.benda?.id ?? null, tidur: d.kegiatan === "tidur" && d.lelap, hujan: tempat.tujuHujan > .5 });
  if (kini !== terakhirKabar && ws?.readyState === 1) { terakhirKabar = kini; kirim({ jenis: "badan_dunia", ...JSON.parse(kini) }); }
}
function cuaca(hujan) {
  if (hujan === tempat.tujuHujan > .5) return;
  tempat.tujuHujan = hujan ? 1 : 0;
  if (hujan) setTimeout(() => { if (d.lelap) return; tubuh.muncul("!"); raut("kaget", 1.4, false); d.susun(["langit"]); d.lama = 3; alami("hujan", 300); setTimeout(() => { if (tempat.tujuHujan && !d.bicara) { d.mulai("tenda"); d.lari = true; } }, 5200); }, 1500);
  else if (!d.malam) { tempat.pelangi = 34; setTimeout(() => { if (d.lelap) return; tubuh.muncul("!"); d.susun(["langit"]); raut("kagum", 8, false); alami("pelangi", 300); }, 3500); }
}

// --- mouse dan ketikan ----------------------------------------------------
const penunjuk = { x: 0, y: 0 }, sinar = new T.Raycaster(), titik = new T.Vector2(); let tekan = null;
const arahkan = (e) => { titik.set(e.clientX / innerWidth * 2 - 1, 1 - e.clientY / innerHeight * 2); sinar.setFromCamera(titik, kamera); };
const kena = (e) => { arahkan(e); const a = sinar.intersectObject(tubuh.akar, true)[0], b = sinar.intersectObject(tempat.lantai)[0], c = sinar.intersectObjects([...tempat.buatan.values()].filter((q) => q.akar.visible && q.isi && q.b.maju >= 1).map((q) => q.isi), false)[0], k = admin?.bidang.kena(sinar)?.[2], dekat = min(b?.distance ?? 1e9, c?.distance ?? 1e9, k?.distance ?? 1e9); return a && a.distance < dekat ? "dia" : c && c.distance <= dekat ? { benda: [...tempat.buatan.values()].find((q) => q.isi === c.object).b } : b ? [b.point.x, b.point.z] : null; };
const K = $("kanvas");
K.addEventListener("pointerdown", (e) => { konteks.resume(); tekan = { x: e.clientX, y: e.clientY, t: performance.now(), geser: false, apa: kena(e) }; K.setPointerCapture(e.pointerId);
  if (tekan.apa !== "dia" && admin?.turun(e)) { tekan = null; sepi = 0; return; }
  if (tekan.apa === "dia") tekan.elus = setInterval(dielus, 1300, (tekan.sudah = false)); });
K.addEventListener("pointermove", (e) => {
  penunjuk.x = e.clientX / innerWidth * 2 - 1; penunjuk.y = 1 - e.clientY / innerHeight * 2; sepi = min(sepi, 40);
  if (admin?.gerak(e) || !tekan || tekan.apa === "dia") return;
  if (!tekan.geser && hypot(e.clientX - tekan.x, e.clientY - tekan.y) > 5) tekan.geser = true;
  if (tekan.geser) { pandang.putar -= e.movementX * .0052; pandang.angkat = jepit(pandang.angkat + e.movementY * .0042, .06, 1.15); pandang.diseret = d.t; }
});
K.addEventListener("pointerup", (e) => {
  if (admin?.naik(e) || !tekan) return; clearInterval(tekan.elus); const lama = performance.now() - tekan.t;
  if (ulah && !tekan.geser && lama < 1200) { const q = tekan.apa, b = d.benda; if (q === "dia" || b && (q?.benda === b || Array.isArray(q) && hypot(q[0] - b.x, q[1] - b.z) < b.rancangan.jari + 1.2)) { tekan = null; sepi = 0; return kepergok(); } }
  if (tekan.apa === "dia") { if (lama < 1200) dicolek(); }
  else if (!tekan.geser && tekan.apa?.benda) { sadar(); tubuh.muncul("?"); d.antre = []; d.mulai("b" + tekan.apa.benda.id); if (d.t - (dialami.buatan ?? -99) > 9) { dialami.buatan = d.t; kirim({ jenis: "alami", apa: "buatan", id: tekan.apa.benda.id }); } }      // kamu menunjuk buatannya
  else if (!tekan.geser && Array.isArray(tekan.apa)) {        // kamu menunjuk sesuatu: dia penasaran, lalu memeriksanya
    const [x, z] = tekan.apa; if (demo?.ketuk(x, z)) { tekan = null; sepi = 0; return; } tempat.cipratan(x, z); sadar(); if (hypot(x, z) < PULAU + 1) { tubuh.muncul("?"); d.antre = []; d.mulai("tengok", 5, [x, z]); alami("ditunjuk", 60); }
  }
  tekan = null; sepi = 0; void e;
});
K.addEventListener("pointercancel", (e) => { admin?.naik(e, true); clearInterval(tekan?.elus); tekan = null; });        // di layar sentuh, geseran tegak menjadi milik halamannya
if (sematan) K.style.touchAction = "pan-y";
if (!sematan) K.addEventListener("wheel", (e) => { if (admin?.menggambar) return; if (admin?.buka) admin.mata.bebas = true; else pandang.semula = null; pandang.jauh = jepit(pandang.jauh * exp(e.deltaY * .0011), 5.5, admin?.buka ? 42 : 26); }, { passive: true });
$("teks").addEventListener("input", () => { if (!sadar() && d.t - ketik > 6 && !d.lelap) tubuh.muncul("?"); ketik = d.t; sepi = 0; if (d.pose === "ngambek" && Math.random() < .1) d.mulai("mengintip"); });
let kataHilang = 0;
$("kirim").addEventListener("submit", (e) => {
  e.preventDefault(); konteks.resume(); const teks = $("teks").value.trim(); if (!teks) return;
  if (!kirim({ jenis: "tanya", teks, ...(admin?.foto ? { foto: admin.foto } : {}) }) && ws?.readyState !== 1) return kabari("Tsumii sedang terputus. Pastikan dia masih menyala.");
  $("teks").value = ""; tampilkan(teks); ketik = -99; henti();
});
function tampilkan(teks) { sepi = 0; sadar(); pamit = /\b(?:selamat (?:malam|tidur)|good ?night|met (?:malam|tidur|bobo)|oyasumi)\b/i.test(teks); $("kata").textContent = teks; $("kata").classList.add("ada"); clearTimeout(kataHilang); kataHilang = setTimeout(() => $("kata").classList.remove("ada"), 5200); }
function kabari(t) { $("kabar").textContent = t; $("kabar").hidden = !t; }

// --- suara: kalimat datang bertahap ---------------------------------------
const konteks = new AudioContext(), analis = konteks.createAnalyser(), gelombang = new Uint8Array(512); analis.fftSize = 512; analis.connect(konteks.destination);
let aktif = false, pamit = false, antre = [], jalan = 0, sumber = null, habis = true, senandung = 0, lagu = null, hentiBisu = null;
function henti() { antre = []; jalan++; aktif = false; habis = true; lagu = null; try { sumber?.stop(); } catch { /* belum mulai */ } sumber = null; hentiBisu?.(); senandung = 0; d.bicara = false; if (balon.sampai === Infinity) balon.sampai = d.t; }
async function putar() {
  const giliran = ++jalan; kirim({ jenis: "bunyi", nyala: true });
  while (antre.length && giliran === jalan) {
    const k = antre.shift(); d.bicara = !k.lagu; if (k.jenis !== "gumam") raut(k.ekspresi ?? "netral", 5);
    if (k.bisu) k.audio = null;
    tulis(k.kalimat ?? k.teks ?? "", k.asli ?? ""); let bunyi = null;
    if (k.audio && konteks.state === "running") try { bunyi = await konteks.decodeAudioData(k.audio instanceof ArrayBuffer ? k.audio : Uint8Array.from(atob(k.audio), (c) => c.charCodeAt(0)).buffer); } catch (e) { console.warn("Audio dilewati", e); }
    if (giliran !== jalan) return;
    if (bunyi) { const s = sumber = konteks.createBufferSource(); s.buffer = bunyi; s.connect(analis); lagu = k.lagu ? { ...k.lagu, mulai: konteks.currentTime } : null; if (lagu) d.mulai("musik", bunyi.duration); await new Promise((ok) => { s.onended = ok; s.start(); }); lagu = null; }
    else { senandung = 1; await new Promise((ok) => { hentiBisu = ok; setTimeout(ok, 900 + (k.kalimat ?? "").length * 55); }); senandung = 0; }
    if (giliran !== jalan) return;
    sumber = null; if (!antre.length && !habis) { d.bicara = false; await new Promise((ok) => { tunggu = ok; setTimeout(ok, 9000); }); }
  }
  if (giliran !== jalan) return;
  d.bicara = false; balon.sampai = d.t + 2.6; rautSampai = d.t + 1.2; kirim({ jenis: "bunyi", nyala: false }); aktif = false;
  if (SISA[tubuh.raut] && !d.rajuk && !d.murung && Math.random() < .75) setTimeout(() => { if (!d.bicara && !aktif) raut(acakDari(SISA[tubuh.raut] ?? ["netral"]), 2.8, false); }, 1000);
  if (pamit) { pamit = false; d.susun(["tidur"]); }
}
let tunggu = null;
function ucap(x) { antre.push(x); tunggu?.(); tunggu = null; if (!aktif) { aktif = true; putar(); } }
function mulut(dt) {
  let v = 0; if (sumber) { analis.getByteTimeDomainData(gelombang); let j = 0; for (const x of gelombang) j += ((x - 128) / 128) ** 2; v = jepit((Math.sqrt(j / 512) - .012) * 5.5, 0, 1); } else if (senandung && balon.n < balon.teks.length) v = max(0, sin(d.t * 19)) * .55;
  tubuh.mulut += (v - tubuh.mulut) * (1 - exp(-dt * (v > tubuh.mulut ? 28 : 16)));
  if (lagu) { const p = konteks.currentTime - lagu.mulai, b = lagu.lirik.findLast?.((x) => x[0] <= p); if (b) tulis("♪ " + b[2], b[1]); }
}

// --- server -----------------------------------------------------------------
function terima(x) {
  if (x.jenis === "layar") { wajah = x.wajah ?? "netral"; merajuk(x.ngambek ?? 0, !!x.murung); if (x.hujan !== undefined && x.hujan !== null) { mendungAsli = x.hujan; cuaca(x.hujan); } }
  else if (x.jenis === "mikir") { if (x.pengguna) { henti(); d.dengar = true; ketik = d.t; } setTimeout(() => { if (!d.bicara && x.pengguna) { tubuh.muncul("…"); if (!d.tujuan && d.pose === "berdiri" && !d.gerak) d.mulai("miring"); } }, 700); }
  else if (["gumam", "ucap", "lanjut"].includes(x.jenis)) { habis = false; ucap(x); }
  else if (x.jenis === "tulis") raut(x.ekspresi ?? "netral", 5);
  else if (x.jenis === "terdengar") tampilkan(x.teks);
  else if (x.jenis === "selesai") { habis = true; tunggu?.(); }
  else if (x.jenis === "diam") henti();
  else if (x.jenis === "galat") { henti(); raut("khawatir", 5); tulis(x.teks, "", 6); }
  else if (x.jenis === "gerak") { sepi = 0; const g = []; for (const a of x.aksi) if (EMOTE[a]) setTimeout(() => tubuh.muncul(...EMOTE[a]), g.length * 900); else if (!admin?.menggambar || GERAK.includes(a)) g.push(a); if (ulah && !["hapus", "pindah"].some((k) => g.includes(k))) g.splice(0, g.length, ...g.filter((a) => GERAK.includes(a) && a !== "lompat")); if (g.length) d.susun(g); }
  else if (x.jenis === "bangunan") { terimaBangunan(x.benda); admin?.kabar(x); }
  else if (x.jenis === "barang") terimaBarang(x);
  else if (x.jenis === "proyek") terimaProyek(x);
  else if (x.jenis === "usil") mengusik(x);
  else if (x.jenis === "coretan") admin?.bertamu(x);
  else if (x.jenis === "ditolak") admin?.ditolak(x);
  else if (x.jenis === "gambarku") pajang(x);
  else if (x.jenis === "lakukan" && !admin?.menggambar && !(d.rajuk > 1 && !["tidur", "bangun"].includes(x.apa)) && !d.hilang?.tahu && !d.kantong && !ulah && !(d.kegiatan === "gambar" && x.apa !== "tidur") && !d.bicara && !d.antre?.length) { if (x.apa === "bangun") d.mulai("regang"); else d.mulai(x.apa, min(x.lama || 0, 240)); }
}
// Yang mengganjal di hatinya: badannya berubah saat mulai, saat luluh, dan saat selesai.
function merajuk(kini, murung) {
  const tadi = d.rajuk; d.rajuk = kini; d.murung = murung; if (kini === tadi) return; santai.sampai = 0; if (d.lelap) return;
  if (kini === 2 && !admin?.menggambar) { if (!d.antre?.length && d.kegiatan !== "ngambek") d.susun(["hentak", "ngambek"]); }
  else if (kini === 1) { tubuh.muncul("…"); if (["ngambek", "sembunyi"].includes(d.kegiatan)) d.sampai = min(d.sampai, d.t + 1.5); }
  else if (!kini) { tubuh.muncul("♪"); raut("malu", 3, false); if (!admin?.menggambar) d.susun(["dekati", "miring"]); }
}
// Gambar kertas dari versi sebelumnya masih terpajang di kuda-kudanya, sampai kamu menghapusnya dari menu.
let kuda = null;
function pajang(x) {
  kuda?.removeFromParent(); kuda = null; d.kuda = x.foto ? { x: x.x, z: x.z } : null; d.aturBuatan(d.buatan); if (!x.foto) return;
  kuda = kudaKuda(x.foto); kuda.position.set(x.x, 0, x.z); kuda.rotation.y = x.arah; adegan.add(kuda);
}
// Kuasamu atas dunianya; di halaman demo tidak ada, karena di sana tidak ada server yang menyimpannya.
const V = new T.Vector3(), admin = param.has("demo") ? null : pasangAdmin({ d, tubuh, tempat, kamera, sinar, arahkan, pandang, kirim, raut, sadar, konteks, sibuk: () => aktif || d.bicara, adegan, kanvas: K, kabari });
// Dia hanya di sini selama halamannya terlihat; kalau tertutup jendela lain, dia pulang ke desktop.
let terlihat = 0;
function hadir() { terakhirKabar = ""; if (document.hidden) return; kirim({ jenis: "dunia", buka: true }); if (admin?.menggambar) kirim({ jenis: "kertas", buka: true }); }
document.addEventListener("visibilitychange", () => { clearTimeout(terlihat); if (!document.hidden) return hadir(); terlihat = setTimeout(() => { henti(); kirim({ jenis: "dunia", buka: false }); }, 1500); });
function sambung() {
  ws = new WebSocket(`ws://${location.host}/ws`); ws.onopen = () => { kabari(""); hadir(); };
  ws.onmessage = (m) => terima(JSON.parse(m.data)); ws.onclose = () => { henti(); kabari("Tsumii sedang tidur atau terputus. Mencoba lagi…"); setTimeout(sambung, 2000); };
}
if (param.has("contoh")) kabari("");
else if (param.has("demo")) { ws = demo = await (await import("./demo.js")).bukaDemo({ d, tempat, terima, tampilkan, cuaca, konteks, langit: (j) => { jamPaksa = j; }, pandang, sibuk: () => aktif || d.bicara, raut, tubuh, mengusik: () => !!ulah, bahasa: param.get("lang") === "en" ? "en" : "id" }); kabari(""); }
else sambung();

// --- putaran ----------------------------------------------------------------
let lalu = performance.now();
function maju(dt) { d.langkah(dt); demo?.langkah(dt); for (const x of d.siap.splice(0)) if (x === "jadi") selesaiMembangun(d.benda); else if (x === "terhapus" || x === "terpindah") usaiMengusik(x); else if (["hilang", "curiga", "kosong", "ketemu"].includes(x)) mencari(x); else if (x === "mulai" && d.kegiatan === "tengok") { d.gerak = null; tubuh.muncul(Math.random() < .5 ? "?" : "…"); } awasiUlah(); mulut(dt); rasakan(dt); membangun(dt); tubuh.langkah(d, dt, kamera.position); tempat.tinggiKepala = tubuh.puncak.y - .46; tempat.langkah(dt, d, kamera.position); if (d.pose === "ayun") { tempat.sudutAyun = tubuh.n.ayun; mengayun(); } ikuti(dt); admin?.langkah(dt); kuda?.userData.cahaya(); d.sorot = admin?.pamer ?? null; d.tinjau = !!admin?.buka && !admin.menggambar && !d.sorot; tempat.singkirkan(kamera.position, d); }
function mengayun() { const a = tubuh.n.ayun ?? 0; tubuh.akar.position.set(d.x, 3.85 - 3.5 * cos(a) - .0, d.z - 3.5 * sin(a)); tubuh.akar.rotation.x = a; }
function bingkai(ms) { const dt = min(.1, (ms - lalu) / 1000); lalu = ms; tubuh.akar.rotation.x = 0; for (let s = dt; s > 0; s -= .034) maju(min(s, .034)); gambarBalon(dt); if (!tenang) { detak.value = Math.floor(ms / 260) % 4 * .55; kocok.value = Math.floor(ms / 150) % 6; } gl.render(adegan, kamera); jalannya = !param.has("diam") && tampak ? requestAnimationFrame(bingkai) : 0; }
let tampak = true, jalannya = requestAnimationFrame(bingkai);
if (sematan) new IntersectionObserver(([e]) => { tampak = e.isIntersecting; if (tampak && !jalannya) { lalu = performance.now(); jalannya = requestAnimationFrame(bingkai); } }).observe(K);       // digulir pergi: dunianya berhenti, tidak menghabiskan baterai
window.__dunia = { terimaBarang, terimaProyek, d, tubuh, tempat, pandang, maju, terima, raut, dicolek, dielus, cuaca, tulis, admin, terimaBangunan, mengusik, kepergok, gambar: () => { gambarBalon(.5); gl.render(adegan, kamera); }, kamera, waktu, gl };
