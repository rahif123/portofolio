// Semua hitungan aplikasi ada di sini dan tidak menyentuh disk atau jaringan,
// supaya bisa diuji tersendiri.
import { POLA, VARIASI, SESI, pilih } from './gerakan.js';

export const DASAR = Object.keys(POLA);

const jepit = (x, a, b) => Math.min(b, Math.max(a, x));
const bulat1 = (x) => Math.round(x * 10) / 10;

// ---------- tanggal (selalu 'YYYY-MM-DD' menurut jam laptop) ----------

export function hariIni(d = new Date()) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}
export function geser(tanggal, n) {
  const d = new Date(tanggal + 'T12:00:00');
  d.setDate(d.getDate() + n);
  return hariIni(d);
}
export function selisihHari(dari, sampai) {
  return Math.round((new Date(sampai + 'T12:00:00') - new Date(dari + 'T12:00:00')) / 864e5);
}
export const namaHari = (tanggal) => new Date(tanggal + 'T12:00:00').getDay(); // 0 = Minggu

// ---------- tubuh dan kalori ----------

export const bmi = (kg, cm) => kg / (cm / 100) ** 2;

export function periksaProfil(p) {
  const salah = {};
  const angka = (k, a, b, pesan) => {
    if (typeof p[k] !== 'number' || !Number.isFinite(p[k]) || p[k] < a || p[k] > b) salah[k] = pesan;
  };
  if (typeof p.nama !== 'string' || !p.nama.trim() || p.nama.length > 30) salah.nama = 'Isi nama, paling panjang 30 huruf.';
  if (!['pria', 'wanita'].includes(p.kelamin)) salah.kelamin = 'Pilih salah satu, rumus kalorinya berbeda.';
  angka('umur', 13, 90, 'Umur antara 13 dan 90 tahun.');
  angka('tinggi', 120, 230, 'Tinggi antara 120 dan 230 cm.');
  angka('berat', 30, 300, 'Berat antara 30 dan 300 kg.');
  if (!['turun', 'jaga', 'naik'].includes(p.tujuan)) salah.tujuan = 'Pilih tujuanmu.';
  if (!Array.isArray(p.hari) || p.hari.length < 2 || p.hari.length > 6 || new Set(p.hari).size !== p.hari.length
    || p.hari.some((h) => !Number.isInteger(h) || h < 0 || h > 6)) {
    salah.hari = 'Pilih 2 sampai 6 hari. Tubuh perlu setidaknya satu hari pulih.';
  }
  if (Object.keys(salah).length) return salah;

  if (p.tujuan !== 'jaga') {
    angka('target', 30, 300, 'Isi berat yang ingin dicapai.');
    if (!salah.target) {
      if (p.tujuan === 'turun' && p.target >= p.berat) salah.target = 'Untuk turun, target harus di bawah beratmu sekarang.';
      if (p.tujuan === 'naik' && p.target <= p.berat) salah.target = 'Untuk naik, target harus di atas beratmu sekarang.';
    }
  }
  if (p.tujuan === 'turun') {
    const batas = Math.ceil(18.5 * (p.tinggi / 100) ** 2 * 10) / 10;
    if (p.umur < 18) salah.tujuan = 'Di bawah 18 tahun tubuh masih tumbuh, jadi pilih menjaga atau menaikkan berat.';
    else if (p.berat <= batas) salah.tujuan = 'Beratmu sudah di batas bawah sehat untuk tinggimu. Pilih menjaga atau menaikkan.';
    else if (!salah.target && p.target < batas) salah.target = `Batas bawah sehat untuk tinggimu ${batas.toLocaleString('id-ID')} kg.`;
  }
  return salah;
}

/** Kebutuhan harian. Mifflin-St Jeor dikali faktor aktivitas; latihan sudah termasuk, jadi tidak ditambahkan lagi. */
export function targetGizi(p, kg, koreksi = 0) {
  const bmr = 10 * kg + 6.25 * p.tinggi - 5 * p.umur + (p.kelamin === 'pria' ? 5 : -161);
  const faktor = p.hari.length <= 3 ? 1.375 : p.hari.length === 4 ? 1.45 : 1.55;
  const habis = bmr * faktor;
  const lantai = Math.max(bmr, p.kelamin === 'pria' ? 1500 : 1200);
  const arah = arahTujuan(p, kg);
  let kkal = habis;
  if (arah === 'turun') kkal -= Math.min(500, habis * 0.2);
  if (arah === 'naik') kkal += Math.min(350, habis * 0.12);
  return {
    kkal: Math.round(Math.max(lantai, kkal + koreksi) / 10) * 10,
    protein: Math.round(1.6 * Math.min(kg, 25 * (p.tinggi / 100) ** 2)),
    habis: Math.round(habis),
  };
}

/** Begitu berat target tercapai, otomatis berpindah ke menjaga. */
export function arahTujuan(p, kg) {
  if (p.tujuan === 'turun' && kg > p.target) return 'turun';
  if (p.tujuan === 'naik' && kg < p.target) return 'naik';
  return 'jaga';
}

/** Koreksi kalori mingguan dari laju berat nyata (kg per minggu). Mengembalikan perubahan dalam kkal. */
export function koreksiMingguan(arah, kg, laju, patuh) {
  const persen = (laju / kg) * 100;
  if (arah === 'turun') {
    if (persen < -1) return 150;                    // turun terlalu cepat
    if (persen > -0.15 && patuh) return -100;       // macet padahal makannya sesuai
  } else if (arah === 'naik') {
    if (persen > 0.6) return -100;
    if (persen < 0.1 && patuh) return 150;
  } else {
    if (persen > 0.5) return -100;
    if (persen < -0.5) return 100;
  }
  return 0;
}

