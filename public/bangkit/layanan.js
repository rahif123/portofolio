// Menghubungkan aturan, penyimpanan, dan pembaca foto. Jam dan pembaca foto bisa diganti saat diuji.
const join = (...a) => a.join('/');
import { SKEMA_MAKAN, SKEMA_TUBUH, bacaJawaban } from './tanya.js';
import * as A from './aturan.js';
import { POLA, VARIASI, ALAT } from './gerakan.js';

export class Salah extends Error {
  constructor(pesan, rincian) { super(pesan); this.rincian = rincian; }
}
const angka = (x, a, b) => typeof x === 'number' && Number.isFinite(x) && x >= a && x <= b;
const id2 = (n, d = 1) => n.toLocaleString('id-ID', { maximumFractionDigits: d });
const JENIS = ['sarapan', 'siang', 'malam', 'camilan'];
const IZIN = ['sakit', 'halangan'];
const RASA = ['ringan', 'pas', 'berat', 'nyeri'];

const BUKAN_JAWABAN = 'Itu belum jawaban yang lengkap. Salin seluruh kotak jawaban Claude, lalu tempel lagi.';

export class Layanan {
  constructor({ gudang, mata, jam = () => new Date() }) {
    Object.assign(this, { g: gudang, mata, jam });
    this.latar = new Set();
    const porsi = gudang.ambil('porsi');
    if (porsi && porsi.versi !== 2) gudang.simpan('porsi', A.perbaruiPorsi(porsi));
    // Pembacaan yang terputus karena laptop dimatikan bisa diulang dari layar.
    // Di HP jawabannya ditempel sendiri, jadi menunggu itu wajar dan tidak pernah terputus.
    if (!mata.manual) for (const m of gudang.semuaMakan()) if (m.status === 'membaca') gudang.ubahMakan(m.id, { status: 'gagal', galat: 'Pembacaan terputus karena server dimatikan.' });
    if (!mata.manual) for (const c of gudang.semuaCek()) if (c.status === 'membaca') gudang.ubahCek(c.id, { status: 'gagal', galat: 'Pembacaan terputus karena server dimatikan.' });
  }

  get hari() { return A.hariIni(this.jam()); }
  kg() { return this.g.berat().at(-1)?.kg; }
  profil() {
    const p = this.g.ambil('profil');
    if (!p) throw new Salah('Isi profil dulu.');
    return p;
  }
  gizi() { return A.targetGizi(this.profil(), this.kg(), this.g.ambil('koreksi')?.jumlah ?? 0); }

  // ---------- profil ----------

  simpanProfil(isi) {
    const p = {};
    for (const k of ['nama', 'kelamin', 'umur', 'tinggi', 'berat', 'tujuan', 'target', 'hari']) p[k] = isi[k];
    if (p.tujuan === 'jaga') p.target = null;
    p.alat = Array.isArray(isi.alat) ? Object.keys(ALAT).filter((a) => isi.alat.includes(a)) : [];
    const salah = A.periksaProfil(p);
    const lama = this.g.ambil('profil');
    const tes = isi.tes;
    if (!lama) {
      for (const [k, maks] of [['push', 200], ['situp', 200], ['squat', 300], ['lari', 42]]) {
        if (!angka(tes?.[k], 0, maks)) salah[k] = `Isi angka 0 sampai ${maks}.`;
      }
    }
    if (Object.keys(salah).length) throw new Salah('Ada isian yang perlu dibetulkan.', salah);

    const { berat, ...sisa } = p;
    sisa.nama = p.nama.trim();
    sisa.mulai = lama?.mulai ?? this.hari;
    this.g.simpan('profil', sisa);
    if (berat !== this.kg()) this.g.timbang(this.hari, berat);
    if (!lama) this.g.simpan('porsi', A.porsiAwal(tes, berat, p.tinggi));
    // koreksi mingguan dihitung untuk tujuan lama, jadi tidak berlaku lagi
    if (lama && (lama.tujuan !== sisa.tujuan || lama.target !== sisa.target)) this.g.simpan('koreksi', null);
    this.#segarkanHari();
  }

