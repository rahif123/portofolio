"use strict";
// ?lang=en: bahasa Inggris. ?sematan: dipasang di dalam halaman lain, ikut tema halaman itu.
const TANYA = new URLSearchParams(location.search), EN = TANYA.get("lang") === "en", kt = (id, en) => (EN ? en : id);
if (EN) { document.documentElement.lang = "en"; document.title = "Cats Learning to Walk"; document.querySelectorAll("[data-en]").forEach((e) => (e.innerHTML = e.dataset.en)); document.querySelectorAll("[data-en-label]").forEach((e) => e.setAttribute("aria-label", e.dataset.enLabel)); }
if (TANYA.has("sematan")) {
  document.documentElement.classList.add("sematan"); document.querySelectorAll("a").forEach((a) => (a.target = "_top"));
  try { const induk = parent.document.documentElement, ikut = () => (document.documentElement.dataset.theme = induk.dataset.theme || ""); ikut(); new MutationObserver(ikut).observe(induk, { attributeFilter: ["data-theme"] }); } catch {}
}
let tampak = true; new IntersectionObserver((e) => (tampak = e[e.length - 1].isIntersecting)).observe(document.querySelector("main")); // diam saat tidak terlihat
const $ = (id) => document.getElementById(id), LAMA = 12, BANYAK = 30, UJUNG = 20;
const gj = $("jalur").getContext("2d"), go = $("otak").getContext("2d"), gg = $("grafik").getContext("2d");
const JENIS = [["datar", kt("Datar", "Flat")], ["bukit", kt("Bukit", "Hills")], ["tangga", kt("Tangga", "Stairs")], ["kasar", kt("Berbatu", "Rocky")], ["licin", kt("Licin", "Slippery")]];
let mode = "latihan", jenis = "datar", med = Sim.medan("datar"), cepat = 1, target = 0, panggung = null, medLama = null, dtGambar = 0.016;
let kawanan, kucing = [], riwayat = [], rekor = 0, tunggu = 0, lalu = 0;
const benihBaru = () => 1 + Math.floor(Math.random() * 1e6), opsi = () => ({ licin: jenis === "licin", goyang: benihBaru() });
const tekan = (sel, t) => document.querySelectorAll(sel).forEach((b) => b.setAttribute("aria-pressed", b === t));

function lepas() { kucing = kawanan.gen.map((x) => Sim.kucing(x, med, opsi())); tunggu = 0; }
function dariNol() { kawanan = new Sim.Kawanan(BANYAK, (Math.random() * 1e9) | 0); riwayat = []; rekor = 0; target = 0; lepas(); }
function balap() { const o = opsi(); kucing = Object.entries(TERLATIH).map(([nama, x]) => Object.assign(Sim.kucing(Float32Array.from(x.gen), med, o), { nama: EN ? { pemula: "Beginner", datar: "Flat-trained", campur: "All-terrain" }[nama] : x.nama, palet: x.palet })); tunggu = 0; $("kabar").hidden = true; }
const mulai = () => (mode === "latihan" ? lepas() : balap());
function gantiMedan(j) { jenis = j; med = Sim.medan(j === "licin" ? "datar" : j, benihBaru()); mulai(); }
/** Yang sampai garis akhir diurutkan dari yang tercepat, sisanya dari yang terjauh. */
const urutan = (k) => (k.jarak > UJUNG ? 1000 - k.t : k.jarak);
const selesai = () => kucing.every((k) => !k.hidup || k.t >= (mode === "latihan" ? LAMA : 32) || k.jarak > UJUNG);
function maju(n) { for (const k of kucing) { for (let i = 0; i < n; i++) { if (k.hidup && k.jarak <= UJUNG) Sim.langkah(k); else if (target) break; if (!target) Gerak.catat(k); } if (target) k.riwayat = null; } }
function akhirGenerasi() {
  const j = Math.max(...kucing.map((k) => k.jarak)); riwayat.push(j); rekor = Math.max(rekor, j);
  kawanan.lanjut(kucing.map(Sim.nilai)); lepas();
}
function terdepan() { let a = null; for (const k of kucing) if (k.hidup && (!a || k.jarak > a.jarak)) a = k; return a || kucing.reduce((x, k) => (k.jarak > x.jarak ? k : x)); }