/** Laju berat (kg/minggu) dari garis lurus terbaik pada 28 hari terakhir; null kalau rentangnya belum 10 hari. */
export function lajuBerat(berat, sampai) {
  const b = berat.filter((x) => selisihHari(x.tanggal, sampai) <= 28);
  if (b.length < 2 || selisihHari(b[0].tanggal, b.at(-1).tanggal) < 10) return null;
  const x = b.map((v) => selisihHari(b[0].tanggal, v.tanggal));
  const rx = x.reduce((a, v) => a + v, 0) / x.length;
  const ry = b.reduce((a, v) => a + v.kg, 0) / b.length;
  const atas = x.reduce((a, v, i) => a + (v - rx) * (b[i].kg - ry), 0);
  const bawah = x.reduce((a, v) => a + (v - rx) ** 2, 0);
  return (atas / bawah) * 7;
}

// ---------- porsi latihan ----------

// Lari harian dimulai dari 60% jarak terjauh: jarak terjauh itu kemampuan maksimal, bukan porsi latihan.
const lariAwal = (km) => jepit(bulat1(km * 0.6), 1, 10);
// Punggung tidak dites, jadi dimulai sedikit di bawah perut.
const tarikAwal = (situp) => jepit(Math.round(situp * 0.6), 8, 100);

/** Porsi dari versi awal aplikasi belum punya punggung, dan larinya masih memakai jarak terjauh. */
export function perbaruiPorsi(porsi) {
  if (porsi.versi === 2) return porsi;
  const lari = { ...porsi.lari, gagal: 0 };
  if (lari.cara === 'lari' && !lari.naikPada) lari.total = lariAwal(lari.total);
  return { ...porsi, lari, tarik: { cara: 'penuh', total: tarikAwal(porsi.situp.total) }, ragam: {}, versi: 2 };
}

/** Porsi awal dari hasil tes: jumlah terbanyak sekali jalan, dan lari terjauh tanpa berhenti. */
export function porsiAwal(tes, kg, cm) {
  const kuat = (n) => jepit(Math.round(n * 2), 6, 100);
  const berat = bmi(kg, cm) >= 30;
  return {
    push: tes.push < 3 ? { cara: 'lutut', total: 15 } : { cara: 'penuh', total: kuat(tes.push) },
    situp: { cara: 'penuh', total: kuat(tes.situp) },
    tarik: { cara: 'penuh', total: tarikAwal(kuat(tes.situp)) },
    squat: { cara: 'penuh', total: kuat(tes.squat) },
    lari: tes.lari < 1 || berat
      ? { cara: 'jalan', total: 1.5 }
      : { cara: 'lari', total: lariAwal(tes.lari) },
    ragam: {}, versi: 2,
  };
}

export function bagiSet(satuan, total) {
  if (satuan === 'km') return [total];
  if (satuan === 'menit') return Array.from({ length: Math.ceil(total / 2) }, () => 2);
  if (satuan === 'detik') {                       // plank: 3 sampai 5 kali, kelipatan 5 detik
    const n = total <= 90 ? 3 : total <= 160 ? 4 : 5;
    return Array.from({ length: n }, () => Math.max(10, Math.round(total / n / 5) * 5));
  }
  const n = total <= 20 ? 3 : total <= 50 ? 4 : 5;
  return Array.from({ length: n }, (_, i) => Math.floor(total / n) + (i < total % n ? 1 : 0));
}

function buatGerak(id, porsi, kali = 1) {
  const v = VARIASI[id], p = porsi[v.pola], satuan = v.satuan ?? 'kali';
  const suai = porsi.ragam[id]?.suai ?? 1;        // variasi yang terasa terlalu berat punya pengurang sendiri
  let total = p.total * v.faktor * suai * kali;
  total = satuan === 'km' ? bulat1(total) : Math.max(v.min ?? 5, Math.round(total));
  if (satuan === 'menit') total = jepit(Math.round(total / 2) * 2, 4, 20);
  const set = bagiSet(satuan, total).map((target) => ({ target, hasil: null }));
  return {
    id, pola: v.pola, cara: p.cara, nama: v.nama, satuan, set,
    total: bulat1(set.reduce((a, s) => a + s.target, 0)),
    setara: bulat1(p.total * suai * kali),               // nilainya dalam gerakan dasar kalau diselesaikan penuh
  };
}

// ---------- tidur ----------

/** Lama tidur dalam menit dari jam 'HH:MM', melewati tengah malam. */
export function lamaTidur(tidur, bangun) {
  const m = (j) => Number(j.slice(0, 2)) * 60 + Number(j.slice(3));
  return (m(bangun) - m(tidur) + 1440) % 1440;
}
/** Pengali porsi hari itu. Di bawah 5 jam 70%, di bawah 6 jam 85%. */
export const keringanan = (menit) => (menit === null ? 1 : menit < 300 ? 0.7 : menit < 360 ? 0.85 : 1);

// ---------- ujian rank ----------

export const UJIAN = { jarak: 28, sesi: 8, menit: 4, menang: 150 };

/** Ujian terbuka 28 hari sesudah mulai atau sesudah ujian terakhir, dan minimal 8 sesi latihan di antaranya. */
export function syaratUjian({ quest, mulai, tanggal }) {
  const lalu = quest.filter((q) => q.ujian && q.selesai && q.tanggal < tanggal).at(-1)?.tanggal ?? mulai;
  const sesi = quest.filter((q) => q.tanggal > lalu && q.tanggal < tanggal && q.jenis === 'latihan' && adaHasil(q)).length;
  const sisaHari = Math.max(0, UJIAN.jarak - selisihHari(lalu, tanggal)), sisaSesi = Math.max(0, UJIAN.sesi - sesi);
  return { siap: !sisaHari && !sisaSesi, sisaHari, sisaSesi };
}