  /** Sesudah profil atau berat berubah: target makan ikut berubah; quest hanya kalau belum disentuh. */
  #segarkanHari() {
    const q = this.g.quest(this.hari);
    if (!q) return this.siapkanHari();
    if (!q.selesai && !q.ujian && !A.adaHasil(q)) {
      this.g.simpanQuest({ ...this.#questBaru(q.gerak.find((g) => g.id === 'penalti')?.total ?? 0), izin: q.izin, tambahan: q.tambahan });
    } else this.g.simpanQuest({ ...q, gizi: this.gizi() });
  }

  #questBaru(penalti) {
    return A.buatQuest({
      tanggal: this.hari, profil: this.profil(), porsi: this.g.ambil('porsi'), gizi: this.gizi(), penalti,
      giliran: this.#giliran(), tidur: this.#menitTidur(),
    });
  }

  // ---------- quest ----------

  /** Sesi berikutnya baru muncul sesudah sesi yang ini dikerjakan, jadi hari yang terlewat tidak melompati gerakan. */
  #giliran() { return this.g.semuaQuest().filter((q) => q.tanggal < this.hari && q.jenis === 'latihan' && A.adaHasil(q) && !A.hanyaBasket(q)).length; }

  siapkanHari() {
    const tanggal = this.hari;
    const ada = this.g.quest(tanggal);
    if (ada) return ada;
    const profil = this.profil();
    const semua = this.g.semuaQuest();
    for (const q of semua) {
      if (q.jenis === 'latihan' && !q.selesai && A.adaHasil(q)) this.#tutupQuest(q, 'pas');
    }
    let porsi = this.g.ambil('porsi');
    const terakhir = semua.filter((q) => q.jenis === 'latihan' && A.adaHasil(q)).at(-1)?.tanggal ?? profil.mulai;
    const acuan = porsi.jedaPada > terakhir ? porsi.jedaPada : terakhir;
    const kecil = A.sesudahJeda(porsi, A.selisihHari(acuan, tanggal));
    if (kecil) {
      porsi = { ...kecil, jedaPada: tanggal };
      this.g.simpan('porsi', porsi);
      this.g.simpan('kabar', { tanggal, isi: ['Sudah lama sejak latihan terakhirmu, jadi porsinya diturunkan dulu supaya aman memulai lagi.'] });
    }
    // Hari yang aplikasinya tidak dibuka tetap dicatat, menurut jadwal yang berlaku saat itu.
    const isi = { profil, porsi, gizi: this.gizi() };
    for (let t = A.geser(semua.at(-1)?.tanggal ?? A.geser(tanggal, -1), 1); t < tanggal; t = A.geser(t, 1)) {
      this.g.simpanQuest(A.buatQuest({ ...isi, tanggal: t }));
    }
    const kemarin = A.geser(tanggal, -1);
    const qk = this.g.quest(kemarin);
    const terlewat = kemarin > profil.mulai && qk && A.bolos(qk);
    const { beruntun } = A.hukuman({ quest: this.g.semuaQuest(), mulai: profil.mulai, tanggal });
    const q = this.#questBaru(terlewat ? A.lamaPenalti(beruntun) : 0);
    this.g.simpanQuest(q);
    return q;
  }

  tandai({ gerak, ke, hasil }) {
    const q = this.siapkanHari();
    if (q.selesai) throw new Salah('Quest hari ini sudah diakhiri.');
    const s = gerak !== 'basket' && q.gerak.find((g) => g.id === gerak)?.set[ke];
    if (!s) throw new Salah('Set itu tidak ada di quest hari ini.');
    if (hasil !== null && !angka(hasil, 0, 500)) throw new Salah('Jumlahnya tidak masuk akal.');
    s.hasil = hasil === null ? null : Math.round(hasil * 10) / 10;
    if (gerak !== 'penalti') delete q.izin;
    this.g.simpanQuest(q);
  }

  akhiri({ rasa }) {
    const q = this.siapkanHari();
    if (q.jenis !== 'latihan') throw new Salah('Hari pulih tidak perlu diakhiri.');
    if (q.selesai) throw new Salah('Quest hari ini sudah diakhiri.');
    if (!RASA.includes(rasa)) throw new Salah('Pilih bagaimana rasanya.');
    if (!A.adaHasil(q)) {
      if (rasa !== 'nyeri') throw new Salah('Tandai dulu set yang sudah kamu kerjakan.');
      q.izin = 'sakit';
    }
    this.#tutupQuest(q, rasa);
  }

