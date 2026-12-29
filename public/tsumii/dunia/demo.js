// Dunia Tsumii tanpa aplikasinya, untuk halaman web: dunia.html?demo&lang=en
// Badan, dunia, dan caranya menggambar tetap kode yang sama. Yang diganti hanya server: di sini tidak ada Claude,
// jadi rancangannya diambil dari contoh.json (dikarang Claude sebelumnya) dan ucapannya dari rekaman di web/suara.
const TEKS = {
  id: { judul: "Dunia Tsumii", kanvas: "Dunia Tsumii. Seret untuk memutar pandangan, klik Tsumii untuk mencoleknya, tahan untuk mengelus, klik tanah untuk menunjukkan sesuatu.", bangun: "Minta bangun sesuatu", menggambar: "Dia sedang menggambar", jeda: "Dia istirahat dulu", bersiap: "Sebentar lagi mulai", ulang: "Hapus semua buatannya", hujan: "Turunkan hujan", terang: "Hentikan hujan", malam: "Jadikan malam", siang: "Jadikan siang", bunyi: "Nyalakan suara", bisu: "Matikan suara", minta: "Bangun sesuatu, dong.", hapus: "Buatanmu kuhapus, ya." },
  en: { judul: "Tsumii’s world", kanvas: "Tsumii’s world. Drag to look around, click Tsumii to poke her, hold to pet her, click the ground to point at something.", bangun: "Ask her to build", menggambar: "She is drawing", jeda: "She’s taking a break", bersiap: "She’ll start soon", ulang: "Clear her buildings", hujan: "Make it rain", terang: "Stop the rain", malam: "Make it night", siang: "Make it day", bunyi: "Turn sound on", bisu: "Turn sound off", minta: "Build something, please.", hapus: "I’m clearing your buildings." },
};
const JEDA = { ditunjuk: 14, buatan: 9, elus: 5, goda: 4 };       // detik; selebihnya sekali tiap menit

