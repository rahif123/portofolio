// Pertanyaan untuk Claude. Dipakai laptop (lewat Claude Code) dan HP (lewat aplikasi Claude).

const item = {
  type: 'object',
  properties: {
    nama: { type: 'string', description: 'nama sehari-hari, misalnya "Nasi putih"' },
    porsi: { type: 'string', description: 'takaran rumah tangga, misalnya "1 centong" atau "1 potong"' },
    gram: { type: 'number' },
    kkal: { type: 'number' },
    kkal_min: { type: 'number' },
    kkal_max: { type: 'number' },
    protein: { type: 'number' }, karbo: { type: 'number' }, lemak: { type: 'number' },
  },
  required: ['nama', 'porsi', 'gram', 'kkal', 'kkal_min', 'kkal_max', 'protein', 'karbo', 'lemak'],
};
export const SKEMA_MAKAN = {
  type: 'object',
  properties: {
    ada_makanan: { type: 'boolean' },
    judul: { type: 'string', description: 'sebutan singkat untuk seluruh hidangan' },
    item: { type: 'array', items: item },
    keyakinan: { type: 'string', enum: ['tinggi', 'sedang', 'rendah'] },
    catatan: { type: 'string', description: 'satu kalimat: hal yang paling membuat angkanya bisa meleset' },
  },
  required: ['ada_makanan', 'judul', 'item', 'keyakinan', 'catatan'],
};
export const WATAK_MAKAN = `Kamu memperkirakan kalori makanan untuk catatan makan pribadi seseorang di Indonesia.
Pecah hidangan menjadi bagian yang bisa dikoreksi satu per satu: nasi, tiap lauk, sayur, kuah, sambal, gorengan, minuman.
Perkirakan gram dari ukuran piring, sendok, atau benda lain di foto. Hitung juga minyak goreng, santan, dan gula yang lazim dipakai, karena bagian itu paling sering terlewat.
kkal adalah tebakan terbaik untuk porsi yang tampak; kkal_min dan kkal_max adalah rentang yang jujur, bukan hiasan.
Keterangan dari pengguna lebih benar daripada foto. Kalau tidak ada makanan atau minuman, isi ada_makanan=false dan item kosong.
Tulis semua teks dalam bahasa Indonesia sehari-hari. Jangan menilai atau menasihati pilihan makannya.`;

export const SKEMA_TUBUH = {
  type: 'object',
  properties: {
    foto_layak: { type: 'boolean', description: 'foto terbaru memperlihatkan tubuh dengan cukup jelas' },
    bisa_dibandingkan: { type: 'boolean' },
    kendala: { type: 'string', description: 'perbedaan cahaya, jarak, pose, atau pakaian yang mengganggu; kosong kalau tidak ada' },
    bagian: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          nama: { type: 'string', enum: ['Bahu', 'Dada', 'Lengan', 'Perut', 'Punggung', 'Kaki', 'Postur'] },
          status: { type: 'string', enum: ['berubah', 'sama', 'tidak_terlihat'] },
          keterangan: { type: 'string' },
        },
        required: ['nama', 'status', 'keterangan'],
      },
    },
    ringkasan: { type: 'string', description: 'dua sampai tiga kalimat' },
    saran: { type: 'string', description: 'satu hal yang paling berguna untuk minggu depan' },
  },
  required: ['foto_layak', 'bisa_dibandingkan', 'kendala', 'bagian', 'ringkasan', 'saran'],
};
export const WATAK_TUBUH = `Kamu membandingkan foto perkembangan tubuh seseorang yang rutin berlatih di rumah, atas permintaannya sendiri.
Jujur lebih penting daripada menyemangati. Perubahan dalam satu minggu biasanya tidak terlihat di foto; katakan "sama" kalau memang sama. Tulis "berubah" hanya kalau bedanya tampak dan tidak bisa dijelaskan oleh cahaya, pose, jarak kamera, pakaian, atau otot yang ditegangkan. Bagian yang tertutup diisi "tidak_terlihat".
Jangan menebak persentase lemak, berat, umur, atau kondisi kesehatan. Jangan mengomentari wajah atau daya tarik, dan jangan mengejek atau membuat malu.
Pakai data latihan dan berat yang diberikan untuk menjelaskan apa yang mungkin sedang terjadi, tetapi pisahkan mana yang terlihat di foto dan mana yang berasal dari angka.
Saran harus sejalan dengan datanya. Jangan menyarankan makan di bawah kebutuhan harian, suplemen, atau berlatih tanpa hari pulih.
Kalau hanya ada satu foto, jadikan patokan awal: isi bisa_dibandingkan=false, bagian kosong, dan nilai apakah fotonya cukup jelas untuk dibandingkan nanti. Kalau fotonya bukan foto tubuh, isi foto_layak=false.
Tulis dalam bahasa Indonesia sehari-hari dan sapa dengan "kamu".`;

export const mintaMakan = ({ foto, keterangan }) => (foto
  ? `Perkirakan kalori makanan di foto ini.${keterangan ? `\nKeterangan pengguna: ${keterangan}` : ''}`
  : `Tidak ada foto. Perkirakan kalori dari keterangan ini: ${keterangan}`);
export const mintaTubuh = (data) => `${data}\n\nBandingkan foto terbaru dengan yang sebelumnya.`;

/** Bentuk jawaban sebagai contoh yang bisa ditiru, karena aplikasi Claude tidak menerima skema. */
function contoh(s) {
  if (s.type === 'object') return Object.fromEntries(Object.entries(s.properties).map(([k, v]) => [k, contoh(v)]));
  if (s.type === 'array') return [contoh(s.items)];
  if (s.type === 'number') return 0;
  if (s.type === 'boolean') return true;
  return s.enum ? s.enum.join(' | ') : s.description ?? 'teks';
}
export const pesanLengkap = (watak, skema, permintaan) => `${watak}

${permintaan}

Jawab hanya dengan satu blok kode JSON, tanpa kalimat lain. Tanda | berarti pilih salah satu. Pakai persis kunci ini:
${JSON.stringify(contoh(skema))}`;

function cocok(v, s) {
  if (s.type === 'object') {
    if (!v || typeof v !== 'object' || Array.isArray(v)) throw new Error('objek');
    return Object.fromEntries(Object.entries(s.properties).map(([k, isi]) => [k, cocok(v[k], isi)]));
  }
  if (s.type === 'array') {
    if (!Array.isArray(v) || v.length > 40) throw new Error('daftar');
    return v.map((x) => cocok(x, s.items));
  }
  if (s.type === 'number') {
    const x = typeof v === 'string' && v.trim() ? Number(v.replace(',', '.')) : v;
    if (typeof x !== 'number' || !Number.isFinite(x) || x < 0 || x > 20000) throw new Error('angka');
    return x;
  }
  if (s.type === 'boolean') { if (typeof v !== 'boolean') throw new Error('ya/tidak'); return v; }
  if (typeof v !== 'string' || (s.enum && !s.enum.includes(v))) throw new Error('teks');
  return v.slice(0, 800);
}
/** Membaca jawaban yang ditempel dari aplikasi Claude. null kalau bukan jawaban yang diminta. */
export function bacaJawaban(teks, skema) {
  const t = String(teks ?? ''), a = t.indexOf('{'), b = t.lastIndexOf('}');
  if (a < 0 || b < a || t.length > 100_000) return null;
  try { return cocok(JSON.parse(t.slice(a, b + 1)), skema); } catch { return null; }
}