function gambar() {
  const d = terdepan();
  if (panggung) {
    if (medLama !== med || tarik) { panggung.medan(med, jenis === "licin"); medLama = med; }
    nama(panggung.gambar(kucing, d, mode === "balapan", dtGambar, sisa), d);
  }
  // Panel bawah cukup digambar bergantian, supaya panggung 3D tetap lancar.
  if ((giliran = !giliran)) { otak(d); papan(d); } else { jalur(d); grafik(); }
}
/** Nama pembalap, atau penanda kucing terdepan saat latihan, ditulis sebagai teks halaman supaya tajam. */
function nama(titik, d) {
  const e = $("nama"), W = $("dunia").clientWidth, atas = [], pakai = (mode === "balapan" ? titik : titik.filter((t) => t.k === d)).sort((a, b) => b.k.jarak - a.k.jarak); e.hidden = false;
  while (e.children.length < 3) e.append(document.createElement("span"));
  [...e.children].forEach((t, i) => {
    const q = pakai[i]; t.hidden = !q || q.x < 0 || q.x > W; if (t.hidden) return; let y = q.y;
    t.textContent = mode === "balapan" ? q.k.nama : kt("terdepan", "leader"); const s = t.offsetWidth / 2 + 4;
    while (atas.some((a) => Math.abs(a[0] - q.x) < 150 && Math.abs(a[1] - y) < 28)) y -= 28; atas.push([q.x, y]);
    t.style.transform = `translate(${Math.round(Math.max(s, Math.min(W - s, q.x)) - t.offsetWidth / 2)}px, ${Math.round(Math.max(30, y) - 28)}px)`;
  });
}
function papan(d) {
  const isi = mode === "latihan" ? [[kt("Generasi", "Generation"), kawanan.ke], [kt("Jarak", "Distance"), Math.max(0, d.jarak).toFixed(1) + " m"], [kt("Rekor", "Record"), rekor.toFixed(1) + " m"], [kt("Masih jalan", "Still walking"), kucing.filter((k) => k.hidup).length + "/" + BANYAK]]
    : [...kucing].sort((a, b) => urutan(b) - urutan(a)).map((k) => [k.nama, Math.max(0, k.jarak).toFixed(1) + " m"]);
  $("papan").replaceChildren(...isi.map(([a, b]) => { const e = document.createElement("div"), t = document.createElement("dt"), v = document.createElement("dd"); t.textContent = a; v.textContent = b; e.append(t, v); return e; }));
}
/** Skala tegak peta lintasan, mengikuti medan tertinggi dan terendah. Dibekukan selama menggambar. */
let skala = [2, 3.6];
const ukur = () => { if (tarik) return; let a = 1.8, b = -1.2; for (let i = 8; i < 8 + (UJUNG + 1) * 4; i++) { a = Math.max(a, med[i] + 0.3); b = Math.min(b, med[i] - 0.3); } skala = [a, a - b + 0.4]; };
const JX = (w) => (x) => ((x + 1) / (UJUNG + 2)) * w;
function jalur(d) {
  const c = $("jalur"), w = (c.width = Math.round(c.clientWidth / 2)), h = (c.height = Math.round(c.clientHeight / 2)), f = JX(w), Yj = (v) => Math.round(((skala[0] - v) / skala[1]) * h); ukur();
  gj.fillStyle = "#cbead6"; gj.fillRect(0, 0, w, h);
  for (let x = 0; x < w; x++) { const y = Yj(Sim.tinggi(med, (x / w) * (UJUNG + 2) - 1)); gj.fillStyle = "#7a4a2c"; gj.fillRect(x, y, 1, h); gj.fillStyle = "#4f8f3c"; gj.fillRect(x, y, 1, 3); }
  for (const k of kucing) { const q = k.badan.getPosition(); gj.fillStyle = k === d ? "#c3201b" : k.hidup ? "#ea963e" : "#5b6b60"; gj.fillRect(Math.round(f(q.x)) - 1, Yj(Sim.tinggi(med, q.x)) - 5, k === d ? 5 : 3, k === d ? 5 : 3); }
}
function otak(d) {
  const c = $("otak"), r = devicePixelRatio || 1, w = c.clientWidth, h = c.clientHeight; c.width = w * r; c.height = h * r; go.setTransform(r, 0, 0, r, 0, 0);
  const K = [[d.masuk, 118], [d.hid, w * 0.52], [d.keluar, w - 118]], y = (i, n) => 16 + ((h - 32) * (i + 0.5)) / n; let a = 0;
  const kabel = (A, B, dari, ke) => { for (let j = 0; j < B.length; j++) { a++; for (let i = 0; i < A.length; i++) { const v = d.gen[a++] * A[i]; if (Math.abs(v) < 0.22) continue; go.strokeStyle = v > 0 ? "#ffd257" : "#58b7e8"; go.globalAlpha = Math.min(0.85, Math.abs(v) * 0.45); go.lineWidth = Math.min(3, Math.abs(v) * 1.4); go.beginPath(); go.moveTo(dari, y(i, A.length)); go.lineTo(ke, y(j, B.length)); go.stroke(); } } };
  kabel(d.masuk, d.hid, 118, w * 0.52); kabel(d.hid, d.keluar, w * 0.52, w - 118); go.globalAlpha = 1;
  for (const [v, x] of K) v.forEach((n, i) => { const s = v.length > 15 ? 6 : 10; go.fillStyle = "#29483b"; go.fillRect(x - s / 2 - 1, y(i, v.length) - s / 2 - 1, s + 2, s + 2); go.globalAlpha = Math.min(1, Math.abs(n) + 0.08); go.fillStyle = n > 0 ? "#ffd257" : "#58b7e8"; go.fillRect(x - s / 2, y(i, v.length) - s / 2, s, s); go.globalAlpha = 1; });
  go.fillStyle = "#cfe0d2"; go.font = '13px "Schibsted Grotesk"'; go.textBaseline = "middle"; go.textAlign = "right";
  for (const [t, i, n] of [[kt("sendi kaki", "leg joints"), 0, 8], [kt("gerak badan", "body motion"), 8, 4], [kt("telapak", "paws"), 12, 4], [kt("tanah depan", "ground ahead"), 16, 4], [kt("irama", "rhythm"), 20, 2]]) go.fillText(t, 104, (y(i, 22) + y(i + n - 1, 22)) / 2);
  go.textAlign = "left"; (EN ? ["front right", "front left", "hind right", "hind left"] : ["depan kanan", "depan kiri", "belakang kanan", "belakang kiri"]).forEach((t, i) => go.fillText(t, w - 106, (y(i * 2, 8) + y(i * 2 + 1, 8)) / 2));
}
function grafik() {
  const c = $("grafik"), r = devicePixelRatio || 1, w = c.clientWidth, h = c.clientHeight; c.width = w * r; c.height = h * r; gg.setTransform(r, 0, 0, r, 0, 0);
  gg.font = '13px "Schibsted Grotesk"'; gg.fillStyle = "#cfe0d2";
  if (!riwayat.length) return gg.fillText(kt("Grafik muncul setelah generasi pertama selesai.", "The chart appears after the first generation."), 14, 26);
  const hi = Math.max(10, ...riwayat), l = Math.min(26, (w - 50) / riwayat.length); gg.textAlign = "right";
  for (const v of [0, hi / 2, hi]) { const y = h - 22 - ((h - 44) * v) / hi; gg.fillStyle = "#ffffff30"; gg.fillRect(42, y, w - 50, 1); gg.fillStyle = "#cfe0d2"; gg.fillText(Math.round(v) + " m", 36, y + 4); }
  riwayat.forEach((v, i) => { const t = ((h - 44) * Math.max(0, v)) / hi; gg.fillStyle = v === rekor ? "#ffd257" : "#ea963e"; gg.fillRect(44 + i * l, h - 22 - t, Math.max(1, l - 2), t); }); gg.textAlign = "left";
}
function bingkai(now) {
  requestAnimationFrame(bingkai); if (!tampak) return void (lalu = now);
  const dt = Math.min(0.05, (now - lalu) / 1000); lalu = now; dtGambar = dt;
  if (mode === "latihan" && target) {
    const a = performance.now(); while (performance.now() - a < 24 && target) { maju(12); if (selesai()) { akhirGenerasi(); if (kawanan.ke >= target) { target = 0; $("lompat").disabled = false; $("kabar").hidden = true; } } }
    if (target) { $("kabar").textContent = kt("Melatih generasi ", "Training generation ") + kawanan.ke; $("kabar").hidden = false; }
  } else if (!selesai()) {
    sisa += dt * 60 * (mode === "latihan" ? cepat : 1); const a = performance.now(); while (sisa >= 1 && performance.now() - a < 14) { maju(1); sisa--; } sisa = Math.min(sisa, 8);
  } else if ((tunggu += dt), (sisa = Math.min(8, sisa + dt * 60)), kucing.forEach((k) => { for (let i = 1; i <= sisa; i++) Gerak.catat(k); }), (sisa %= 1), tunggu > (mode === "latihan" ? 0.7 : 0.2)) {
    if (mode === "latihan") akhirGenerasi(); else if ($("kabar").hidden) { const m = kucing.reduce((a, k) => (urutan(k) > urutan(a) ? k : a)); $("kabar").textContent = m.jarak > UJUNG ? kt(`${m.nama} menang, ${UJUNG} m dalam ${m.t.toFixed(1)} detik`, `${m.nama} wins, ${UJUNG} m in ${m.t.toFixed(1)} seconds`) : kt(`${m.nama} paling jauh, ${m.jarak.toFixed(1)} m`, `${m.nama} got farthest, ${m.jarak.toFixed(1)} m`); $("kabar").hidden = false; }
  }
  gambar();
}
let sisa = 0, giliran = false;
$("medan").append(...JENIS.map(([j, n]) => { const b = document.createElement("button"); b.type = "button"; b.textContent = n; b.dataset.medan = j; b.setAttribute("aria-pressed", j === jenis); b.onclick = () => { tekan("[data-medan]", b); gantiMedan(j); }; return b; }));
document.querySelectorAll("[data-mode]").forEach((b) => (b.onclick = () => { mode = b.dataset.mode; target = 0; $("lompat").disabled = false; $("kabar").hidden = true; tekan("[data-mode]", b); document.querySelectorAll("fieldset.latihan,fieldset.balapan").forEach((f) => (f.hidden = !f.classList.contains(mode))); mulai(); }));
document.querySelectorAll("[data-cepat]").forEach((b) => (b.onclick = () => { cepat = +b.dataset.cepat; tekan("[data-cepat]", b); }));
$("lompat").onclick = () => { target = kawanan.ke + 5; $("lompat").disabled = true; };
$("ulang").onclick = () => { $("lompat").disabled = false; $("kabar").hidden = true; dariNol(); };
$("mulai").onclick = () => (jenis === "gambar" ? balap() : gantiMedan(jenis));
let tarik = false, akhir = null;
const lukis = (e) => {
  const r = $("jalur").getBoundingClientRect(), x = ((e.clientX - r.left) / r.width) * (UJUNG + 2) - 1, y = Math.max(skala[0] - skala[1], Math.min(skala[0], skala[0] - ((e.clientY - r.top) / r.height) * skala[1]));
  const [x0, y0] = akhir || [x, y], n = Math.max(1, Math.ceil(Math.abs(x - x0) / 0.25));
  for (let i = 0; i <= n; i++) { const j = Math.round((x0 + ((x - x0) * i) / n + 3) / 0.25); if (j >= 22 && j < med.length) med[j] = y0 + ((y - y0) * i) / n; } akhir = [x, y];
};
$("jalur").onpointerdown = (e) => { tarik = true; akhir = null; med = med.slice(); $("jalur").setPointerCapture(e.pointerId); lukis(e); };
$("jalur").onpointermove = (e) => tarik && lukis(e);
$("jalur").onpointerup = $("jalur").onpointercancel = () => {
  if (!tarik) return; tarik = false;
  for (let i = 22; i < med.length; i++) med[i] = Math.max(med[i - 1] - 0.1, Math.min(med[i - 1] + 0.08, med[i]));
  for (let q = 0; q < 4; q++) { const a = med.slice(); for (let i = 23; i < med.length - 2; i++) med[i] = (a[i - 2] + a[i - 1] + a[i] + a[i + 1] + a[i + 2]) / 5; } // lekukan tajam dibulatkan
  if (jenis !== "licin") jenis = "gambar"; tekan("[data-medan]", document.querySelector(`[data-medan="${jenis}"]`)); mulai();
};
dariNol();
Panggung.buat($("dunia")).then((p) => { panggung = p; $("kabar").hidden = true; requestAnimationFrame(bingkai); }).catch((e) => { console.error(e); $("kabar").textContent = kt("Browser ini tidak bisa menampilkan 3D (WebGL).", "This browser cannot show 3D (WebGL)."); $("kabar").hidden = false; });