  /** Lama main basket hari ini. Boleh dicatat, diubah, atau dibatalkan (menit = null) walaupun latihannya sudah diakhiri. */
  basket({ menit }) {
    const q = this.siapkanHari();
    if (q.ujian && !q.selesai) throw new Salah('Akhiri ujiannya dulu, baru catat basketmu.');
    if (menit !== null && !angka(menit, 5, 300)) throw new Salah('Lama mainnya antara 5 dan 300 menit.');
    const { izin: _, ...baru } = A.pasangBasket(q, menit === null ? null : Math.round(menit));
    this.g.simpanQuest(baru);
    // porsi sudah dihitung saat latihan diakhiri, jadi dihitung ulang seolah basketnya dicatat sebelum itu
    const t = this.g.ambil('sebelumTutup');
    if (q.selesai && !q.ujian && t?.tanggal === q.tanggal) this.#tutupQuest(baru, q.rasa, t);
  }

  // ---------- quest tambahan ----------

  #tawaran(q) {
    const profil = this.profil(), makan = this.g.semuaMakan(), gizi = this.gizi(), kg = this.kg(), d = this.jam();
    const ramal = A.ramalKalori({ makan, tanggal: this.hari, gizi, jam: d.getHours() + d.getMinutes() / 60 });
    // sedang menaikkan berat, kurang makan, sakit, atau sudah malam: jangan menyuruh membakar kalori
    const jangan = q.tambahan || (q.ujian && !q.selesai) || q.izin === 'sakit' || q.rasa === 'nyeri' || d.getHours() >= 21
      || A.arahTujuan(profil, kg) === 'naik' || A.bmi(kg, profil.tinggi) < 18.5 || A.kurangMakan(A.rekapMakan(makan), gizi, this.hari);
    const basket = q.gerak.find((g) => g.id === 'basket' && !g.ganti);
    return { ramal, tawaran: jangan ? null : A.tawaranTambahan({ ramal, gizi, kg, pulih: q.jenis !== 'latihan', terbakar: basket ? A.hasilGerak(basket) * A.kkalBasket(kg) : 0 }) };
  }
  /** aksi: 'ambil' (dengan jenis), 'selesai', 'batal', atau 'lewat'. Tidak menyentuh latihan hari itu, jadi melewatkannya tidak berakibat apa-apa. */
  tambahan({ aksi, jenis }) {
    const q = this.siapkanHari(), t = q.tambahan;
    if (aksi === 'ambil') {
      const pilih = this.#tawaran(q).tawaran?.pilihan.find((p) => p.jenis === jenis);
      if (!pilih) throw new Salah('Quest tambahan itu sudah tidak ditawarkan.');
      q.tambahan = { ...pilih, selesai: false };
    } else if (aksi === 'lewat') {
      if (!t) q.tambahan = { lewat: true };
    } else if (aksi === 'selesai' || aksi === 'batal') {
      if (!t?.menit) throw new Salah('Belum ada quest tambahan yang diambil.');
      if (aksi === 'selesai') t.selesai = true; else delete q.tambahan;
    } else throw new Salah('Pilihan itu tidak dikenal.');
    this.g.simpanQuest(q);
  }

  #tutupQuest(q, rasa, sebelum) {
    const { porsi: lama, kurangMakan } = sebelum ?? { porsi: this.g.ambil('porsi'), kurangMakan: A.kurangMakan(A.rekapMakan(this.g.semuaMakan()), q.gizi, q.tanggal) };
    this.g.simpan('sebelumTutup', { tanggal: q.tanggal, porsi: lama, kurangMakan });
    // kalau ada yang nyeri, hasil ujian bukan kemampuan sebenarnya
    const ujian = q.ujian && rasa !== 'nyeri';
    const { porsi, catatan } = ujian ? A.kalibrasi(lama, q) : A.sesuaikan(lama, q, { rasa, kurangMakan });
    this.g.simpan('porsi', porsi);
    this.g.simpan('kabar', { tanggal: q.tanggal, isi: catatan });
    this.g.simpanQuest({ ...q, selesai: true, rasa });
  }

  /** Izin menghapus hukuman. Sakit tidak dibatasi, halangan lain dua kali dalam 30 hari. */
  izin({ tanggal, alasan }) {
    this.siapkanHari();
    if (!IZIN.includes(alasan)) throw new Salah('Pilih alasannya.');
    const q = typeof tanggal === 'string' && this.g.quest(tanggal);
    if (!q || tanggal > this.hari || A.selisihHari(tanggal, this.hari) > 7) throw new Salah('Izin hanya bisa dicatat untuk seminggu terakhir.');
    if (q.jenis !== 'latihan' || A.adaHasil(q)) throw new Salah('Hari itu tidak perlu izin.');
    if (alasan === 'halangan' && this.#sisaHalangan() < 1) throw new Salah('Izin halangan sudah dipakai dua kali dalam 30 hari ini.');
    this.g.simpanQuest({ ...q, izin: alasan });
    const kini = this.g.quest(this.hari);
    if (tanggal === A.geser(this.hari, -1)) this.g.simpanQuest({ ...kini, gerak: kini.gerak.filter((g) => g.id !== 'penalti' || A.gerakBeres(g)) });
  }
  batalIzin() {
    const { izin: _, ...q } = this.siapkanHari();
    this.g.simpanQuest(q);
  }
  #sisaHalangan() {
    return 2 - this.g.semuaQuest().filter((q) => q.izin === 'halangan' && A.selisihHari(q.tanggal, this.hari) < 30).length;
  }

  // ---------- ujian rank ----------

  #halanganUjian(q, quest) {
    const s = A.syaratUjian({ quest, mulai: this.profil().mulai, tanggal: this.hari });
    if (!s.siap) return s.sisaHari ? `Terbuka ${s.sisaHari} hari lagi${s.sisaSesi ? `, sesudah ${s.sisaSesi} sesi latihan` : ''}.` : `Terbuka sesudah ${s.sisaSesi} sesi latihan lagi.`;
    if (q.jenis !== 'latihan') return 'Lawanmu menunggu di hari latihan berikutnya.';
    if (q.selesai || A.adaHasil(q)) return 'Latihan hari ini sudah dimulai. Hadapi lawanmu di hari latihan berikutnya.';
    if (A.keringanan(this.#menitTidur()) < 1) return 'Tidurmu kurang dari 6 jam. Hadapi lawanmu saat badanmu segar.';
    return null;
  }
  mulaiUjian() {
    const q = this.siapkanHari(), quest = this.g.semuaQuest();
    if (q.ujian) return;
    const halangan = this.#halanganUjian(q, quest);
    if (halangan) throw new Salah(halangan);
    const rank = A.rankDari(A.terbaik(quest));
    const { izin: _, ...isi } = A.buatUjian({ quest: q, porsi: this.g.ambil('porsi'), rank: rank.berikut?.huruf ?? 'S' });
    this.g.simpanQuest(isi);
  }
  batalUjian() {
    const q = this.siapkanHari();
    if (!q.ujian || q.selesai) return;
    if (A.adaHasil(q)) throw new Salah('Ujiannya sudah dimulai. Akhiri saja kalau tidak sanggup melanjutkan.');
    this.g.simpanQuest({ ...this.#questBaru(q.gerak.find((g) => g.id === 'penalti')?.total ?? 0), tambahan: q.tambahan });
  }

  // ---------- tidur ----------

  #menitTidur() {
    const t = this.g.semuaTidur().at(-1);
    return t?.tanggal === this.hari ? A.lamaTidur(t.tidur, t.bangun) : null;
  }
  catatTidur({ tidur, bangun }) {
    this.siapkanHari();
    const jam = /^([01]\d|2[0-3]):[0-5]\d$/;
    if (!jam.test(tidur) || !jam.test(bangun)) throw new Salah('Isi jam tidur dan jam bangun.');
    const m = A.lamaTidur(tidur, bangun);
    if (m < 30 || m > 960) throw new Salah('Lama tidurnya tidak masuk akal. Periksa lagi jamnya.');
    this.g.simpanTidur(this.hari, tidur, bangun);
    this.#segarkanHari();
  }
  #tidurSeminggu(sampai) {
    return this.g.semuaTidur().filter((t) => t.tanggal <= sampai && A.selisihHari(t.tanggal, sampai) < 7).map((t) => ({ ...t, menit: A.lamaTidur(t.tidur, t.bangun) }));
  }

  // ---------- makan ----------

  #jenisSekarang() {
    const j = this.jam().getHours() + this.jam().getMinutes() / 60;
    return j >= 4 && j < 10.5 ? 'sarapan' : j >= 11 && j < 15 ? 'siang' : j >= 17.5 && j < 22 ? 'malam' : 'camilan';
  }

  makanBaru({ foto, keterangan }) {
    keterangan = typeof keterangan === 'string' ? keterangan.trim().slice(0, 300) : '';
    if (!foto && !keterangan) throw new Salah('Ambil foto atau tulis makananmu.');
    this.siapkanHari();
    const id = this.g.tambahMakan({
      tanggal: this.hari, jam: this.jam().toTimeString().slice(0, 5), jenis: this.#jenisSekarang(),
      foto: foto ? this.g.simpanFoto(foto) : null, keterangan, judul: keterangan || 'Foto makanan', item: [], status: 'membaca',
    });
    this.#bacaMakan(id);
    return id;
  }

  #bacaMakan(id) {
    if (this.mata.manual) return this.g.ubahMakan(id, { status: 'menunggu' });
    const m = this.g.makan(id);
    this.#jalan(async () => {
      try {
        this.#terimaMakan(id, await this.mata.makanan({ foto: m.foto && join(this.g.foto, m.foto), keterangan: m.keterangan }));
      } catch (e) {
        this.g.ubahMakan(id, { status: 'gagal', galat: e.message });
      }
    });
  }

  #terimaMakan(id, h) {
    if (!h.ada_makanan || !h.item.length) {
      return this.g.ubahMakan(id, { status: 'gagal', galat: 'Tidak terlihat makanan di foto ini. Tulis nama makanannya, lalu baca ulang.' });
    }
    const bersih = h.item.map((i) => ({
      nama: String(i.nama).slice(0, 80), porsi: String(i.porsi).slice(0, 80), kali: 1,
      ...Object.fromEntries(['gram', 'kkal', 'kkal_min', 'kkal_max', 'protein', 'karbo', 'lemak'].map((k) => [k, Math.max(0, Number(i[k]) || 0)])),
    }));
    this.g.ubahMakan(id, { status: 'jadi', judul: h.judul.slice(0, 80), item: bersih, keyakinan: h.keyakinan, catatan: h.catatan, galat: null });
  }

  /** Jawaban yang ditempel dari aplikasi Claude di HP. */
  jawabMakan({ id, teks }) {
    if (this.g.makan(id)?.status !== 'menunggu') throw new Salah('Catatan makan itu tidak sedang menunggu jawaban.');
    const h = bacaJawaban(teks, SKEMA_MAKAN);
    if (!h) throw new Salah(BUKAN_JAWABAN);
    this.#terimaMakan(id, h);
  }
  isiSendiri({ id, nama, kkal, protein }) {
    if (this.g.makan(id)?.status !== 'menunggu') throw new Salah('Catatan makan itu tidak sedang menunggu jawaban.');
    if (typeof nama !== 'string' || !nama.trim()) throw new Salah('Tulis nama makanannya.');
    if (!angka(kkal, 1, 5000)) throw new Salah('Kalorinya antara 1 dan 5000 kkal.');
    if (protein !== null && !angka(protein, 0, 300)) throw new Salah('Proteinnya antara 0 dan 300 gram.');
    const i = { nama: nama.trim(), porsi: '1 porsi', gram: 0, kkal, kkal_min: kkal, kkal_max: kkal, protein: protein ?? 0, karbo: 0, lemak: 0 };
    this.#terimaMakan(id, { ada_makanan: true, judul: nama.trim(), item: [i], keyakinan: 'tinggi', catatan: '' });
  }

  bacaUlangMakan({ id, keterangan }) {
    const m = this.g.makan(id);
    if (!m) throw new Salah('Catatan makan itu sudah tidak ada.');
    if (m.status === 'membaca') return;
    const k = typeof keterangan === 'string' ? keterangan.trim().slice(0, 300) : m.keterangan;
    if (!m.foto && !k) throw new Salah('Tulis dulu nama makanannya.');
    this.g.ubahMakan(id, { status: 'membaca', keterangan: k, galat: null });
    this.#bacaMakan(id);
  }

  ubahMakan({ id, jenis, item }) {
    const m = this.g.makan(id);
    if (!m) throw new Salah('Catatan makan itu sudah tidak ada.');
    const ubah = {};
    if (jenis !== undefined) {
      if (!JENIS.includes(jenis)) throw new Salah('Waktu makan tidak dikenal.');
      ubah.jenis = jenis;
    }
    if (item !== undefined) {
      if (!Array.isArray(item) || !item.length || item.some((i) => !Number.isInteger(i.ke) || !m.item[i.ke] || !angka(i.kali, 0.25, 10))) {
        throw new Salah('Porsinya tidak masuk akal.');
      }
      ubah.item = item.map((i) => ({ ...m.item[i.ke], kali: i.kali }));
    }
    this.g.ubahMakan(id, ubah);
  }

  makanLagi({ id }) {
    const m = this.g.makan(id);
    if (!m || m.status !== 'jadi') throw new Salah('Catatan makan itu tidak bisa diulang.');
    this.siapkanHari();
    const { id: _, ...isi } = m;
    this.g.tambahMakan({ ...isi, tanggal: this.hari, jam: this.jam().toTimeString().slice(0, 5), jenis: this.#jenisSekarang() });
  }

  hapusMakan({ id }) { this.g.hapusMakan(id); }

  // ---------- tubuh ----------

  timbang({ kg }) {
    this.profil();
    if (!angka(kg, 30, 300)) throw new Salah('Berat antara 30 dan 300 kg.');
    this.g.timbang(this.hari, Math.round(kg * 10) / 10);
    this.#segarkanHari();
  }

  cekBerikut() {
    const c = this.g.semuaCek().at(-1);
    return c ? A.geser(c.tanggal, 7) : this.hari;
  }

  cekBaru({ kg, pinggang, depan, samping }) {
    if (this.hari < this.cekBerikut()) throw new Salah('Belum seminggu sejak pemeriksaan terakhir.');
    if (pinggang != null && !angka(pinggang, 40, 200)) throw new Salah('Lingkar pinggang antara 40 dan 200 cm.');
    this.timbang({ kg });
    const cek = this.g.semuaCek();
    const rekap = A.rekapMakan(this.g.semuaMakan());
    const minggu = A.rekapMinggu({ quest: this.g.semuaQuest(), rekap, tanggal: this.hari });
    const laju = A.lajuBerat(this.g.berat(), this.hari);
    const isi = {
      kg: this.kg(), pinggang: pinggang ?? null, minggu, laju,
      depan: depan ? this.g.simpanFoto(depan) : null,
      samping: samping ? this.g.simpanFoto(samping) : null,
      kalori: this.#koreksi(minggu, laju),
      status: depan || samping ? 'membaca' : 'tanpa_foto',
    };
    const baru = this.g.simpanCek(this.hari, isi);
    if (isi.status === 'membaca') this.#bacaTubuh(baru.id);
    return { pertama: cek.length === 0 };
  }

  #koreksi(minggu, laju) {
    const p = this.profil(), lama = this.g.ambil('koreksi');
    if (laju === null || (lama && A.selisihHari(lama.pada, this.hari) < 7)) return null;
    let ubah = A.koreksiMingguan(A.arahTujuan(p, this.kg()), this.kg(), laju, minggu.hariSesuai >= 4);
    if (p.umur < 18 && ubah < 0) ubah = 0;
    if (!ubah) return null;
    const sebelum = this.gizi().kkal;
    this.g.simpan('koreksi', { jumlah: Math.min(400, Math.max(-300, (lama?.jumlah ?? 0) + ubah)), pada: this.hari });
    this.#segarkanHari();
    const sesudah = this.gizi().kkal;
    return sebelum === sesudah ? null : { dari: sebelum, ke: sesudah };
  }

  #bacaTubuh(id) {
    if (this.mata.manual) return this.g.ubahCek(id, { status: 'menunggu' });
    const { foto, data } = this.bahanCek(id);
    this.#jalan(async () => {
      try {
        this.g.ubahCek(id, { status: 'jadi', hasil: await this.mata.tubuh({ foto, data }), galat: null });
      } catch (e) {
        this.g.ubahCek(id, { status: 'gagal', galat: e.message });
      }
    });
  }

  jawabCek({ id, teks }) {
    if (this.g.semuaCek().find((c) => c.id === id)?.status !== 'menunggu') throw new Salah('Pemeriksaan itu tidak sedang menunggu jawaban.');
    const hasil = bacaJawaban(teks, SKEMA_TUBUH);
    if (!hasil) throw new Salah(BUKAN_JAWABAN);
    this.g.ubahCek(id, { status: 'jadi', hasil, galat: null });
  }

  /** Foto yang dibandingkan dan ringkasan angkanya. */
  bahanCek(id) {
    const semua = this.g.semuaCek();
    const kini = semua.find((c) => c.id === id);
    const dulu = semua.filter((c) => c.tanggal < kini.tanggal);
    const foto = [];
    for (const [sisi, sebut] of [['depan', 'tampak depan'], ['samping', 'tampak samping']]) {
      if (!kini[sisi]) continue;
      const ada = dulu.filter((c) => c[sisi]);
      const pilih = ada.length > 1 ? [ada[0], ada.at(-1)] : ada;
      for (const c of pilih) foto.push({ label: `Foto ${sebut}, ${A.selisihHari(c.tanggal, kini.tanggal)} hari yang lalu:`, berkas: join(this.g.foto, c[sisi]) });
      foto.push({ label: `Foto ${sebut}, terbaru:`, berkas: join(this.g.foto, kini[sisi]) });
    }
    const p = this.profil(), m = kini.minggu, tidur = this.#tidurSeminggu(kini.tanggal);
    const v = (x) => (x ? `setara push-up ${x.push}, squat ${x.squat}, superman (punggung) ${x.tarik ?? 0}, sit-up ${x.situp}, lari/jalan ${id2(x.lari)} km` : '');
    const data = [
      `Tujuan: ${{ turun: 'menurunkan berat', naik: 'menaikkan berat', jaga: 'menjaga berat' }[p.tujuan]}${p.target ? ` ke ${id2(p.target)} kg` : ''}.`,
      `Berat: ${[...dulu.slice(-4), kini].map((c) => `${c.tanggal} ${id2(c.kg)} kg`).join('; ')}.`,
      kini.pinggang && `Lingkar pinggang: ${[...dulu.slice(-4), kini].filter((c) => c.pinggang).map((c) => `${c.tanggal} ${id2(c.pinggang)} cm`).join('; ')}.`,
      `Latihan 7 hari terakhir: ${v(m.ini)}; ${m.beres} dari ${m.jadwal} sesi selesai. Tujuh hari sebelumnya: ${v(m.lalu)}.`,
      tidur.length >= 3 && `Rata-rata tidur ${id2(tidur.reduce((a, t) => a + t.menit, 0) / tidur.length / 60)} jam semalam.`,
      m.rataKkal ? `Rata-rata asupan ${m.rataKkal} kkal dari kebutuhan ${this.gizi().kkal} kkal (${m.hariTercatat} hari tercatat).` : 'Asupan makan minggu ini belum cukup tercatat.',
    ].filter(Boolean).join('\n');
    return { foto, data };
  }

  bacaUlangCek({ id }) {
    const c = this.g.semuaCek().find((x) => x.id === id);
    if (!c || !(c.depan || c.samping)) throw new Salah('Pemeriksaan itu tidak punya foto.');
    if (c.status === 'membaca') return;
    this.g.ubahCek(id, { status: 'membaca', galat: null });
    this.#bacaTubuh(id);
  }

  hapusCek({ id }) { this.g.hapusCek(id); }

  #jalan(kerja) {
    const janji = kerja().catch((e) => console.error('[latar]', e)).finally(() => this.latar.delete(janji));
    this.latar.add(janji);
  }
  /** Dipakai saat menguji. */
  async tunggu() { while (this.latar.size) await Promise.all(this.latar); }

  // ---------- semua yang ditampilkan layar ----------

  keadaan() {
    const profil = this.g.ambil('profil');
    if (!profil) return { profil: null, hari: this.hari };
    const tanggal = this.hari;
    const questHari = this.siapkanHari();
    const quest = this.g.semuaQuest(), makan = this.g.semuaMakan(), cek = this.g.semuaCek(), berat = this.g.berat();
    const rekap = A.rekapMakan(makan), t = A.terbaik(quest), kg = this.kg(), gizi = this.gizi();
    const kosong = { kkal: 0, protein: 0, karbo: 0, lemak: 0, n: 0 };
    const arah = A.arahTujuan(profil, kg);
    const laju = A.lajuBerat(berat, tanggal);
    const peta = new Map(quest.map((q) => [q.tanggal, q]));

    const sering = new Map();
    for (const m of makan) if (m.status === 'jadi') {
      const s = sering.get(m.judul) ?? { n: 0 };
      sering.set(m.judul, { id: m.id, judul: m.judul, kkal: A.jumlahItem(m.item).kkal, n: s.n + 1 });
    }

    const rank = A.rankDari(t);
    const hukum = A.hukuman({ quest, mulai: profil.mulai, tanggal });
    const tidur = this.#tidurSeminggu(tanggal);
    const jalan = A.jalanWujud({ kuasa: rank.kuasa, tujuan: profil.tujuan, target: profil.target, awal: berat[0].kg, kg });
    let wujud = this.g.ambil('wujud');
    const tiba = jalan.find((j) => j.maju >= 1);
    if (!wujud && tiba) this.g.simpan('wujud', wujud = { pada: tanggal, lewat: tiba.id });     // sekali terbuka, tidak hilang lagi

    let perkiraan = null;
    if (arah !== 'jaga') {
      const rencana = ((gizi.kkal - gizi.habis) * 7) / 7700;
      const pakai = laju !== null && Math.sign(laju) === Math.sign(profil.target - kg) && Math.abs(laju) > 0.05 ? laju : rencana;
      if (Math.abs(pakai) > 0.05) perkiraan = { minggu: Math.ceil((profil.target - kg) / pakai), nyata: pakai === laju };
    }

    return {
      hari: tanggal, profil: { ...profil, berat: kg }, arah, bmi: A.bmi(kg, profil.tinggi),
      level: A.levelDari(A.hitungExp({ quest, rekap, cek, tanggal, potong: hukum.potong })),
      wujud: { terbuka: wujud, jalan }, rank, daftarRank: A.RANK, terbaik: t, pola: POLA, alat: ALAT, longgar: A.LONGGAR,
      atribut: A.atribut({ quest, rekap, tanggal }),
      rentetan: A.rentetan({ quest, hari: profil.hari, mulai: profil.mulai, tanggal }),
      quest: { ...questHari, gerak: questHari.gerak.map((g) => ({ ...g, caranya: VARIASI[A.idGerak(g)]?.cara, peraga: A.idGerak(g) })), beres: A.questBeres(questHari), exp: A.expQuest(questHari) },
      basket: { menit: questHari.gerak.find((g) => g.id === 'basket')?.set[0].hasil ?? null, ganti: (questHari.gerak.find((g) => g.id === 'basket')?.ganti ?? A.digantiBasket(questHari))?.nama ?? null,
        boleh: !questHari.ujian || questHari.selesai, kkal: A.kkalBasket(kg) },
      tambahan: { ...this.#tawaran(questHari), diambil: questHari.tambahan?.menit ? { ...questHari.tambahan, caranya: VARIASI[questHari.tambahan.jenis].cara } : null },
      riwayat: A.riwayatHari({ quest, mulai: profil.mulai, tanggal, potong: hukum.potong }), perkembangan: A.perkembangan(quest, tanggal), hadiah: A.EXP,
      hukuman: {
        ancaman: hukum.ancaman, segel: hukum.segel, beruntun: hukum.beruntun, aturan: A.HUKUMAN, sisaHalangan: this.#sisaHalangan(),
        daftar: [...hukum.potong].filter(([h]) => A.selisihHari(h, tanggal) <= 7).map(([h, exp]) => ({ tanggal: h, exp })),
      },
      ujian: { halangan: questHari.ujian ? null : this.#halanganUjian(questHari, quest), menit: A.UJIAN.menit, hadiah: A.UJIAN.menang,
        serangan: questHari.ujian ? A.serangan(questHari) : 0, menang: A.menangUjian(questHari) },
      tidur: { hariIni: tidur.find((x) => x.tanggal === tanggal) ?? null, seminggu: tidur },
      porsi: this.g.ambil('porsi'), kabar: this.g.ambil('kabar'),
      gizi, asupan: rekap[tanggal] ?? kosong, kurangMakan: A.kurangMakan(rekap, gizi, tanggal),
      makan: makan.filter((m) => m.tanggal === tanggal).map((m) => ({ ...m, jumlah: A.jumlahItem(m.item) })),
      sering: [...sering.values()].sort((a, b) => b.n - a.n || b.id - a.id).slice(0, 6),
      seminggu: Array.from({ length: 7 }, (_, i) => {
        const h = A.geser(tanggal, i - 6), q = peta.get(h);
        return { tanggal: h, kkal: rekap[h]?.kkal ?? 0, target: q?.gizi.kkal ?? null, jenis: q?.jenis ?? null, beres: q ? A.questBeres(q) : false };
      }),
      minggu: A.rekapMinggu({ quest, rekap, tanggal }),
      berat, laju, perkiraan, cek, cekBerikut: this.cekBerikut(),
    };
  }
}
