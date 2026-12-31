// Dunia Tsumii tanpa aplikasinya, untuk halaman web: dunia.html?demo&lang=en
// Badan, dunia, dan caranya menggambar tetap kode yang sama. Yang diganti hanya server: di sini tidak ada Claude,
// jadi rancangannya diambil dari contoh.json (dikarang Claude sebelumnya) dan ucapannya dari rekaman di web/suara.
const TEKS = {
  id: { judul: "Dunia Tsumii", kanvas: "Dunia Tsumii. Seret untuk memutar pandangan, klik Tsumii untuk mencoleknya, tahan untuk mengelus, klik tanah untuk menunjukkan sesuatu.", bangun: "Minta bangun sesuatu", menggambar: "Dia sedang menggambar", jeda: "Dia istirahat dulu", bersiap: "Sebentar lagi mulai", ulang: "Hapus semua buatannya", hujan: "Turunkan hujan", terang: "Hentikan hujan", malam: "Jadikan malam", siang: "Jadikan siang", bunyi: "Nyalakan suara", bisu: "Matikan suara", minta: "Bangun sesuatu, dong.", hapus: "Buatanmu kuhapus, ya.",
    taruh: "Taruh barang", umpet: "Umpetin barangnya", selesai: "Selesai", balik: "Minta balik", kembali: "Kembalikan", aku: "Iya, itu aku", bukan: "Nggak tahu, tuh", mintaBalik: "Balikin, dong!", kukembalikan: "Nih, kukembalikan.",
    taruhDi: "Ketuk tanahnya. Nanti bisa dia usik, lho.", umpetDi: "Pilih barangnya, lalu ketuk tempatnya.", penuh: "Barangmu sudah banyak. Itu dulu, ya.", ulah: "Dia mengusik barangmu! Klik dia!", belum: "Dia belum sadar. Tunggu sebentar.", mencari: "Dia sedang mencari barangnya.", menuduh: "Dia mencurigaimu.",
    dekat: "Terlalu dekat dengan tempat asalnya. Pilih tempat lain.", dipakai: "Sedang dia pakai. Tunggu dia selesai.", terlihat: "Dia melihatmu! Tunggu dia menjauh.", barang: { buku: "Buku", boneka: "Boneka kucing", cangkir: "Cangkir teh" } },
  en: { judul: "Tsumii’s world", kanvas: "Tsumii’s world. Drag to look around, click Tsumii to poke her, hold to pet her, click the ground to point at something.", bangun: "Ask her to build", menggambar: "She is drawing", jeda: "She’s on a break", bersiap: "She’ll start soon", ulang: "Clear her buildings", hujan: "Make it rain", terang: "Stop the rain", malam: "Make it night", siang: "Make it day", bunyi: "Turn sound on", bisu: "Turn sound off", minta: "Build something, please.", hapus: "I’m clearing your buildings.",
    taruh: "Place something", umpet: "Hide her things", selesai: "Done", balik: "Ask for it back:", kembali: "Give back:", aku: "Yes, it was me", bukan: "No idea", mintaBalik: "Give it back!", kukembalikan: "Here, you can have it back.",
    taruhDi: "Tap the ground. She may mess with it later.", umpetDi: "Pick a thing, then tap a hiding spot.", penuh: "That’s plenty for now.", ulah: "She’s messing with your things! Click her!", belum: "She hasn’t noticed yet. Give her a moment.", mencari: "She’s looking for it.", menuduh: "She suspects you.",
    dekat: "Too close to where it belongs. Try another spot.", dipakai: "She’s using it. Wait until she’s done.", terlihat: "She saw you! Wait until she walks away.", barang: { buku: "Book", boneka: "Cat plush", cangkir: "Teacup" } },
};
const JEDA = { ditunjuk: 14, buatan: 9, elus: 5, goda: 4, ditaruh: 12 }, TERBANYAK = 6;       // detik; selebihnya sekali tiap menit. TERBANYAK: barang pengunjung