/** Lawannya sedikit lebih kuat dari porsi latihanmu sekarang, jadi menang berarti memang berkembang. */
export function buatUjian({ quest, porsi, rank }) {
  const isi = SESI[0].isi.map((id) => {
    const g = buatGerak(pilih(id, porsi), porsi);
    const total = g.satuan === 'km' ? bulat1(Math.min(10, g.total * 1.2)) : Math.min(100, Math.round(porsi[g.pola].total * 1.1));
    return { ...g, ujian: true, total, setara: total, set: [{ target: total, hasil: null }] };
  });
  return { ...quest, sesi: 'Ujian rank', gerak: [...isi, ...quest.gerak.filter((g) => g.id === 'penalti')], ringan: undefined, ujian: { lawan: rank } };
}

/** Kerusakan pada lawan, 0 sampai 1. Satu gerakan paling banyak menyumbang 25%, jadi tidak bisa menang dari satu gerakan saja. */
export function serangan(q) {
  const g = q.gerak.filter((x) => x.ujian);
  return Math.min(1, g.reduce((a, x) => a + Math.min(1.25, hasilGerak(x) / x.total), 0) / g.length);
}
export const menangUjian = (q) => !!q.ujian && q.selesai && serangan(q) >= 0.999;

/** Porsi sesudah ujian: 85% hasil nyata (lari 60%), bergeser paling jauh 30% dari porsi sebelumnya. */
export function kalibrasi(porsi, q) {
  const baru = structuredClone(porsi), catatan = [];
  for (const g of q.gerak) {
    const p = baru[g.pola];
    if (!g.ujian || !p || !gerakBeres(g) || p.cara !== g.cara) continue;
    const lama = p.total, lari = g.pola === 'lari';
    // yang mengalahkan lawannya tidak pernah dihukum dengan porsi yang turun
    const tuju = jepit(hasilGerak(g) * (lari ? 0.6 : 0.85), hasilGerak(g) >= g.total ? lama : lama * 0.7, lama * 1.3);
    p.total = lari ? jepit(bulat1(tuju), 1, 10) : jepit(Math.round(tuju), 6, 100);
    p.gagal = 0;
    delete p.pekan;
    const f = (n) => n.toLocaleString('id-ID');
    if (p.total !== lama) catatan.push(`${POLA[g.pola].bagian} ${p.total > lama ? 'naik' : 'turun'} dari ${f(lama)} ke ${f(p.total)}${lari ? ' km' : ''}.`);
  }
  baru.ragam = {};
  if (!catatan.length) catatan.push('Hasil ujian cocok dengan porsimu sekarang, jadi tidak ada yang berubah.');
  return { porsi: baru, catatan };
}

// ---------- hukuman ----------

export const HUKUMAN = { dasar: 20, maks: 60, segel: 3 };

/** Latihan yang sama sekali tidak dikerjakan tanpa izin. Sesi yang diakhiri di tengah jalan tidak dihukum. */
export const bolos = (q) => q.jenis === 'latihan' && !q.izin && !adaHasil(q);
const penaltiLunas = (q) => !!q?.gerak.some((g) => g.id === 'penalti' && gerakBeres(g));

/**
 * Menelusuri semua hari dan mengumpulkan hukumannya.
 * Bolos ke-1, 2, 3 berturut-turut memotong 20, 40, 60 EXP; tiga kali berturut-turut menyegel aura.
 * Jalan penalti keesokan harinya menghapus potongannya. Kemarin baru dipotong sesudah hari ini lewat.
 */
export function hukuman({ quest, mulai, tanggal }) {
  const peta = new Map(quest.map((q) => [q.tanggal, q]));
  const potong = new Map();
  let beruntun = 0, ancaman = null;
  for (const q of quest) {
    if (q.jenis === 'latihan' && adaHasil(q)) beruntun = 0;
    if (q.tanggal <= mulai || q.tanggal >= tanggal || !bolos(q)) continue;
    const besok = geser(q.tanggal, 1);
    if (penaltiLunas(peta.get(besok))) continue;
    beruntun++;
    const exp = Math.min(HUKUMAN.maks, HUKUMAN.dasar * beruntun);
    if (besok === tanggal && peta.get(tanggal)?.gerak.some((g) => g.id === 'penalti')) ancaman = { exp, beruntun };
    else potong.set(q.tanggal, exp);
  }
  return { potong, ancaman, beruntun, segel: beruntun >= HUKUMAN.segel };
}

/** Lama jalan penalti: 10 menit, lalu 15, paling lama 20. Sengaja ringan, supaya tidak menambah risiko cedera. */
export const lamaPenalti = (beruntun) => Math.min(20, 5 + 5 * Math.max(1, beruntun));

/** giliran: sudah berapa sesi latihan yang dikerjakan, menentukan sesi mana yang muncul. penalti dalam menit. */
export function buatQuest({ tanggal, profil, porsi, gizi, penalti = 0, giliran = 0, tidur = null }) {
  const latihan = profil.hari.includes(namaHari(tanggal));
  const q = { tanggal, jenis: latihan ? 'latihan' : 'pulih', gizi, selesai: false, rasa: null };
  const sesi = SESI[giliran % SESI.length];
  const kali = latihan ? keringanan(tidur) : 1;
  if (latihan) q.sesi = sesi.nama;
  if (kali < 1) q.ringan = kali;
  q.gerak = latihan
    ? sesi.isi.map((id) => buatGerak(pilih(id, porsi, profil.alat), porsi, kali))
    : [
      { id: 'santai', nama: 'Jalan santai', satuan: 'menit', total: 20, set: [{ target: 20, hasil: null }] },
      { id: 'regang', nama: 'Peregangan', satuan: 'menit', total: 8, set: [{ target: 8, hasil: null }] },
    ];
  if (penalti) {
    q.gerak.push({ id: 'penalti', nama: 'Jalan penalti', satuan: 'menit', total: penalti, set: [{ target: penalti, hasil: null }] });
  }
  return q;
}

