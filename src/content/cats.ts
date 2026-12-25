import { bi, type Copy } from "./portfolio";
export const CATS = "cats-learning-to-walk";
export const cats = {
  heading: bi("Watch them learn", "Lihat mereka belajar"),
  hint: bi(
    "Train a new group from scratch, or race three cats over terrain you draw yourself.",
    "Latih kelompok baru dari nol, atau adu tiga kucing di medan yang kamu gambar sendiri.",
  ),
  start: bi("Start the simulation", "Mulai simulasinya"),
  size: bi("Downloads about 4.5 MB. Everything runs on your device.", "Mengunduh sekitar 4,5 MB. Semuanya berjalan di perangkatmu."),
  poster: bi("Three cats racing through a village alley at dusk", "Tiga kucing berlomba di gang kampung saat senja"),
  frame: bi("Cats Learning to Walk simulation", "Simulasi Kucing Belajar Jalan"),
  caption: bi(
    "Average distance in 15 seconds, in meters, over 40 new runs per cat and terrain. The trained columns average three cats each.",
    "Rata-rata jarak dalam 15 detik, dalam meter, dari 40 lari baru per kucing dan medan. Kolom kucing terlatih adalah rata-rata tiga kucing.",
  ),
  terrain: bi("Terrain", "Medan"),
  columns: [
    bi("Inborn walk only", "Gerak bawaan saja"),
    bi("Trained on flat", "Dilatih di datar"),
    bi("Trained on all four", "Dilatih di empat medan"),
  ],
  /** From uji.txt in the project repository. Slippery ground was never part of any training. */
  rows: [
    [bi("Flat", "Datar"), 11.9, 17.3, 15.4],
    [bi("Hills", "Bukit"), 9.2, 8.7, 10.6],
    [bi("Stairs", "Tangga"), 5.1, 6.7, 9.5],
    [bi("Rocky", "Berbatu"), 4.6, 6.7, 8.9],
    [bi("Slippery", "Licin"), 12.4, 17.6, 14.3],
  ] as [Copy, number, number, number][],
};
