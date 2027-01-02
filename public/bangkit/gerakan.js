// Daftar gerakan. Porsi dicatat per bagian tubuh (pola), lalu tiap variasi mengambil porsinya dari situ.
// faktor: berapa banyak variasi ini yang kira-kira setara dengan satu kali gerakan dasarnya.

/** Lima pola dan gerakan dasarnya. Kuncinya sama dengan catatan versi awal, jadi data lama tetap terbaca. */
export const POLA = {
  push: { bagian: 'Dada dan bahu', dasar: 'Push-up', puncak: 100 },
  squat: { bagian: 'Kaki', dasar: 'Squat', puncak: 100 },
  tarik: { bagian: 'Punggung', dasar: 'Superman', puncak: 100 },
  situp: { bagian: 'Perut', dasar: 'Sit-up', puncak: 100 },
  lari: { bagian: 'Kardio', dasar: 'Lari', puncak: 10 },
};

export const VARIASI = {
  push: { pola: 'push', nama: 'Push-up', faktor: 1, cara: 'Tangan sedikit lebih lebar dari bahu, badan lurus dari kepala sampai tumit. Turun sampai dada hampir menyentuh lantai.' },
  lutut: { pola: 'push', nama: 'Push-up lutut', faktor: 1, cara: 'Seperti push-up biasa, tetapi bertumpu pada lutut. Badan tetap lurus dari kepala sampai lutut.' },
  miring: { pola: 'push', nama: 'Push-up di meja', faktor: 1, cara: 'Tangan di tepi meja yang kokoh dan tidak bergeser, badan lurus miring. Makin rendah mejanya, makin berat.' },
  pike: { pola: 'push', nama: 'Pike push-up', faktor: 0.5, cara: 'Angkat pinggul tinggi sampai badan membentuk segitiga, lalu turunkan kepala ke arah lantai di depan tangan. Melatih bahu.' },
  sempit: { pola: 'push', nama: 'Push-up sempit', faktor: 0.7, cara: 'Tangan selebar bahu, siku merapat ke badan saat turun. Melatih lengan belakang.' },

  squat: { pola: 'squat', nama: 'Squat', faktor: 1, cara: 'Kaki selebar bahu, dorong pinggul ke belakang seperti mau duduk. Tumit tetap menempel di lantai.' },
  lunge: { pola: 'squat', nama: 'Lunge', faktor: 0.7, cara: 'Langkah ke depan, turunkan lutut belakang sampai hampir menyentuh lantai, lalu kembali. Hitung kaki kiri dan kanan bergantian.' },
  jembatan: { pola: 'squat', nama: 'Glute bridge', faktor: 0.9, cara: 'Berbaring, lutut ditekuk, angkat pinggul sampai lurus dengan paha. Tahan satu detik di atas. Melatih bokong dan paha belakang.' },

  superman: { pola: 'tarik', nama: 'Superman', faktor: 1, cara: 'Tengkurap, angkat lengan, dada, dan kaki bersamaan. Tahan satu detik, turun pelan. Pandangan ke lantai supaya leher tidak tegang.' },
  salju: { pola: 'tarik', nama: 'Snow angel terbalik', faktor: 0.7, cara: 'Tengkurap, dada sedikit terangkat. Gerakkan lengan lurus dari samping paha sampai ke atas kepala tanpa menyentuh lantai.' },
  row: { pola: 'tarik', nama: 'Row dumbbell', faktor: 0.8, cara: 'Badan condong ke depan, punggung lurus. Tarik dumbbell ke arah pinggang, siku dekat badan. Hitung kiri dan kanan bergantian.' },
  pullup: { pola: 'tarik', nama: 'Pull-up', faktor: 0.2, min: 3, cara: 'Tarik badan sampai dagu melewati palang. Kalau belum kuat, naik memakai kursi lalu turun pelan selama tiga detik.' },

  situp: { pola: 'situp', nama: 'Sit-up', faktor: 1, cara: 'Lutut ditekuk, tangan di dada. Angkat badan memakai perut, jangan menarik leher.' },
  plank: { pola: 'situp', nama: 'Plank', faktor: 2, satuan: 'detik', min: 30, cara: 'Bertumpu pada lengan bawah dan ujung kaki. Badan lurus, perut dikencangkan, pinggul jangan turun.' },
  angkat: { pola: 'situp', nama: 'Angkat kaki', faktor: 0.7, cara: 'Berbaring, kaki lurus. Angkat sampai tegak, turunkan pelan tanpa menyentuh lantai. Punggung bawah tetap menempel.' },

  lari: { pola: 'lari', nama: 'Lari', faktor: 1, satuan: 'km', cara: 'Lari santai, masih bisa mengobrol. Boleh diselingi jalan kapan saja.' },
  jalan: { pola: 'lari', nama: 'Jalan cepat', faktor: 1, satuan: 'km', cara: 'Jalan cepat sampai napas agak terengah, tetapi masih bisa bicara.' },
  tinju: { pola: 'lari', nama: 'Shadow boxing', faktor: 4, satuan: 'menit', min: 4, cara: 'Pukul bayangan sambil terus melangkah. Dua menit per ronde, jaga siku tetap dekat badan. Tidak perlu alat.' },
  // tidak masuk sesi mana pun: dicatat sendiri sesudah main, lihat pasangBasket di aturan.js
  basket: { pola: 'lari', nama: 'Basket', satuan: 'menit', cara: 'Pemanasan lima menit dulu, terutama pergelangan kaki dan lutut. Minum tiap jeda, dan berhenti kalau lapangannya licin.' },
};

/** Tiga sesi bergiliran. Tiap sesi melatih seluruh tubuh, tetapi dengan gerakan yang berbeda. */
export const SESI = [
  { nama: 'Sesi dasar', isi: ['push', 'squat', 'superman', 'situp', 'lari'] },
  { nama: 'Sesi keseimbangan', isi: ['pike', 'lunge', 'salju', 'plank', 'tinju'] },
  { nama: 'Sesi penguat', isi: ['sempit', 'jembatan', 'superman', 'angkat', 'lari'] },
];

export const ALAT = { palang: 'Palang pull-up', dumbel: 'Dumbbell' };

/** Menyesuaikan gerakan dengan kemampuan dan alat yang ada. */
export function pilih(id, porsi, alat = []) {
  if (porsi.push.cara === 'lutut') {
    if (id === 'push' || id === 'sempit') return 'lutut';
    if (id === 'pike') return 'miring';
  }
  if (id === 'lari' && porsi.lari.cara === 'jalan') return 'jalan';
  if (id === 'salju' && alat.includes('palang')) return 'pullup';
  if (id === 'salju' && alat.includes('dumbel')) return 'row';
  return id;
}