export const hasilGerak = (g) => bulat1(g.set.reduce((a, s) => a + (s.hasil ?? 0), 0));
/** Pola tubuh dari satu gerakan. Catatan lama tidak menyimpannya karena id-nya masih sama dengan polanya. */
export const polaDari = (g) => g.pola ?? (g.id in POLA ? g.id : null);
const gerakDasar = (g) => g.id === polaDari(g) || ['superman', 'lutut', 'jalan'].includes(g.id);
/** Hasil dalam hitungan gerakan dasar, misalnya 10 pike push-up = 20 push-up. */
export const setaraDari = (g) => {
  const bagian = g.total ? hasilGerak(g) / g.total : 0;
  // main basket dua jam tetap senilai lari yang digantikannya, tidak lebih
  return (g.id === 'basket' ? Math.min(1, bagian) : bagian) * (g.setara ?? g.total) * bobot(g);
};
const bobot = (g) => (g.cara === 'lutut' ? 0.25 : g.cara === 'jalan' ? 0.4 : 1);
/** Waktu shadow boxing tidak disamakan dengan jarak lari; basket membawa nilai lari yang digantikannya. */
const ikutDihitung = (g) => g.satuan !== 'menit' || g.id === 'basket';
/** Saat ujian tidak ada target yang harus dikejar: gerakannya beres begitu hasilnya dicatat. */
export const gerakBeres = (g) => (g.ujian ? hasilGerak(g) > 0 : hasilGerak(g) >= g.total);
/** Penalti sengaja tidak ikut dihitung: ia hanya menyelamatkan rentetan. */
export const questBeres = (q) => q.gerak.filter((g) => g.id !== 'penalti').every(gerakBeres);
export const adaHasil = (q) => q.gerak.some((g) => hasilGerak(g) > 0);

// ---------- basket ----------

/** Kardio yang belum dikerjakan, atau jalan santai di hari pemulihan. Gerakan ujian tidak bisa diganti. */
export const digantiBasket = (q) => q.gerak.find((g) => g.id !== 'basket' && !g.ujian && (polaDari(g) === 'lari' || g.id === 'santai') && !hasilGerak(g)) ?? null;
/** Hari yang isinya hanya basket: latihan kekuatannya belum tersentuh sama sekali. */
export const hanyaBasket = (q) => q.gerak.some((g) => g.id === 'basket') && q.gerak.every((g) => g.id === 'basket' || g.id === 'penalti' || !hasilGerak(g));
/** Perkiraan kalori di atas kebutuhan istirahat: basket sekitar 6,5 MET. */
export const kkalBasket = (kg) => (5.5 * kg) / 60;

/**
 * Mencatat main basket, mengubah lamanya, atau membatalkannya (menit = null).
 * Kalau kardio hari itu belum dikerjakan, basket menggantikannya: 10 menit main kira-kira seberat lari 1 km.
 * Kalau sudah, basket menjadi tambahan dan tidak mengubah tuntas tidaknya quest.
 */
export function pasangBasket(q, menit) {
  const lama = q.gerak.find((g) => g.id === 'basket');
  const gerak = q.gerak.flatMap((g) => (g !== lama ? [g] : g.ganti ? [g.ganti] : []));
  if (menit === null) return { ...q, gerak };
  const ganti = digantiBasket({ gerak });
  const km = ganti?.pola || ganti?.id === 'lari' ? ganti.setara ?? ganti.total : 0;
  const total = ganti ? jepit(Math.round(km * 2) * 5, 20, 60) : menit;
  const basket = { id: 'basket', pola: 'lari', cara: km ? ganti.cara : undefined, nama: VARIASI.basket.nama, satuan: 'menit', total, setara: km, ganti, set: [{ target: total, hasil: menit }] };
  return { ...q, gerak: ganti ? gerak.map((g) => (g === ganti ? basket : g)) : [...gerak, basket] };
}

/**
 * Porsi berikutnya sesudah satu sesi latihan.
 * rasa: 'ringan' | 'pas' | 'berat' | 'nyeri'. kurangMakan menahan semua kenaikan.
 */
