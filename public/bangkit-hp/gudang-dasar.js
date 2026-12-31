// Pengganti src/gudang.js untuk demo di web: semuanya di memori dan hilang saat halaman ditutup.
const salin = (x) => (x == null ? null : structuredClone(x));
const urut = (peta) => [...peta.entries()].sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0));

export class Gudang {
  constructor() {
    this.foto = 'foto';
    this.isi = new Map(); this.b = new Map(); this.q = new Map(); this.t = new Map();
    this.m = []; this.c = []; this.nomor = 0;
  }
  ambil(k) { return salin(this.isi.get(k)); }
  simpan(k, isi) { this.isi.set(k, salin(isi)); }

  berat() { return urut(this.b).map(([tanggal, kg]) => ({ tanggal, kg })); }
  timbang(tanggal, kg) { this.b.set(tanggal, kg); }
  semuaTidur() { return urut(this.t).map(([tanggal, x]) => ({ tanggal, ...x })); }
  simpanTidur(tanggal, tidur, bangun) { this.t.set(tanggal, { tidur, bangun }); }

  semuaQuest() { return urut(this.q).map(([, q]) => salin(q)); }
  quest(tanggal) { return salin(this.q.get(tanggal)); }
  simpanQuest(q) { this.q.set(q.tanggal, salin(q)); }

  semuaMakan() { return salin(this.m); }
  makan(id) { return salin(this.m.find((m) => m.id === id)); }
  tambahMakan(m) { this.m.push({ ...salin(m), id: ++this.nomor }); return this.nomor; }
  ubahMakan(id, ubah) { const m = this.m.find((x) => x.id === id); return m ? salin(Object.assign(m, salin(ubah))) : null; }
  hapusMakan(id) { this.m = this.m.filter((m) => m.id !== id); }

  semuaCek() { return salin([...this.c].sort((a, b) => (a.tanggal < b.tanggal ? -1 : 1))); }
  simpanCek(tanggal, isi) {
    this.c = this.c.filter((c) => c.tanggal !== tanggal);
    this.c.push({ ...salin(isi), id: ++this.nomor, tanggal });
    return salin(this.c.at(-1));
  }
  ubahCek(id, ubah) { const c = this.c.find((x) => x.id === id); return c ? salin(Object.assign(c, salin(ubah))) : null; }
  hapusCek(id) { this.c = this.c.filter((c) => c.id !== id); }

  simpanFoto(nama) { return nama; }
  hapusFoto() {}
}
