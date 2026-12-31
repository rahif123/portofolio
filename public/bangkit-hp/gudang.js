// Penyimpanan untuk Bangkit di HP. Isinya di memori supaya bisa dibaca langsung, dan setiap perubahan
// ditulis ke IndexedDB sebelum layar diberi tahu bahwa perubahannya tersimpan.
import { Gudang as Dasar } from './gudang-dasar.js';

const janji = (r) => new Promise((ok, gagal) => { r.onsuccess = () => ok(r.result); r.onerror = () => gagal(r.error); });
const NAMA_FOTO = /^[\w-]{1,60}\.jpg$/;
const keBase64 = (b) => new Promise((ok, gagal) => { const f = new FileReader(); f.onload = () => ok(f.result.split(',')[1]); f.onerror = () => gagal(f.error); f.readAsDataURL(b); });
const keBlob = (b64) => new Blob([Uint8Array.from(atob(b64), (c) => c.charCodeAt(0))], { type: 'image/jpeg' });

export class CadanganSalah extends Error {}

export class Gudang extends Dasar {
  constructor() { super(); this.versi = -1; this.tunda = new Map(); }

  async buka() {
    const r = indexedDB.open('bangkit-hp', 1);
    r.onupgradeneeded = () => { r.result.createObjectStore('isi'); r.result.createObjectStore('foto'); };
    this.db = await janji(r);
    this.db.onversionchange = () => this.db.close();
  }

  /** Mengambil isi terbaru kalau jendela lain sudah mengubahnya. */
  async muat() {
    const s = this.db.transaction('isi').objectStore('isi');
    const [versi, isi] = await Promise.all([janji(s.get('versi')), janji(s.get('data'))]);
    this.tunda.clear();
    if ((versi ?? 0) === this.versi) return;
    this.#pasang(isi ?? { simpan: {}, berat: [], tidur: [], quest: [], makan: [], cek: [] });
    this.versi = versi ?? 0;
  }
  #pasang(d) {
    this.isi = new Map(Object.entries(d.simpan));
    this.b = new Map(d.berat.map((x) => [x.tanggal, x.kg]));
    this.t = new Map(d.tidur.map(({ tanggal, ...x }) => [tanggal, x]));
    this.q = new Map(d.quest.map((x) => [x.tanggal, x]));
    this.m = d.makan; this.c = d.cek;
    this.nomor = Math.max(0, ...d.makan.map((x) => x.id), ...d.cek.map((x) => x.id));
  }
  potret() {
    return { simpan: Object.fromEntries(this.isi), berat: this.berat(), tidur: this.semuaTidur(), quest: this.semuaQuest(), makan: this.semuaMakan(), cek: this.semuaCek() };
  }
  /** Perubahan yang gagal di tengah jalan dibuang: isi dimuat ulang dari penyimpanan. */
  buang() { this.versi = -1; this.tunda.clear(); }

  async tulis(paksa = false) {
    const data = this.potret(), kini = JSON.stringify(data);
    if (!paksa && !this.tunda.size && kini === this.tertulis) return;
    const tx = this.db.transaction(['isi', 'foto'], 'readwrite', { durability: 'strict' });
    const selesai = new Promise((ok, gagal) => { tx.oncomplete = ok; tx.onabort = () => gagal(tx.error); });
    tx.objectStore('isi').put(data, 'data');
    tx.objectStore('isi').put(this.versi + 1, 'versi');
    for (const [nama, b] of this.tunda) if (b) tx.objectStore('foto').put(b, nama); else tx.objectStore('foto').delete(nama);
    await selesai;
    this.versi++;
    this.tertulis = kini;
    this.tunda.clear();
  }

  simpanFoto(b64) { const nama = crypto.randomUUID() + '.jpg'; this.tunda.set(nama, keBlob(b64)); return nama; }
  gantiFoto(nama, blob) { this.tunda.set(nama, blob); }
  hapusFoto(nama) { this.tunda.set(nama, null); }
  bacaFoto(nama) { return janji(this.db.transaction('foto').objectStore('foto').get(nama)); }

  hapusMakan(id) {
    const f = this.makan(id)?.foto;
    super.hapusMakan(id);
    if (f && !this.m.some((m) => m.foto === f)) this.hapusFoto(f);       // foto bisa dipakai bersama catatan "makan lagi"
  }
  hapusCek(id) {
    const c = this.c.find((x) => x.id === id);
    super.hapusCek(id);
    for (const f of [c?.depan, c?.samping]) if (f) this.hapusFoto(f);
  }

  // ---------- cadangan ----------

  /** Dipecah per foto supaya berkas besar tidak menjadi satu teks raksasa di memori. */
  async cadangkan() {
    const bagian = [`{"bangkit":1,"dibuat":${JSON.stringify(new Date().toISOString())},"isi":${JSON.stringify(this.potret())},"foto":{`];
    let awal = true;
    for (const nama of await janji(this.db.transaction('foto').objectStore('foto').getAllKeys())) {
      bagian.push(new Blob([`${awal ? '' : ','}${JSON.stringify(nama)}:"${await keBase64(await this.bacaFoto(nama))}"`]));
      awal = false;
    }
    return new Blob([...bagian, '}}'], { type: 'application/json' });
  }

  async pulihkan(berkas) {
    let d;
    try { d = JSON.parse(await berkas.text()); } catch { throw new CadanganSalah('Itu bukan file cadangan Bangkit.'); }
    const i = d?.isi, larik = ['berat', 'tidur', 'quest', 'makan', 'cek'];
    if (d?.bangkit !== 1 || !i?.simpan?.profil || larik.some((k) => !Array.isArray(i[k])) || typeof d.foto !== 'object') {
      throw new CadanganSalah('File cadangan itu rusak atau bukan dari Bangkit.');
    }
    const foto = [];
    try { for (const [nama, b] of Object.entries(d.foto)) { if (!NAMA_FOTO.test(nama)) throw 0; foto.push([nama, keBlob(b)]); } } catch { throw new CadanganSalah('Foto di file cadangan itu rusak.'); }
    for (const x of [...i.makan, ...i.cek]) if (x.status === 'membaca') x.status = 'menunggu';
    const lama = await janji(this.db.transaction('foto').objectStore('foto').getAllKeys());
    this.#pasang(i);
    this.tunda = new Map([...lama.map((nama) => [nama, null]), ...foto]);
    await this.tulis(true);
  }
}