export function sesuaikan(porsi, quest, { rasa, kurangMakan = false }) {
  const baru = structuredClone(porsi);
  if (hanyaBasket(quest) && rasa !== 'nyeri') return { porsi: baru, catatan: ['Porsi tetap. Latihan kekuatan hari ini menunggu di hari latihan berikutnya.'] };
  const catatan = [];
  let ditahan = false, mentok = false;
  const ringan = !!quest.ringan;                  // porsi yang sudah dikurangi tidak bisa dijadikan ukuran
  const naikkan = (p, lama, lari) => {
    if (rasa === 'berat' || ringan) return;
    if (kurangMakan) { ditahan = true; return; }
    if (lari) {
      // jarak hanya naik sekali seminggu, sekitar 10%, supaya sendi sempat menyesuaikan
      if (!p.naikPada || selisihHari(p.naikPada, quest.tanggal) >= 7) {
        p.total = bulat1(Math.min(10, lama + Math.max(0.2, lama * 0.1)));
        p.naikPada = quest.tanggal;
      }
      return;
    }
    const tambah = rasa === 'ringan' ? Math.max(2, Math.round(lama * 0.1)) : Math.max(1, Math.round(lama * 0.05));
    // sebanyak apa pun sesinya, seminggu naik paling banyak 12% (20% kalau terasa ringan)
    if (!p.pekan || selisihHari(p.pekan.dari, quest.tanggal) >= 7) p.pekan = { dari: quest.tanggal, total: lama };
    const batas = Math.max(p.pekan.total + 3, Math.round(p.pekan.total * (rasa === 'ringan' ? 1.2 : 1.12)));
    p.total = Math.max(lama, Math.min(100, lama + tambah, batas));
    if (p.total === lama && lama < 100) mentok = true;
  };
  for (const g of quest.gerak) {
    const pola = polaDari(g), p = baru[pola];
    if (!p || p.cara !== g.cara) continue;
    if (g.id === 'basket' && rasa !== 'nyeri') continue;      // main basket bukan ukuran jarak lari
    const lama = p.total;
    const beres = gerakBeres(g);
    const lari = pola === 'lari';
    const min = lari ? 1 : 6;

    if (rasa === 'nyeri') {
      p.total = lari ? bulat1(Math.max(min, lama * 0.8)) : Math.max(min, Math.round(lama * 0.8));
      p.gagal = 0;
    } else if (ringan && !beres) {
      continue;
    } else if (!gerakDasar(g)) {
      // Variasi yang tidak selesai belum tentu berarti seluruh bagian tubuhnya lemah, jadi yang turun variasinya saja.
      const v = (baru.ragam[g.id] ??= { suai: 1, gagal: 0 });
      if (!beres) {
        if (++v.gagal >= 2) { v.suai = Math.max(0.4, bulat1(v.suai - 0.2)); v.gagal = 0; catatan.push(`${g.nama} dikurangi supaya lebih terjangkau.`); }
        continue;
      }
      v.gagal = 0;
      if (rasa === 'ringan' && v.suai < 1) v.suai = Math.min(1, bulat1(v.suai + 0.1));
      if (g.satuan === 'menit') continue;         // shadow boxing tidak menambah jarak lari
      naikkan(p, lama, false);
    } else if (!beres) {
      p.gagal = (p.gagal ?? 0) + 1;
      if (p.gagal >= 2) {               // dua kali berturut-turut tidak selesai: porsinya memang kebesaran
        p.total = lari ? bulat1(Math.max(min, lama * 0.9)) : Math.max(min, Math.round(lama * 0.9));
        p.gagal = 0;
      }
    } else {
      p.gagal = 0;
      naikkan(p, lama, lari);
    }
    // naik kelas ke bentuk gerakan yang sebenarnya
    if (p.cara === 'lutut' && p.total >= 45) {
      Object.assign(p, { cara: 'penuh', total: 12 });
      catatan.push('Push-up lututmu sudah kuat. Berikutnya push-up penuh, mulai dari 12.');
    } else if (p.cara === 'jalan' && p.total >= 3) {
      Object.assign(p, { cara: 'lari', total: 1.5 });
      catatan.push('Jalan cepatmu sudah jauh. Berikutnya lari 1,5 km, boleh diselingi jalan.');
    } else if (p.total !== lama) {
      const f = (n) => n.toLocaleString('id-ID');
      catatan.push(`${POLA[pola].bagian} ${p.total > lama ? 'naik' : 'turun'} dari ${f(lama)} ke ${f(p.total)}${lari ? ' km' : ''}.`);
    }
  }
  if (rasa === 'nyeri') catatan.push('Porsi diturunkan karena ada nyeri. Kalau nyerinya tajam, di dada, atau tidak hilang, berhenti dulu dan periksakan.');
  if (ditahan) catatan.push('Kenaikan ditahan: asupanmu beberapa hari ini jauh di bawah kebutuhan. Makan cukup dulu, baru porsinya naik.');
  if (mentok && !catatan.length) catatan.push('Porsi tetap dulu. Kenaikan minggu ini sudah cukup, otot dan sendi perlu waktu mengejar.');
  if (ringan && !catatan.length) catatan.push('Porsi tetap. Sesi ini diringankan karena kurang tidur, jadi tidak dipakai untuk menaikkan porsi.');
  if (!catatan.length) catatan.push('Porsi tetap sama untuk sesi berikutnya.');
  return { porsi: baru, catatan };
}

/** Lama tidak latihan: mulai lagi dengan porsi lebih kecil. */
export function sesudahJeda(porsi, hari) {
  if (hari <= 10) return null;
  const kali = hari > 21 ? 0.7 : 0.85;
  const baru = structuredClone(porsi);
  for (const id of DASAR) {
    const p = baru[id];
    p.total = id === 'lari' ? bulat1(Math.max(1, p.total * kali)) : Math.max(6, Math.round(p.total * kali));
    p.gagal = 0;
  }
  return baru;
}

// ---------- makan ----------

/** Jumlah per hari: { 'YYYY-MM-DD': {kkal, protein, karbo, lemak, n} } */
export function rekapMakan(makan) {
  const hari = {};
  for (const m of makan) {
    if (m.status !== 'jadi') continue;
    const h = (hari[m.tanggal] ??= { kkal: 0, protein: 0, karbo: 0, lemak: 0, n: 0 });
    const j = jumlahItem(m.item);
    for (const k of ['kkal', 'protein', 'karbo', 'lemak']) h[k] += j[k];
    h.n++;
  }
  return hari;
}

