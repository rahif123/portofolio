// Bunyi Sistem. Semuanya disusun di tempat dari gelombang suara, jadi tidak ada rekaman dan tetap jalan tanpa internet.
const KUNCI = (globalThis.BANGKIT_HP ? 'bangkit-hp' : 'bangkit') + '-bunyi';
let konteks = null, keluar = null;

const baca = () => { try { return localStorage.getItem(KUNCI); } catch { return null; } };
export const bunyiNyala = () => baca() !== 'mati';
export function aturBunyi(nyala) { try { localStorage.setItem(KUNCI, nyala ? 'nyala' : 'mati'); } catch { /* bingkai tanpa penyimpanan */ } }

/** Ruang bergema pendek, supaya dentingnya terasa datang dari jendela di udara. */
function ruang(k, lama = 1.5) {
  const b = k.createBuffer(2, k.sampleRate * lama, k.sampleRate);
  for (let c = 0; c < 2; c++) {
    const d = b.getChannelData(c);
    for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length) ** 3.2;
  }
  return b;
}
export function rangkaian(k) {
  const masuk = k.createGain(), gema = k.createConvolver(), basah = k.createGain(), batas = k.createDynamicsCompressor();
  gema.buffer = ruang(k); basah.gain.value = 0.3; masuk.gain.value = 1.3;
  batas.threshold.value = -10; batas.ratio.value = 8; batas.attack.value = 0.002;
  masuk.connect(batas); masuk.connect(gema).connect(basah).connect(batas); batas.connect(k.destination);
  return masuk;
}

/** Denting kaca: nada dasar dan dua nada atas yang padam lebih cepat. */
function denting(k, ke, t, hz, kuat = 0.3, lama = 0.9) {
  for (const [kali, bagian, padam] of [[1, 1, 1], [2.01, 0.42, 0.55], [3.98, 0.2, 0.25]]) {
    const o = k.createOscillator(), g = k.createGain();
    o.type = 'sine'; o.frequency.value = hz * kali;
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(kuat * bagian, t + 0.006);
    g.gain.exponentialRampToValueAtTime(0.0001, t + lama * padam);
    o.connect(g).connect(ke); o.start(t); o.stop(t + lama * padam + 0.05);
  }
}
/** Sapuan rendah di bawah denting, seperti jendela yang terbuka. */
function sapuan(k, ke, t, dari, sampai, lama, kuat = 0.16, bentuk = 'triangle') {
  const o = k.createOscillator(), g = k.createGain(), f = k.createBiquadFilter();
  o.type = bentuk; f.type = 'lowpass'; f.frequency.value = 1400;
  o.frequency.setValueAtTime(dari, t); o.frequency.exponentialRampToValueAtTime(sampai, t + lama);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(kuat, t + lama * 0.3); g.gain.exponentialRampToValueAtTime(0.0001, t + lama);
  o.connect(f).connect(g).connect(ke); o.start(t); o.stop(t + lama + 0.05);
}

export const BUNYI = {
  detak: (k, o, t) => denting(k, o, t, 880, 0.5, 0.2),
  mulai: (k, o, t) => { denting(k, o, t, 1174.7, 0.34, 0.5); denting(k, o, t + 0.1, 1760, 0.3, 0.7); },
  set: (k, o, t) => { denting(k, o, t, 1318.5, 0.26, 0.5); denting(k, o, t + 0.07, 1975.5, 0.2, 0.7); },
  gerak: (k, o, t) => { sapuan(k, o, t, 220, 440, 0.35); [987.8, 1318.5, 1975.5].forEach((h, i) => denting(k, o, t + i * 0.085, h, 0.26, 0.9)); },
  quest: (k, o, t) => { sapuan(k, o, t, 110, 330, 0.7, 0.22); [659.3, 987.8, 1318.5, 1480, 1975.5].forEach((h, i) => denting(k, o, t + 0.08 + i * 0.1, h, 0.25, 1.2)); denting(k, o, t + 0.72, 2637, 0.16, 1.6); },
  rekor: (k, o, t) => { [1480, 1975.5, 1480, 2217.5].forEach((h, i) => denting(k, o, t + i * 0.09, h, 0.24, i === 3 ? 1.5 : 0.4)); },
  naik: (k, o, t) => {
    sapuan(k, o, t, 55, 220, 1.1, 0.34, 'sawtooth'); sapuan(k, o, t + 0.1, 164.8, 659.3, 0.9, 0.14);
    [493.9, 740, 987.8, 1480].forEach((h, i) => denting(k, o, t + 0.2 + i * 0.12, h, 0.24, 1));
    [987.8, 1480, 1975.5, 2960].forEach((h) => denting(k, o, t + 0.76, h, 0.15, 2.2));
  },
  turun: (k, o, t) => { sapuan(k, o, t, 196, 62, 0.9, 0.34, 'sawtooth'); [740, 622.3, 466.2].forEach((h, i) => denting(k, o, t + i * 0.16, h, 0.2, 0.8)); },
};

/** Browser baru mengizinkan suara sesudah layarnya disentuh. */
function siapkan() {
  if (!bunyiNyala()) return null;
  const K = globalThis.AudioContext ?? globalThis.webkitAudioContext;
  if (!K) return null;
  if (!konteks) { konteks = new K(); keluar = rangkaian(konteks); }
  if (konteks.state !== 'running') konteks.resume().catch(() => {});
  return konteks;
}
addEventListener('pointerup', siapkan, { passive: true });
addEventListener('keyup', siapkan, { passive: true });

export function bunyi(nama) {
  const k = siapkan();
  if (k) BUNYI[nama](k, keluar, k.currentTime + 0.02);
}
