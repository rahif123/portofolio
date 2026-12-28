import { bi, type Copy } from "./portfolio";
export const LEAF = "chili-leaf-check";
/** In the order of the model's four outputs. */
export const symptoms: { name: Copy; short: Copy; text: Copy }[] = [
  {
    name: bi("Spots or dead tissue", "Bercak atau jaringan mati"),
    short: bi("spots", "bercak"),
    text: bi(
      "There are spots or dried-out patches. A fungus, such as anthracnose or Cercospora, or bacteria can cause them.",
      "Ada bercak atau bagian yang mengering. Penyebabnya bisa jamur, seperti antraknosa dan Cercospora, atau bakteri.",
    ),
  },
  {
    name: bi("Curling", "Keriting"),
    short: bi("curling", "keriting"),
    text: bi(
      "The leaf looks rolled, shrunken, or puckered. Viruses, mites, or thrips are the usual causes.",
      "Daun tampak menggulung, mengecil, atau berkerut. Penyebab umumnya virus, tungau, atau thrips.",
    ),
  },
  {
    name: bi("Yellowing", "Menguning"),
    short: bi("yellowing", "menguning"),
    text: bi(
      "The leaf is turning yellow. It may lack nutrients or carry a yellowing virus.",
      "Warna daun tampak menguning. Penyebabnya bisa kekurangan hara atau virus kuning.",
    ),
  },
  {
    name: bi("White specks or coating", "Bintik atau lapisan putih"),
    short: bi("a white coating", "lapisan putih"),
    text: bi(
      "There are white specks or a white coating. Powdery mildew or whiteflies can cause them.",
      "Ada bintik atau lapisan putih di daun. Penyebabnya bisa embun tepung atau kutu kebul.",
    ),
  },
];
export const samples: { file: string; name: Copy }[] = [
  { file: "bercak", name: bi("Spots", "Bercak") },
  { file: "keriting", name: bi("Curling", "Keriting") },
  { file: "menguning", name: bi("Yellowing", "Menguning") },
  { file: "putih", name: bi("White coating", "Lapisan putih") },
  { file: "sehat", name: bi("Healthy", "Sehat") },
];
export const leaf = {
  heading: bi("Check a leaf", "Cek daunmu"),
  privacy: bi(
    "Your photo is processed on this device and is not sent anywhere.",
    "Fotomu diproses di perangkat ini dan tidak dikirim ke mana pun.",
  ),
  drop: bi("Drop a photo here, or pick one of the examples.", "Seret foto ke sini, atau pilih salah satu contoh."),
  photo: bi("The photo being checked", "Foto yang diperiksa"),
  zoom: bi("Zoom in", "Perbesar"),
  move: bi("Move the photo frame", "Geser bingkai foto"),
  moves: [bi("Move left", "Geser ke kiri"), bi("Move right", "Geser ke kanan"), bi("Move up", "Geser ke atas"), bi("Move down", "Geser ke bawah")],
  frame: bi(
    "Only what you see in this square is checked. Zoom in and drag until one leaf fills it.",
    "Hanya yang terlihat di kotak ini yang diperiksa. Perbesar dan geser sampai satu daun memenuhi kotaknya.",
  ),
  choose: bi("Choose a leaf photo", "Pilih foto daun"),
  camera: bi("Open the camera", "Buka kamera"),
  examples: bi("Try an example", "Coba dengan contoh"),
  seen: bi(
    "The model learned from these five photos, so it should get them right. Your own photo is the real test.",
    "Kelima foto ini termasuk data latih, jadi wajar kalau tebakannya benar. Fotomu sendiri adalah ujian yang sebenarnya.",
  ),
  loading: bi("Downloading the model", "Mengunduh model"),
  idle: [
    bi("Pick a photo to start", "Pilih foto untuk mulai"),
    bi(
      "Use a close photo of one leaf in good light. The first check downloads about 38 MB.",
      "Pakai foto satu daun dari dekat dengan cahaya cukup. Pemakaian pertama mengunduh sekitar 38 MB.",
    ),
  ],
  busy: [
    bi("Checking the leaf", "Sedang memeriksa"),
    bi("The first check takes longer because the model has to download.", "Pemakaian pertama lebih lama karena model diunduh dulu."),
  ],
  unreadable: [
    bi("This photo can’t be opened", "Foto ini tidak bisa dibuka"),
    bi("Save it as a JPG or PNG, then choose it again.", "Coba simpan sebagai JPG atau PNG, lalu pilih lagi."),
  ],
  noLeaf: [
    bi("No leaf in sight", "Daunnya tidak terlihat"),
    bi(
      "This photo has almost no leaf colors. Zoom in or move closer until one leaf fills the square.",
      "Hampir tidak ada warna daun di foto ini. Perbesar atau dekatkan kamera sampai satu daun memenuhi kotak.",
    ),
  ],
  failed: [
    bi("The model didn’t load", "Model gagal dimuat"),
    bi("Check your internet connection, then choose the photo again.", "Periksa koneksi internetmu, lalu pilih fotonya sekali lagi."),
  ],
  none: [
    bi("No symptoms found", "Tidak terlihat gejala"),
    bi(
      "The model sees no spots, curling, yellowing, or white coating. The leaf may still have another problem.",
      "Model tidak melihat bercak, keriting, menguning, atau lapisan putih. Daunnya tetap bisa punya masalah lain.",
    ),
  ],
  unsure: bi("The model isn’t sure", "Model tidak yakin"),
  two: bi("It may show two symptoms: {a} and {b}.", "Mungkin ada dua gejala: {a} dan {b}."),
  either: bi("The two closest answers are {a} and {b}.", "Dua kemungkinan terdekat: {a} dan {b}."),
  closer: bi("Zoom in until one leaf fills the square, or take a closer photo in even light.", "Perbesar sampai satu daun memenuhi kotak, atau foto ulang dari lebih dekat dengan cahaya yang rata."),
  clear: bi("no symptoms", "tidak bergejala"),
  also: bi("It also shows {a}.", "Terlihat juga gejala {a}."),
  and: bi(" and ", " dan "),
  find: bi("Find where it shows", "Cari letak gejalanya"),
  covering: bi("Looking at area {a} of {b}", "Melihat area {a} dari {b}"),
  found: bi("The brighter the square, the more clearly the model saw {a} there.", "Semakin terang petaknya, semakin jelas model melihat gejala {a} di sana."),
  stopped: bi("The search stopped. Press the button to try again.", "Pencarian berhenti. Tekan tombolnya untuk mencoba lagi."),
  advice: bi(
    "This is a study project, not a diagnosis. Ask an agricultural extension officer before you spray or pull up a plant.",
    "Ini proyek belajar, bukan diagnosis. Tanyakan ke penyuluh pertanian sebelum menyemprot atau mencabut tanaman.",
  ),
  caption: bi("Photos from sources the model never saw", "Foto dari sumber yang belum pernah dilihat model"),
  right: bi("Correct when it answers", "Benar saat menjawab"),
  source: bi("Source", "Sumber"),
  credits: bi("Photo and data sources", "Sumber foto dan data"),
  creditPhotos: bi("The example photos are resized from ", "Foto contoh diperkecil dari "),
  creditData: bi("More training data: ", "Data latih lainnya: "),
  creditBase: bi("The base model is DINOv2 (Apache 2.0).", "Model dasarnya DINOv2 (Apache 2.0)."),
};
export const unseen: [Copy, number][] = [
  [bi("Garden photos, WaruniSHA", "Foto kebun, WaruniSHA"), 94],
  [bi("Collected from the web", "Kumpulan foto dari web"), 91],
  [bi("Krishna River Basin, India", "Krishna River Basin, India"), 89],
  [bi("Ponorogo, on white paper", "Ponorogo, beralas putih"), 85],
  [bi("Kupang", "Kupang"), 80],
  [bi("Close-ups from India, COLD", "Foto jarak dekat dari India, COLD"), 73],
];
type Source = { name: string; url: string; license?: string };
const kaggle = (id: string) => "https://www.kaggle.com/datasets/" + id;
export const photoSources: Source[] = [
  { name: "Chili Leaf Disease Dataset", url: "https://data.mendeley.com/datasets/wzc6r6w5w5/3", license: "CC BY 4.0" },
  { name: "Chilli dataset (COLD)", url: "https://data.mendeley.com/datasets/tf9dtfz9m6/2", license: "CC BY 4.0" },
];
export const dataSources: Source[] = [
  { name: "Krishna River Basin", url: "https://data.mendeley.com/datasets/ymt8k9bjkn/3", license: "CC BY 4.0" },
  { name: "Kupang", url: kaggle("arniyusfin/chili-leaf-disease-image-dataset"), license: "CC BY-SA 4.0" },
  { name: "Coimbatore", url: "https://doi.org/10.6084/M9.FIGSHARE.32820110", license: "CC BY 4.0" },
  { name: "Web 2019", url: kaggle("crewsat/chili-leaf-disease-image-dataset"), license: "CC BY 4.0" },
  { name: "Ponorogo", url: kaggle("abdulrosyidkun/chili-leaf-disease-ponorogo-east-java"), license: "MIT" },
  { name: "Daun Cabai Keriting", url: kaggle("redhodev/dataset-daun-cabai-keriting-semoga-bermanfaat"), license: "ODbL" },
  { name: "WaruniSHA", url: "https://huggingface.co/datasets/WaruniSHA/chilli-diseases" },
  { name: "Chili Plant Disease", url: kaggle("dhenyd/chili-plant-disease") },
  { name: "Healthy vs Yellow", url: kaggle("silviarahma2702/chilli-leaf-healthy-vs-yellow") },
  { name: "CabaiData", url: kaggle("rafli1104/cabaidata") },
];