export function jumlahItem(item) {
  const j = { kkal: 0, protein: 0, karbo: 0, lemak: 0 };
  for (const i of item) for (const k in j) j[k] += (i[k] ?? 0) * (i.kali ?? 1);
  for (const k in j) j[k] = Math.round(j[k]);
  return j;
}

// Tebakan kalori dari foto sendiri bisa meleset belasan persen, jadi batas "pas" tidak boleh lebih sempit dari itu.
export const LONGGAR = 0.15;

/** Hari dianggap tercatat lengkap kalau ada minimal dua kali makan. */
export const sesuaiKalori = (rekap, gizi) => !!rekap && rekap.n >= 2 && rekap.kkal >= gizi.kkal * (1 - LONGGAR) && rekap.kkal <= gizi.kkal * (1 + LONGGAR);

/** Nilai gizi sehari, 0 sampai 1: kalori pas 70%, protein cukup 30%. */
export const nilaiGizi = (rekap, gizi) => (!rekap || rekap.n < 2 ? 0
  : (sesuaiKalori(rekap, gizi) ? 0.7 : 0) + (rekap.protein >= (gizi.protein ?? 0) * 0.8 ? 0.3 : 0));

/** Rata-rata 3 hari tercatat terakhir sebelum hari ini di bawah 75% kebutuhan. */
export function kurangMakan(rekap, gizi, tanggal) {
  const h = [];
  for (let i = 1; i <= 5 && h.length < 3; i++) {
    const r = rekap[geser(tanggal, -i)];
    if (r && r.n >= 2) h.push(r.kkal);
  }
  return h.length >= 2 && h.reduce((a, b) => a + b, 0) / h.length < gizi.kkal * 0.75;
}

// ---------- quest tambahan: hari yang kelihatannya bakal kelebihan makan ----------

const BATAS_JAM = { sarapan: 10.5, siang: 15, malam: 22 };
/** Kalori di atas kebutuhan istirahat, per kg berat per jam: jalan cepat 4,3 MET, shadow boxing 5,8 MET. */
export const TAMBAHAN = { jalan: { nama: 'Jalan cepat', met: 3.3, min: 15, maks: 45 }, tinju: { nama: 'Shadow boxing', met: 4.8, min: 10, maks: 30 } };

/**
 * Perkiraan kalori sampai malam: yang sudah dicatat ditambah waktu makan yang belum, menurut kebiasaan dua minggu terakhir.
 * Waktu makan yang jamnya sudah lewat atau sudah didahului makan berikutnya dianggap tidak jadi.
 */
export function ramalKalori({ makan, tanggal, gizi, jam }) {
  const utama = Object.keys(BATAS_JAM), hari = {};
  for (const m of makan) {
    const s = selisihHari(m.tanggal, tanggal);
    if (m.status !== 'jadi' || s < 0 || s > 14) continue;
    const h = (hari[m.tanggal] ??= { n: 0, kkal: 0 }), kkal = jumlahItem(m.item).kkal;
    h.n++; h.kkal += kkal; h[m.jenis] = (h[m.jenis] ?? 0) + kkal;
  }
  const kini = hari[tanggal] ?? { n: 0, kkal: 0 }, lalu = Object.entries(hari).filter(([t, h]) => t !== tanggal && h.n >= 2).map(([, h]) => h);
  const rata = (x) => x.reduce((a, b) => a + b, 0) / x.length;
  const biasa = (j) => { const x = lalu.filter((h) => h[j]).map((h) => h[j]); return x.length >= 3 ? rata(x) : gizi.kkal * 0.3; };
  const nanti = {};
  utama.forEach((j, i) => { if (!utama.slice(i).some((k) => kini[k]) && jam < BATAS_JAM[j]) nanti[j] = Math.round(biasa(j)); });
  // camilan tidak tiap hari, jadi dirata-rata termasuk hari tanpa camilan
  if (!kini.camilan && jam < 17.5 && lalu.length >= 3) { const c = Math.round(rata(lalu.map((h) => h.camilan ?? 0))); if (c) nanti.camilan = c; }
  const total = kini.kkal + Object.values(nanti).reduce((a, b) => a + b, 0);
  return { n: kini.n, kkal: kini.kkal, nanti, total, lebih: total - gizi.kkal };
}

/**
 * Olahraga ringan yang ditawarkan mulai makan kedua, kalau setengah kebutuhan sudah lewat dan hari itu bakal kelebihan.
 * Sengaja hanya membakar sekitar setengah kelebihannya dan dibatasi waktunya: olahraga bukan hukuman karena makan.
 */
export function tawaranTambahan({ ramal, gizi, kg, pulih = false, terbakar = 0 }) {
  const lebih = Math.round((ramal.lebih - terbakar) / 10) * 10;
  if (ramal.n < 2 || ramal.kkal <= gizi.kkal / 2 || lebih < Math.max(100, gizi.kkal * 0.05)) return null;
  const pilihan = Object.entries(TAMBAHAN).filter(([id]) => !pulih || id === 'jalan').map(([jenis, t]) => {
    const per = (t.met * kg) / 60, menit = jepit(Math.round(lebih / 2 / per / 5) * 5, t.min, pulih ? Math.min(30, t.maks) : t.maks);
    return { jenis, nama: t.nama, menit, kkal: Math.round((menit * per) / 10) * 10 };
  });
  return { lebih, pilihan };
}

// ---------- EXP, level, rank ----------
// EXP dihitung ulang dari catatan, tidak disimpan. Menghapus catatan otomatis menghapus EXP-nya.

export const EXP = { gerak: 20, quest: 40, pulih: 30, makan: 5, kalori: 25, cek: 60 };