export async function bukaDemo({ d, tempat, terima, tampilkan, cuaca, langit, konteks, sibuk, bahasa }) {
  const kata = TEKS[bahasa], suara = new URL("../suara/", import.meta.url), ambil = (u) => fetch(u).then((r) => { if (!r.ok) throw new Error(`${r.status} ${u}`); return r; });
  const [contoh, chibi, dunia] = await Promise.all([new URL("contoh.json", import.meta.url), new URL("suara.json", suara), new URL("dunia.json", suara)].map((u) => ambil(u).then((r) => r.json())));
  const kalimat = Map.groupBy ? Map.groupBy([...chibi.kalimat, ...dunia.kalimat], (k) => k.apa) : [...chibi.kalimat, ...dunia.kalimat].reduce((m, k) => m.set(k.apa, [...m.get(k.apa) ?? [], k]), new Map());
  const terakhir = {}, isi = new Map(); let t = 0, benda = [], nomor = 0, giliran = 0, ide = 7, disapa = false, terbengkalai = 0, belum = false, nyala = false, permintaan = 0, segar = 0, coba = 0;

  async function ucap(apa, penting = false) {
    if (!penting && (sibuk() || t - (terakhir[apa]?.t ?? -999) < (JEDA[apa] ?? 60))) return;
    const semua = kalimat.get(apa), pilihan = semua.filter((k) => k !== terakhir[apa]?.k || semua.length === 1), k = pilihan[Math.floor(Math.random() * pilihan.length)], urut = ++giliran; terakhir[apa] = { t, k }; let audio = null;
    if (nyala) try { if (!isi.has(k.berkas)) isi.set(k.berkas, await (await ambil(new URL(k.berkas, suara))).arrayBuffer()); audio = isi.get(k.berkas).slice(0); } catch (e) { console.warn("Rekaman dilewati", e); }
    if (urut !== giliran) return;
    if (penting) terima({ jenis: "diam" });
    terima({ jenis: "ucap", kalimat: k[bahasa], asli: k.ja, ekspresi: k.raut, audio }); terima({ jenis: "selesai" });
  }
  const garapan = () => benda.find((b) => b.maju < 1), kabari = () => terima({ jenis: "bangunan", benda: benda.map((b) => ({ ...b })) });
  function rancang() {
    const c = contoh[nomor++ % contoh.length];
    benda.push({ id: nomor, versi: 1, nama: c.nama[bahasa], dekat: c.dekat, x: null, z: null, arah: 0, maju: 0, rancangan: c.rancangan }); belum = true; terbengkalai = 0; ucap(c.kata, true); kabari();
  }

  // --- tombol ---
  document.documentElement.lang = bahasa; document.title = kata.judul; document.getElementById("kanvas").setAttribute("aria-label", kata.kanvas); document.getElementById("kirim").remove();
  const baris = document.createElement("div"); baris.id = "tombol";
  const tombol = (klik) => { const b = document.createElement("button"); b.type = "button"; b.addEventListener("click", () => { klik(); segarkan(); }); baris.append(b); return b; };
  const T = {
    bangun: tombol(() => {
      if (garapan() || permintaan) return;
      if (benda.length >= contoh.length) { benda = []; kabari(); tampilkan(kata.hapus); ucap("hapus", true); ide = t + 30; return; }
      if (d.lelap) terima({ jenis: "lakukan", apa: "bangun" });
      tampilkan(kata.minta); permintaan = t + 1.6; belum = true;
    }),
    hujan: tombol(() => cuaca(tempat.tujuHujan < .5)), malam: tombol(() => { const jadi = !d.malam; langit(jadi ? 21 : 11); d.malam = jadi; if (jadi) ucap("malam"); }),
    bunyi: tombol(() => { nyala = !nyala; if (nyala) { konteks.resume(); ucap("sapa_dunia", true); } else terima({ jenis: "diam" }); }),
  };
  document.body.append(baris);
  const tulis = (b, teks) => { if (b.textContent !== teks) b.textContent = teks; };
  function segarkan() {
    const kerja = !!garapan() || !!permintaan; T.bangun.setAttribute("aria-disabled", kerja); tulis(T.bangun, kerja ? belum ? kata.bersiap : terbengkalai > 2 ? kata.jeda : kata.menggambar : benda.length >= contoh.length ? kata.ulang : kata.bangun);
    tulis(T.hujan, tempat.tujuHujan > .5 ? kata.terang : kata.hujan); tulis(T.malam, d.malam ? kata.siang : kata.malam); tulis(T.bunyi, nyala ? kata.bisu : kata.bunyi);
  }
  segarkan();

  return {
    readyState: 1,
    send(s) {
      const x = JSON.parse(s), b = benda.find((q) => q.id === x.id);
      if (x.jenis === "tempatkan") Object.assign(b, { x: x.x, z: x.z, arah: x.arah });
      else if (x.jenis === "penuh") { benda = benda.filter((q) => q !== b); ide = t + 60; }
      else if (x.jenis === "maju" && b) { const jadi = x.maju >= 1 && b.maju < 1; b.maju = x.maju; if (jadi) { ide = t + 40 + Math.random() * 25; setTimeout(() => ucap("jadi", true), 900); } }
      else if (x.jenis === "sentuh") ucap(x.apa);
      else if (x.jenis === "alami" && kalimat.has(x.apa)) ucap(x.apa);
    },
    // Mengikuti waktu dunianya, jadi ikut berhenti saat halamannya digulir pergi.
    langkah(dt) {
      t += dt; if (t > segar) { segar = t + .4; segarkan(); }
      if (!disapa && t > 1) { disapa = true; ucap("sapa_dunia"); }
      const g = garapan();
      if (permintaan) { if (t > permintaan) { permintaan = 0; rancang(); } }
      else if (g) { if (d.kegiatan === "gambar") { terbengkalai = 0; belum = false; } else terbengkalai += dt; if (terbengkalai > (belum ? 1.5 : 7) && t > coba) { coba = t + 2.5; terima({ jenis: "lakukan", apa: d.lelap ? "bangun" : "gambar" }); } }       // teralihkan: nanti dilanjutkan
      else if (t > ide && benda.length < contoh.length && !d.lelap && !sibuk()) rancang();
    },
  };
}