export async function bukaDemo({ d, tempat, terima, tampilkan, cuaca, langit, konteks, sibuk, pandang, raut, tubuh, mengusik, bahasa }) {
  const kata = TEKS[bahasa], suara = new URL("../suara/", import.meta.url), ambil = (u) => fetch(u).then((r) => { if (!r.ok) throw new Error(`${r.status} ${u}`); return r; });
  const [contoh, katalog, chibi, dunia] = await Promise.all([new URL("contoh.json", import.meta.url), new URL("katalog.json", import.meta.url), new URL("suara.json", suara), new URL("dunia.json", suara)].map((u) => ambil(u).then((r) => r.json())));
  const kalimat = Map.groupBy ? Map.groupBy([...chibi.kalimat, ...dunia.kalimat], (k) => k.apa) : [...chibi.kalimat, ...dunia.kalimat].reduce((m, k) => m.set(k.apa, [...m.get(k.apa) ?? [], k]), new Map());
  const terakhir = {}, isi = new Map(); let t = 0, benda = [], nomor = 0, rancangan = 0, giliran = 0, ide = 7, disapa = false, terbengkalai = 0, belum = false, nyala = false, permintaan = 0, segar = 0, coba = 0;
  let mode = null, dipilih = { taruh: "lampu", umpet: "buku" }, pesan = "", pesanSampai = 0, usil = null, ulahKe = Math.random() < .5 ? 0 : 1, diusik = null, hilang = null, dituduh = false, hafal = [];

  async function ucap(apa, penting = false) {
    if (!penting && (sibuk() || t - (terakhir[apa]?.t ?? -999) < (JEDA[apa] ?? 60))) return;
    const semua = kalimat.get(apa), pilihan = semua.filter((k) => k !== terakhir[apa]?.k || semua.length === 1), k = pilihan[Math.floor(Math.random() * pilihan.length)], urut = ++giliran; terakhir[apa] = { t, k }; let audio = null;
    if (nyala) try { if (!isi.has(k.berkas)) isi.set(k.berkas, await (await ambil(new URL(k.berkas, suara))).arrayBuffer()); audio = isi.get(k.berkas).slice(0); } catch (e) { console.warn("Rekaman dilewati", e); }
    if (urut !== giliran) return;
    if (penting) terima({ jenis: "diam" });
    terima({ jenis: "ucap", kalimat: k[bahasa], asli: k.ja, ekspresi: k.raut, audio }); terima({ jenis: "selesai" });
  }
  const garapan = () => benda.find((b) => b.maju < 1), kabari = () => terima({ jenis: "bangunan", benda: benda.map((b) => ({ ...b })) }), buatannya = () => benda.filter((b) => !b.oleh), milikmu = () => benda.filter((b) => b.oleh);
  function rancang() {
    const c = contoh[rancangan++ % contoh.length];
    benda.push({ id: ++nomor, versi: 1, nama: c.nama[bahasa], dekat: c.dekat, x: null, z: null, arah: 0, maju: 0, rancangan: c.rancangan }); belum = true; terbengkalai = 0; ucap(c.kata, true); kabari();
  }
  // Selagi memilih tempat, kameranya naik dan mundur supaya tanahnya tidak tertutup tombol.
  function ganti(m) { if (!m === !mode) { mode = m; return; } mode = m; const tegak = innerWidth < innerHeight; pandang.semula = m ? { y: tegak ? -.4 : .9, angkat: tegak ? .62 : .5, jauh: tegak ? 20 : 16 } : { y: 1.3, angkat: .27, jauh: 11.5 }; }
  const beri = (teks, lama = 4) => { pesan = teks; pesanSampai = t + lama; };

  // --- barangmu, yang bisa dia usik ---
  function menaruh(x, z) {
    if (milikmu().length >= TERBANYAK) return beri(kata.penuh);
    const k = katalog.find((q) => q.apa === dipilih.taruh); benda.push({ id: ++nomor, versi: 1, oleh: "kamu", nama: k.nama[bahasa], x, z, arah: Math.atan2(-x, 14 - z), maju: 1, rancangan: structuredClone(k.rancangan) });
    kabari(); ucap("ditaruh"); usil = t + 9 + Math.random() * 6; ide = Math.max(ide, t + 45);
  }
  function mulaiUsil() {
    const calon = milikmu(), b = calon[Math.floor(Math.random() * calon.length)], apa = ulahKe++ % 2 ? "pindah" : "hapus"; usil = t + 60; diusik = { apa, b };
    terima({ jenis: "usil", id: b.id, apa, dekat: ["kolam", "ayunan", "tenda", "meja", "gramofon"][Math.floor(Math.random() * 5)] });
  }
  function usaiUsil(x) {
    const u = diusik, b = benda.find((q) => q.id === x.id); if (!u || !b) return; diusik = null; usil = t + 35 + Math.random() * 25;
    if (x.hasil === "batal") usil = t + 6;
    else if (x.hasil === "kepergok") ucap("kepergok", true);
    else { mintaBalik = { apa: u.apa, b: { ...b } }; if (u.apa === "hapus") benda = benda.filter((q) => q !== b); else Object.assign(b, { x: x.x, z: x.z, arah: x.arah, versi: b.versi + 1 }); kabari(); ucap(u.apa === "hapus" ? "menghapus" : "memindah", true); if (!milikmu().length) usil = null; }
  }
  let mintaBalik = null;
  function balikkan() { const { b } = mintaBalik, ada = benda.find((q) => q.id === b.id); mintaBalik = null; if (ada) Object.assign(ada, { x: b.x, z: b.z, arah: b.arah, versi: ada.versi + 1 }); else benda.push({ ...b, maju: 1, versi: b.versi + 1 }); kabari(); tampilkan(kata.mintaBalik); ucap("dibalikin", true); usil = t + 40 + Math.random() * 20; }

  // --- barangnya, yang bisa kamu sembunyikan ---
  function menyembunyikan(x, z) {
    const apa = dipilih.umpet, h = d.sembunyikan(apa, x, z);
    if (h.gagal) { beri(kata[h.gagal]); if (h.gagal !== "dekat") { tubuh.muncul("!"); raut("sinis", 3, false); ucap("ketangkap", true); } return; }
    hilang = { id: ++nomor, apa, x: h.x, z: h.z, tahu: false, curiga: "" }; ganti(null); dituduh = false; terima({ jenis: "barang", hilang, hafal }); d.hilang.sadar = d.t + 5 + Math.random() * 5; ide = Math.max(ide, t + 60);
  }
  function soalBarang(aksi) {
    if (!hilang) return;
    if (aksi === "hilang") { hilang.tahu = true; ucap("hilang", true); } else if (aksi === "curiga") { hilang.curiga = "ya"; dituduh = true; ucap("curiga", true); }
    else if (aksi === "ketemu") { hafal = [[hilang.x, hilang.z], ...hafal].slice(0, 2); hilang = null; dituduh = false; terima({ jenis: "barang", hilang, hafal }); ucap("ketemu", true); if (milikmu().length) usil = t + 12 + Math.random() * 8; }
  }
  function mengembalikan() { const tahu = hilang.tahu; hilang = null; dituduh = false; terima({ jenis: "barang", hilang, hafal, kembali: true }); if (tahu) { tampilkan(kata.kukembalikan); ucap("dikembalikan", true); } }

  // --- tombol: isinya mengikuti keadaan, dan hanya disusun ulang kalau memang berubah ---
  document.documentElement.lang = bahasa; document.title = kata.judul; document.getElementById("kanvas").setAttribute("aria-label", kata.kanvas); document.getElementById("kirim").remove();
  const baris = document.createElement("div"), petunjuk = document.createElement("p"), tulisan = document.createElement("span"), tombolnya = new Map(); baris.id = "tombol"; petunjuk.setAttribute("role", "status"); petunjuk.append(tulisan); document.body.append(baris); let tersusun = "";
  function membangun() {
    if (garapan() || permintaan) return;
    if (buatannya().length >= contoh.length) { benda = milikmu(); kabari(); tampilkan(kata.hapus); ucap("hapus", true); ide = t + 30; return; }
    if (d.lelap) terima({ jenis: "lakukan", apa: "bangun" });
    tampilkan(kata.minta); permintaan = t + 1.6; belum = true;
  }
  function daftar() {
    const kerja = !!garapan() || !!permintaan, bunyi = ["bunyi", nyala ? kata.bisu : kata.bunyi, () => { nyala = !nyala; if (nyala) { konteks.resume(); ucap("sapa_dunia", true); } else terima({ jenis: "diam" }); }], selesai = ["selesai", kata.selesai, () => ganti(null)];
    if (hilang) return [...(dituduh ? [["aku", kata.aku, () => { dituduh = false; tampilkan(kata.aku); ucap("mengaku", true); }], ["bukan", kata.bukan, () => { dituduh = false; tampilkan(kata.bukan); ucap("mengelak", true); }]] : []), ["kembali", `${kata.kembali} ${kata.barang[hilang.apa].toLowerCase()}`, mengembalikan], bunyi];
    if (mode === "taruh") return [...katalog.map((k) => [k.apa, k.nama[bahasa], () => { dipilih.taruh = k.apa; }, { pilih: dipilih.taruh === k.apa }]), selesai];
    if (mode === "umpet") return [...Object.entries(kata.barang).map(([k, n]) => [k, n, () => { dipilih.umpet = k; }, { pilih: dipilih.umpet === k }]), selesai];
    return [["bangun", kerja ? belum ? kata.bersiap : terbengkalai > 2 ? kata.jeda : kata.menggambar : buatannya().length >= contoh.length ? kata.ulang : kata.bangun, membangun, { mati: kerja }],
      ["taruh", kata.taruh, () => ganti("taruh")], ...(d.kantong ? [] : [["umpet", kata.umpet, () => ganti("umpet")]]), ...(mintaBalik && !diusik ? [["balik", `${kata.balik} ${mintaBalik.b.nama.toLowerCase()}`, balikkan]] : []),
      ["hujan", tempat.tujuHujan > .5 ? kata.terang : kata.hujan, () => cuaca(tempat.tujuHujan < .5)], ["malam", d.malam ? kata.siang : kata.malam, () => { const jadi = !d.malam; langit(jadi ? 21 : 11); d.malam = jadi; if (jadi) ucap("malam"); }], bunyi];
  }
  function segarkan() {
    const teks = mengusik() ? kata.ulah : t < pesanSampai ? pesan : hilang ? dituduh ? kata.menuduh : hilang.tahu ? kata.mencari : kata.belum : mode === "taruh" ? kata.taruhDi : mode === "umpet" ? kata.umpetDi : "", isian = daftar(), kini = JSON.stringify([teks, isian]);
    if (kini === tersusun) return; tersusun = kini; if (tulisan.textContent !== teks) tulisan.textContent = teks; petunjuk.hidden = !teks; baris.classList.toggle("rapat", mode === "taruh");
    const fokus = document.activeElement?.dataset?.n; baris.replaceChildren(petunjuk, ...isian.map(([n, nama, klik, o = {}]) => {
      const b = tombolnya.get(n) ?? document.createElement("button"); tombolnya.set(n, b); b.type = "button"; b.dataset.n = n; if (b.textContent !== nama) b.textContent = nama; b.onclick = () => { klik(); segarkan(); };
      b.toggleAttribute("aria-disabled", false); if (o.mati) b.setAttribute("aria-disabled", true); if (o.pilih === undefined) b.removeAttribute("aria-pressed"); else b.setAttribute("aria-pressed", o.pilih); return b;
    })); if (fokus) (baris.querySelector(`[data-n="${fokus}"]`) ?? baris.querySelector("button"))?.focus({ preventScroll: true });
  }
  segarkan();

  return {
    readyState: 1,
    // Tanah atau benda diketuk selagi memilih tempat. true: sudah ditangani di sini.
    ketuk(x, z) { if (!mode || Math.hypot(x, z) > 13.1) return false; tempat.cipratan(x, z); (mode === "taruh" ? menaruh : menyembunyikan)(x, z); segarkan(); return true; },
    send(s) {
      const x = JSON.parse(s), b = benda.find((q) => q.id === x.id);
      if (x.jenis === "tempatkan") Object.assign(b, { x: x.x, z: x.z, arah: x.arah });
      else if (x.jenis === "penuh") { benda = benda.filter((q) => q !== b); ide = t + 60; }
      else if (x.jenis === "maju" && b) { const jadi = x.maju >= 1 && b.maju < 1; b.maju = x.maju; if (jadi) { ide = t + 40 + Math.random() * 25; setTimeout(() => ucap("jadi", true), 900); } }
      else if (x.jenis === "usil") usaiUsil(x);
      else if (x.jenis === "barang") soalBarang(x.aksi);
      else if (x.jenis === "sentuh") ucap(x.apa);
      else if (x.jenis === "alami" && kalimat.has(x.apa)) ucap(x.apa);
    },
    // Mengikuti waktu dunianya, jadi ikut berhenti saat halamannya digulir pergi.
    langkah(dt) {
      t += dt; if (t > segar) { segar = t + .3; segarkan(); }
      if (!disapa && t > 1) { disapa = true; ucap("sapa_dunia"); }
      const g = garapan();
      if (permintaan) { if (t > permintaan) { permintaan = 0; rancang(); } }
      else if (g) { if (d.kegiatan === "gambar") { terbengkalai = 0; belum = false; } else terbengkalai += dt; if (terbengkalai > (belum ? 1.5 : 7) && t > coba) { coba = t + 2.5; terima({ jenis: "lakukan", apa: d.lelap ? "bangun" : "gambar" }); } }       // teralihkan: nanti dilanjutkan
      else if (usil && t > usil && !diusik && milikmu().length && !hilang && !d.kantong && !sibuk()) { if (d.lelap) { usil = t + 3; terima({ jenis: "lakukan", apa: "bangun" }); } else mulaiUsil(); }
      else if (t > ide && !mode && !hilang && !usil && buatannya().length < contoh.length && !d.lelap && !sibuk()) rancang();
    },
  };
}