/** EXP dari satu quest saja, tanpa makan dan hukuman. Basket bernilai satu gerakan, juga di hari pemulihan. */
export const expQuest = (q) => q.gerak.filter((g) => g.id !== 'penalti' && (q.jenis === 'latihan' || g.id === 'basket') && gerakBeres(g)).length * EXP.gerak
  + (questBeres(q) ? (q.jenis === 'latihan' ? EXP.quest : EXP.pulih) : 0) + (menangUjian(q) ? UJIAN.menang : 0) + (q.tambahan?.selesai ? EXP.gerak : 0);

export function hitungExp({ quest, rekap, cek, tanggal, potong = new Map() }) {
  const hariCek = new Set(cek.map((c) => c.tanggal));
  let total = 0;
  for (const q of quest) {
    total += expQuest(q);
    const r = rekap[q.tanggal];
    if (r) total += Math.min(4, r.n) * EXP.makan;
    if (q.tanggal < tanggal && sesuaiKalori(r, q.gizi)) total += EXP.kalori;   // baru dinilai sesudah harinya lewat
    if (hariCek.has(q.tanggal)) total += EXP.cek;
    total = Math.max(0, total - (potong.get(q.tanggal) ?? 0));
  }
  return total;
}

export const butuhExp = (level) => 100 + 20 * (level - 1);
export function levelDari(exp) {
  let level = 1;
  while (exp >= butuhExp(level)) exp -= butuhExp(level++);
  return { level, exp, butuh: butuhExp(level) };
}

export const RANK = [
  { huruf: 'E', dari: 0 }, { huruf: 'D', dari: 0.3 }, { huruf: 'C', dari: 0.45 },
  { huruf: 'B', dari: 0.6 }, { huruf: 'A', dari: 0.8 }, { huruf: 'S', dari: 1 },
];

/** Rekor sehari untuk tiap gerakan dasar. Variasi tidak dihitung, karena kesetaraannya hanya perkiraan. */
export function terbaik(quest) {
  const t = Object.fromEntries(DASAR.map((k) => [k, 0]));
  for (const q of quest) for (const g of q.gerak) {
    const pola = polaDari(g);
    if (!pola || !gerakDasar(g)) continue;
    t[pola] = Math.max(t[pola], bulat1(hasilGerak(g) * bobot(g)));
  }
  return t;
}

export function rankDari(t) {
  const bagian = DASAR.map((k) => Math.min(1, t[k] / POLA[k].puncak));
  const kuasa = bagian.reduce((a, b) => a + b, 0) / bagian.length;
  const i = RANK.findLastIndex((r) => kuasa >= r.dari - 1e-9);
  return { huruf: RANK[i].huruf, kuasa, berikut: RANK[i + 1] ?? null };
}

/**
 * Wujud kedua (ungu) terbuka lewat salah satu jalan: kemampuan rank B, atau berat target tercapai.
 * Mengembalikan kemajuan 0-1 untuk tiap jalan yang berlaku.
 */
export function jalanWujud({ kuasa, tujuan, target, awal, kg }) {
  const jalan = [{ id: 'rank', maju: Math.min(1, kuasa / RANK.find((r) => r.huruf === 'B').dari) }];
  if (tujuan !== 'jaga' && awal !== target) {
    const tiba = tujuan === 'turun' ? kg <= target : kg >= target;
    jalan.push({ id: 'berat', maju: tiba ? 1 : Math.min(0.99, Math.max(0, (awal - kg) / (awal - target))) });
  }
  return jalan;
}

/** Rentetan hari beres. Hari pulih yang terlewat tidak memutus; latihan yang bolos memutus kecuali penaltinya dibayar besoknya. */
export function rentetan({ quest, hari, mulai, tanggal }) {
  const peta = new Map(quest.map((q) => [q.tanggal, q]));
  const dibayar = (t) => peta.get(geser(t, 1))?.gerak.some((g) => g.id === 'penalti' && gerakBeres(g));
  let n = 0;
  for (let t = mulai; t <= tanggal; t = geser(t, 1)) {
    const q = peta.get(t);
    if (q && questBeres(q)) n++;
    else if (t === tanggal) break;
    // sesi yang tidak tuntas atau izin tidak menambah, tetapi juga tidak memutus
    else if ((q ? bolos(q) : hari.includes(namaHari(t))) && !dibayar(t)) {
      // kemarin masih bisa diselamatkan hari ini, jadi belum dianggap putus
      if (t === geser(tanggal, -1) && peta.get(tanggal)?.gerak.some((g) => g.id === 'penalti')) continue;
      n = 0;
    }
  }
  return n;
}

/**
 * Lima atribut 0-100 yang menggambarkan keadaan sekarang, bukan rekor sepanjang masa:
 * kemampuan diambil dari 6 minggu terakhir, kebiasaan dari 30 hari terakhir.
 */
export function atribut({ quest, rekap, tanggal }) {
  const t = Object.fromEntries(DASAR.map((k) => [k, 0]));
  for (const q of quest) {
    if (selisihHari(q.tanggal, tanggal) > 42) continue;
    for (const g of q.gerak) {
      const pola = polaDari(g);
      if (pola && ikutDihitung(g)) t[pola] = Math.max(t[pola], setaraDari(g));
    }
  }
  const bagian = (k) => Math.min(1, t[k] / POLA[k].puncak);
  // hari ini baru dinilai sesudah latihannya diakhiri
  const bulan = quest.filter((q) => selisihHari(q.tanggal, tanggal) <= 30);
  const latihan = bulan.filter((q) => q.jenis === 'latihan' && !q.izin && (q.tanggal < tanggal || q.selesai));
  const lewat = bulan.filter((q) => q.tanggal < tanggal);
  const tuntas = (q) => { const g = q.gerak.filter((x) => x.id !== 'penalti'); return g.filter(gerakBeres).length / g.length; };
  const rata = (nilai, minimal) => Math.round((nilai.reduce((a, b) => a + b, 0) / Math.max(minimal, nilai.length)) * 100);
  return {
    kekuatan: Math.round(((bagian('push') + bagian('squat') + bagian('tarik')) / 3) * 100),
    inti: Math.round(bagian('situp') * 100),
    stamina: Math.round(bagian('lari') * 100),
    // pembagi minimal 8 latihan dan 14 hari, supaya satu hari bagus tidak langsung bernilai 100
    disiplin: rata(latihan.map(tuntas), 8),
    gizi: rata(lewat.map((q) => nilaiGizi(rekap[q.tanggal], q.gizi)), 14),
  };
}

/** Jumlah per bagian tubuh dalam hitungan gerakan dasar. Shadow boxing hanya ikut kalau tinju = true. */
const volume = (quest, tinju) => {
  const v = Object.fromEntries(DASAR.map((k) => [k, 0]));
  for (const q of quest) for (const g of q.gerak) {
    const pola = polaDari(g);
    if (pola && (tinju || ikutDihitung(g))) v[pola] += setaraDari(g);
  }
  for (const k of DASAR) v[k] = k === 'lari' ? bulat1(v[k]) : Math.round(v[k]);
  return v;
};

/** Perbandingan latihan dan makan 7 hari terakhir dengan 7 hari sebelumnya. */
export function rekapMinggu({ quest, rekap, tanggal }) {
  // hari ini baru ikut dihitung sesudah latihannya beres, supaya pagi hari tidak terlihat seperti kemunduran
  const kini = quest.find((q) => q.tanggal === tanggal);
  const mulai = kini && questBeres(kini) ? 0 : 1;
  const ambil = (a, b) => quest.filter((q) => { const s = selisihHari(q.tanggal, tanggal) - mulai; return s >= a && s < b; });
  const ini = ambil(0, 7), lalu = ambil(7, 14);
  const v1 = volume(ini, true), v0 = volume(lalu, true);
  const latihan = ini.filter((q) => q.jenis === 'latihan');
  const naik = DASAR.filter((g) => v0[g] > 0).map((g) => v1[g] / v0[g]);
  const rasio = naik.length ? naik.reduce((a, b) => a + b, 0) / naik.length : null;
  const tercatat = ini.filter((q) => (rekap[q.tanggal]?.n ?? 0) >= 2);
  return {
    ini: volume(ini), lalu: volume(lalu),
    arah: rasio === null ? 'baru' : rasio >= 1.03 ? 'naik' : rasio <= 0.9 ? 'turun' : 'tetap',
    beres: latihan.filter(questBeres).length, jadwal: latihan.length,
    hariTercatat: tercatat.length,
    hariSesuai: tercatat.filter((q) => sesuaiKalori(rekap[q.tanggal], q.gizi)).length,
    rataKkal: tercatat.length ? Math.round(tercatat.reduce((a, q) => a + rekap[q.tanggal].kkal, 0) / tercatat.length) : null,
  };
}

// ---------- riwayat ----------

/** Catatan versi awal menyimpan push-up lutut dan jalan cepat dengan id gerakan dasarnya. */
export const idGerak = (g) => (g.cara === 'lutut' && g.id === 'push' ? 'lutut' : g.cara === 'jalan' && g.id === 'lari' ? 'jalan' : g.id);

/**
 * Hasil tiap gerakan dari hari ke hari beserta rekornya.
 * baru: hari ini melewati rekor lama. Kali pertama belum disebut rekor, karena belum ada yang dikalahkan.
 */
export function perkembangan(quest, tanggal) {
  const m = new Map();
  for (const q of quest) for (const g of q.gerak) {
    const pola = polaDari(g), hasil = hasilGerak(g), id = idGerak(g);
    if (!pola || !hasil) continue;
    if (!m.has(id)) m.set(id, { id, pola, nama: VARIASI[id]?.nama ?? g.nama, satuan: g.satuan, titik: [] });
    m.get(id).titik.push({ tanggal: q.tanggal, hasil });
  }
  return [...m.values()].map((x) => {
    const maks = (t) => t.reduce((a, b) => Math.max(a, b.hasil), 0);
    const rekor = maks(x.titik), lama = maks(x.titik.filter((t) => t.tanggal < tanggal));
    return { ...x, rekor, lama, pada: x.titik.find((t) => t.hasil === rekor).tanggal, baru: lama > 0 && rekor > lama };
  }).sort((a, b) => DASAR.indexOf(a.pola) - DASAR.indexOf(b.pola) || b.titik.length - a.titik.length);
}

/** Isi kalender: apa yang terjadi di tiap hari. */
export function riwayatHari({ quest, mulai, tanggal, potong = new Map() }) {
  return quest.map((q) => ({
    tanggal: q.tanggal, jenis: q.jenis, sesi: q.sesi ?? null, rasa: q.rasa ?? null, exp: expQuest(q), potong: potong.get(q.tanggal) ?? 0,
    keadaan: questBeres(q) ? 'beres' : q.izin ? 'izin' : adaHasil(q) ? 'sebagian'
      : q.jenis === 'latihan' && q.tanggal < tanggal && q.tanggal > mulai ? 'bolos' : 'kosong',
    gerak: q.gerak.map((g) => ({ nama: g.nama, satuan: g.satuan, hasil: hasilGerak(g), total: g.total })),
  }));
}
