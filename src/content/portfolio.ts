export type Lang = "en" | "id";
export type Copy = Record<Lang, string>;
export const bi = (en: string, id: string): Copy => ({ en, id });
export const home = (lang: Lang) => (lang === "id" ? "/id/" : "/");
export const profile = {
  name: "Muhammad Radithia Fatir",
  shortName: "Radithia Fatir",
  university: "Universitas Riau",
  origin:
    process.env.NEXT_PUBLIC_SITE_URL ||
    "https://radithia.netlify.app",
  email: "radithiyafathir@gmail.com",
  cv: "/documents/muhammad-radithia-fatir-cv.pdf",
  links: [
    { name: "GitHub", url: "https://github.com/rahif123" },
    { name: "Kaggle", url: "https://www.kaggle.com/RadithiaFatir" },
  ] as { name: string; url: string }[],
};
export const ui = {
  home: bi("Home", "Beranda"),
  work: bi("Work", "Karya"),
  about: bi("About", "Tentang"),
  skills: bi("Skills", "Keahlian"),
  contact: bi("Contact", "Kontak"),
  intro: bi(
    "I study Informatics at Universitas Riau and build machine learning models: forecasting prices, classifying images, and working out why a prediction went wrong.",
    "Saya mahasiswa Teknik Informatika Universitas Riau. Saya membangun model pembelajaran mesin untuk memprediksi harga, mengenali gambar, dan mencari tahu mengapa sebuah prediksi meleset.",
  ),
  explore: bi("See my work", "Lihat karya"),
  cv: bi("Download CV", "Unduh CV"),
  selected: bi("Selected work", "Karya pilihan"),
  rotate: bi("Drag any object to turn it.", "Geser objeknya untuk memutar."),
  read: bi("Read the case study", "Baca studi kasus"),
  aboutHeading: bi("About me", "Tentang saya"),
  about1: bi(
    "I like the part of a project where a model makes a surprising mistake and I get to find out why.",
    "Bagian proyek yang paling saya sukai adalah saat prediksi model meleset dan saya bisa menelusuri penyebabnya.",
  ),
  about2: bi(
    "Much of my time goes into checking data and labels, choosing a fair baseline, and designing validation that reflects what a model will actually face.",
    "Saya banyak menghabiskan waktu untuk memeriksa data dan label, memilih pembanding yang adil, dan merancang validasi yang mewakili kondisi yang nantinya dihadapi model.",
  ),
  education: bi("Education", "Pendidikan"),
  degree: bi(
    "Bachelor’s degree in Informatics Engineering, in progress",
    "Sarjana Teknik Informatika, sedang ditempuh",
  ),
  contactHeading: bi("Get in touch", "Hubungi saya"),
  contactBody: bi(
    "I’m open to internships and collaborations in data science, computer vision, and software development. Email is the easiest way to reach me.",
    "Saya terbuka untuk magang dan kolaborasi di bidang sains data, visi komputer, dan pengembangan perangkat lunak. Cara termudah menghubungi saya adalah lewat email.",
  ),
  allWork: bi("All work", "Semua karya"),
  data: bi("Data", "Data"),
  method: bi("Method", "Metode"),
  experiments: bi("Experiments", "Eksperimen"),
  results: bi("Results and limitations", "Hasil dan keterbatasan"),
  learned: bi("What I learned", "Yang saya pelajari"),
  source: bi("Source code", "Kode sumber"),
  earlier: bi("Earlier public scores", "Skor publik sebelumnya"),
  next: bi("Next case study", "Studi kasus berikutnya"),
  previous: bi("Previous case study", "Studi kasus sebelumnya"),
  top: bi("Back to top", "Kembali ke atas"),
  menu: bi("Menu", "Menu"),
  skip: bi("Skip to content", "Langsung ke konten"),
  tools: bi("Skills", "Keahlian"),
  game: bi("Game", "Game"),
  archive: bi("Other projects", "Proyek lainnya"),
  credentials: bi("Achievements and certifications", "Pencapaian dan sertifikasi"),
};
export type Figure = {
  src: string;
  width: number;
  height: number;
  caption: Copy;
};
export type Project = {
  slug: string;
  title: Copy;
  kind: "personal" | "competition";
  category: Copy;
  topic: Copy;
  model: "chili" | "bottle" | "leaf" | "script" | "sick" | "cat" | "bubble" | "dumbbell";
  modelAlt: Copy;
  sign: Copy;
  highlight?: { value: Copy; label: Copy };
  summary: Copy;
  dataset: Copy;
  method: Copy;
  steps: Copy[];
  notes: Copy[];
  results: Copy;
  lesson: Copy;
  publicScore: string | null;
  scoreLabel?: Copy;
  earlier?: string[];
  figures: Figure[];
  repo?: string;
};
export const projects: Project[] = [
  {
    slug: "tsumii-desktop-companion",
    title: bi("Tsumii, a companion in the corner of the screen", "Tsumii, teman di pojok layar"),
    kind: "personal",
    category: bi("Voice and language models", "Model suara dan bahasa"),
    model: "bubble",
    sign: bi("Tsumii", "Tsumii"),
    modelAlt: bi("3D model of a purple speech bubble with an annoyed mark", "Model 3D balon ucapan ungu dengan tanda kesal"),
    highlight: {
      value: bi("0.77 s", "0,77 dtk"),
      label: bi("until the first word is written, median of 36 replies", "sampai kata pertama ditulis, nilai tengah dari 36 jawaban"),
    },
    topic: bi("A desktop character who listens, remembers, and scolds", "Karakter desktop yang mendengar, mengingat, dan mengomel"),
    summary: bi(
      "What would it be like to have a friend on your laptop who knows what you’re doing and has opinions about it? Tsumii stands in the corner of a Windows screen, speaks Japanese with Indonesian subtitles, and complains when I wander from code to videos.",
      "Bagaimana rasanya punya teman di laptop yang tahu kamu sedang apa, dan punya pendapat soal itu? Tsumii berdiri di pojok layar Windows, berbicara bahasa Jepang dengan subtitle Indonesia, dan mengomel saat saya kabur dari kode ke video.",
    ),
    dataset: bi(
      "Nothing was trained for this project. Once a second, Tsumii reads the name of the program in front, its window title, and how long the laptop has been idle. Titles of chat, banking, and login windows are removed before anything else sees them. She sees the contents of a window only when asked, one picture at a time. For her evening summary, the laptop keeps how long each kind of activity lasted for 14 days, without program names or titles. She also writes a short diary page each night, kept on the laptop and limited to 90 pages.",
      "Tidak ada model yang dilatih untuk proyek ini. Sekali sedetik, Tsumii membaca nama program yang sedang di depan, judul jendelanya, dan berapa lama laptop tidak disentuh. Judul jendela chat, bank, dan halaman masuk dibuang sebelum bagian lain melihatnya. Isi jendela hanya dia lihat saat diminta, satu gambar setiap kali. Untuk rangkuman malamnya, laptop menyimpan lama tiap jenis kegiatan selama 14 hari, tanpa nama program atau judul jendela. Setiap malam dia juga menulis satu halaman pendek buku harian, yang disimpan di laptop dan dibatasi 90 halaman.",
    ),
    method: bi(
      "Ordinary code decides when she speaks, and Claude writes what she says. Whisper turns speech into text on the laptop, so recordings never leave it. Her full-size body is one illustration, made with ChatGPT, that a shader bends in real time: blinking, breathing, tilting her head, and moving her lips with the loudness of her voice.",
      "Kode biasa menentukan kapan dia bicara, dan Claude menulis apa yang dia katakan. Whisper mengubah ucapan menjadi teks di laptop, jadi rekamannya tidak pernah keluar. Badan ukuran penuhnya satu ilustrasi, dibuat dengan ChatGPT, yang dilenturkan shader secara langsung: berkedip, bernapas, memiringkan kepala, dan menggerakkan bibir mengikuti keras suaranya.",
    ),
    steps: [
      bi("Notice what is on screen, without prying", "Perhatikan layar tanpa mengintip"),
      bi("Decide whether to speak", "Putuskan perlu bicara atau tidak"),
      bi("Write and voice the first sentence early", "Tulis dan suarakan kalimat pertama lebih dulu"),
      bi("Check every promise in code", "Periksa setiap janji lewat kode"),
    ],
    notes: [
      bi(
        "Speed made her feel alive, and the slow replies had a pattern. Sometimes Claude reasoned before answering, which took four to five seconds, and once a session started doing that it often continued. Tsumii now notices this and swaps in a fresh session. In the last test, 36 replies over six sessions, none was delayed that way and the slowest began after 1.08 seconds. Creating the voice adds to that.",
        "Kecepatanlah yang membuatnya terasa hidup, dan jawaban yang lambat ternyata berpola. Kadang Claude menalar dulu sebelum menjawab, yang memakan empat sampai lima detik, dan sesi yang sudah mulai begitu sering berlanjut. Sekarang Tsumii mengenalinya dan mengganti sesinya. Pada uji terakhir, 36 jawaban dalam enam sesi, tidak ada yang tertunda seperti itu dan yang paling lambat dimulai setelah 1,08 detik. Pembuatan suaranya menambah waktu lagi.",
      ),
      bi(
        "Whisper normally processes 30 seconds of audio even for a two-second sentence. Giving it only the length that was spoken, plus some silence, cut the time from 1.4 to 0.3 seconds on a laptop processor. The transcripts of my eight test sentences stayed about as accurate, but the shortest one sometimes came out twice, so repeats are removed.",
        "Whisper biasanya mengolah 30 detik audio, bahkan untuk kalimat dua detik. Dengan memberinya hanya sepanjang yang diucapkan, ditambah sedikit hening, waktunya turun dari 1,4 menjadi 0,3 detik di prosesor laptop. Hasil tulis delapan kalimat uji saya tetap kurang lebih seakurat semula, tapi kalimat terpendek kadang muncul dua kali, jadi pengulangannya dibuang.",
      ),
      bi(
        "A window can contain text written by anyone, including instructions meant to fool the model. Claude therefore has no tools and cannot write to Tsumii’s memory. It proposes a note or a reminder, and code accepts it only when it answers something I said, never when it answers a picture of the screen.",
        "Sebuah jendela bisa berisi tulisan siapa pun, termasuk perintah untuk mengelabui modelnya. Karena itu Claude tidak diberi alat apa pun dan tidak bisa menulis ke ingatan Tsumii. Dia mengusulkan catatan atau pengingat, dan kode hanya menerimanya kalau itu jawaban atas ucapan saya, bukan jawaban atas gambar layar.",
      ),
      bi(
        "She also has a small form that wanders along the bottom of the screen, jumps onto open windows, and falls off when one is closed or yanked away. The first version was cut out of an AI-generated picture and looked like it, so this one is drawn by code, one brush stroke at a time. Every part is drawn three times with a slightly different wobble, and the three take turns, so the lines stay alive the way they do in hand-drawn animation. A single leg drawing with a hip and a knee covers walking, running, and dangling in the air.",
        "Dia juga punya bentuk kecil yang keluyuran di tepi bawah layar, melompat ke atas jendela yang terbuka, dan jatuh saat jendelanya ditutup atau disentak. Versi pertamanya dipotong dari gambar buatan AI dan memang terlihat begitu, jadi yang sekarang digambar lewat kode, satu goresan kuas demi satu goresan. Setiap bagian digambar tiga kali dengan goyangan yang sedikit berbeda lalu ditampilkan bergantian, sehingga garisnya terasa hidup seperti animasi gambar tangan. Satu gambar kaki dengan sendi pinggul dan lutut cukup untuk berjalan, berlari, dan terayun di udara.",
      ),
      bi(
        "She can wait for her name instead of a shortcut. That mode is off until I turn it on, because it keeps the microphone open. Speech becomes text on the laptop, and any sentence that doesn’t start or end with her name is thrown away there. On 122 synthetic recordings the larger Whisper model missed none of the 51 calls and never woke up by mistake; the smaller one missed two and woke up once. I tuned the rule on those same recordings, so real voices will do worse.",
        "Dia bisa menunggu namanya dipanggil, tanpa tombol cepat. Mode ini mati sampai saya menyalakannya, karena membuat mik terus terbuka. Ucapan diubah menjadi teks di laptop, dan kalimat yang tidak diawali atau diakhiri namanya langsung dibuang di situ. Pada 122 rekaman suara buatan, model Whisper yang besar tidak melewatkan satu pun dari 51 panggilan dan tidak pernah salah terbangun; yang kecil melewatkan dua dan salah terbangun sekali. Aturannya saya susun dari rekaman yang sama, jadi hasil dengan suara asli akan lebih rendah.",
      ),
      bi(
        "She starts out awkward and polite, and gets closer over four stages. Code counts the days we actually spend together, with a daily limit, so the last stage takes at least 15 days and can’t be rushed. Each stage changes how she talks, which recorded lines she uses, and how she moves. Describing a stage to Claude wasn’t enough, because the replies kept sliding back to the same denials. Giving each stage its own two example lines made them differ. Claude also rarely noted our jokes by itself: 2 of 15 funny moments, then 13 of 15 once the program told it when I was laughing.",
        "Awalnya dia canggung dan sopan, lalu makin akrab lewat empat tahap. Kode menghitung hari yang sungguh kami lewati bersama, dengan jatah harian, jadi tahap terakhir butuh paling sedikit 15 hari dan tidak bisa dikebut. Setiap tahap mengubah cara bicaranya, rekaman yang dia pakai, dan geraknya. Menjelaskan tahapnya kepada Claude ternyata tidak cukup, karena jawabannya terus kembali ke penyangkalan yang sama. Jawabannya baru berbeda setelah tiap tahap punya dua contoh kalimat sendiri. Claude juga jarang mencatat lelucon kami atas kemauannya sendiri: 2 dari 15 kejadian lucu, lalu 13 dari 15 setelah programnya memberi tahu kapan saya tertawa.",
      ),
      bi(
        "She also has a 3D world, and she decides what gets built there. When her simulated curiosity grows strong enough, Claude invents something she might want and a reason for it, such as a horn for listening to the rain. The answer is only a list of simple shapes, never code. My program checks the sizes, looks for parts that float, and sends faulty designs back. Then she finds free ground, walks there, and draws the thing piece by piece. The wish is a simulation, and I don’t claim she feels it.",
        "Dia juga punya dunia 3D, dan dia yang menentukan apa yang dibangun di sana. Saat rasa penasarannya, yang merupakan simulasi, sudah cukup besar, Claude mengarang sesuatu yang mungkin dia inginkan beserta alasannya, misalnya corong untuk mendengarkan hujan. Jawabannya hanya daftar bentuk sederhana, tidak pernah kode. Program saya memeriksa ukurannya, mencari bagian yang melayang, dan mengembalikan rancangan yang keliru. Lalu dia mencari lahan kosong, berjalan ke sana, dan menggambarnya bagian demi bagian. Keinginannya adalah simulasi, dan saya tidak mengklaim dia merasakannya.",
      ),
      bi(
        "The small version on this page is the desktop one rewritten in JavaScript. A test feeds both the same random numbers and the same events, then compares every pose, so the two can’t drift apart without me noticing.",
        "Versi kecil di halaman ini adalah versi desktop yang ditulis ulang dengan JavaScript. Sebuah uji memberi keduanya angka acak dan kejadian yang sama, lalu membandingkan setiap posenya, jadi keduanya tidak bisa berbeda tanpa ketahuan.",
      ),
    ],
    publicScore: null,
    results: bi(
      "In those 36 replies she set a reminder, saved a note, or started a focus session exactly when she should, and did nothing when she shouldn’t. That is a small test with six sentences I wrote myself, on one laptop, and the speech test used synthetic voices. The four stages of closeness have only been tested with simulated dates so far. Reminders only sound while the laptop is on. Window titles, saved notes, and requested pictures are sent to Claude, so she is not a private assistant. She runs only on Windows.",
      "Dalam 36 jawaban itu, dia memasang pengingat, menyimpan catatan, atau memulai sesi fokus tepat saat seharusnya, dan tidak melakukan apa-apa saat tidak perlu. Ujinya kecil, dengan enam kalimat yang saya tulis sendiri di satu laptop, dan uji pendengarannya memakai suara buatan. Empat tahap keakrabannya baru diuji dengan tanggal buatan. Pengingat hanya berbunyi selama laptopnya menyala. Judul jendela, catatan yang disimpan, dan gambar yang diminta dikirim ke Claude, jadi dia bukan asisten yang sepenuhnya privat. Dia hanya berjalan di Windows.",
    ),
    lesson: bi(
      "Making her talk was the easy part. The work was in deciding when she should stay quiet, and in making sure she never says “I’ll remind you” without a reminder behind it.",
      "Membuatnya bicara adalah bagian yang mudah. Yang sulit adalah menentukan kapan dia harus diam, dan memastikan dia tidak pernah bilang “nanti kuingatkan” tanpa pengingat yang benar-benar tersimpan.",
    ),
    figures: [],
    repo: "https://github.com/rahif123/Tsumii",
  },
  {
    slug: "bangkit-fitness-quests",
    title: bi("Bangkit, a workout app that levels you up", "Bangkit, aplikasi latihan yang menaikkan levelmu"),
    kind: "personal",
    category: bi("Web app", "Aplikasi web"),
    model: "dumbbell",
    sign: bi("Bangkit", "Bangkit"),
    modelAlt: bi("3D model of a blue dumbbell", "Model 3D barbel biru"),
    topic: bi("Training quests that adjust to food, sleep, and results", "Quest latihan yang menyesuaikan makan, tidur, dan hasilmu"),
    summary: bi(
      "In Solo Leveling, a weak hunter gets daily quests and a status window. I wanted that for my own training: portions that grow when I do, meals counted from a photo, and consequences when I skip.",
      "Di Solo Leveling, seorang pemburu lemah mendapat quest harian dan jendela status. Saya ingin yang seperti itu untuk latihan saya sendiri: porsi yang naik saat saya berkembang, kalori yang dihitung dari foto, dan akibat kalau saya bolos.",
    ),
    dataset: bi(
      "The app starts from height, weight, a goal, and a short strength test. After that it records workouts, meals, sleep, body weight, and a weekly body photo. Everything is stored on my laptop, and the phone connects to it over Wi-Fi. Food and body photos are sent to Claude to be read. The demo here uses none of my data: the player and the body silhouettes are made up, and the food photos come from Wikimedia Commons.",
      "Aplikasinya mulai dari tinggi, berat, tujuan, dan tes kekuatan singkat. Setelah itu ia mencatat latihan, makan, tidur, berat badan, dan foto tubuh mingguan. Semuanya disimpan di laptop saya, dan HP tersambung lewat Wi-Fi. Foto makanan dan tubuh dikirim ke Claude untuk dibaca. Demo di sini tidak memakai data saya: pemain dan siluet tubuhnya rekaan, dan foto makanannya dari Wikimedia Commons.",
    ),
    method: bi(
      "Claude only reads photos. It lists the food on the plate with a calorie range for each item, and I can correct it. Ordinary code decides everything else, so the same history always gives the same portion, level, and rank. Portions rise after a finished workout if I ate enough, and drop to 85% or 70% after a short night. Once a month a boss exam measures what I can really do and adjusts the portions to match.",
      "Claude hanya membaca foto. Ia menyebutkan makanan di piring beserta kisaran kalorinya, dan saya bisa membetulkannya. Selebihnya diputuskan kode biasa, jadi riwayat yang sama selalu menghasilkan porsi, level, dan rank yang sama. Porsi naik setelah latihan tuntas kalau makan saya cukup, dan turun ke 85% atau 70% setelah kurang tidur. Sebulan sekali, ujian melawan bos mengukur kemampuan saya yang sebenarnya dan menyesuaikan porsinya.",
    ),
    steps: [
      bi("Turn a starting test into portions", "Ubah tes awal menjadi porsi"),
      bi("Read meals from photos", "Baca makanan dari foto"),
      bi("Simulate a month of training", "Simulasikan sebulan latihan"),
      bi("Make skipping cost something", "Buat bolos ada akibatnya"),
    ],
    notes: [
      bi(
        "I simulated a month before trusting the rules, and portions climbed too fast. Growth is now normally capped at 12% a week, and running starts at 60% of the longest distance someone can manage.",
        "Saya menyimulasikan sebulan sebelum memercayai aturannya, dan porsinya ternyata naik terlalu cepat. Sekarang kenaikannya umumnya dibatasi 12% seminggu, dan lari dimulai dari 60% jarak terjauh yang sanggup ditempuh.",
      ),
      bi(
        "A missed workout costs EXP, enough to lose a level, and three in a row seal the aura. A penalty walk the next day clears it. The punishment is never harder exercise or less food, and sick days cost nothing.",
        "Bolos latihan memotong EXP, bisa sampai turun level, dan tiga kali berturut-turut menyegel auranya. Jalan penalti keesokan harinya menghapus potongan itu. Hukumannya tidak pernah berupa latihan yang lebih berat atau makan yang dikurangi, dan hari sakit tidak dihukum.",
      ),
    ],
    publicScore: null,
    results: bi(
      "The app is new and I am its only user, so I can’t say yet what it does for a body. Calorie counts from a photo are estimates: oil, sugar, and portion size are hard to see, which is why every item shows a range. In the demo, those counts are Claude’s real answers, recorded in advance. The body photo comparison there is an example I wrote.",
      "Aplikasinya masih baru dan penggunanya hanya saya, jadi saya belum bisa bilang apa pengaruhnya pada tubuh. Kalori dari foto adalah perkiraan: minyak, gula, dan ukuran porsi sulit terlihat, karena itu tiap makanan punya kisaran. Di demo, angka kalorinya jawaban asli Claude yang direkam sebelumnya. Perbandingan foto tubuh di sana contoh yang saya tulis.",
    ),
    lesson: bi(
      "A rule can look sensible on paper and still be wrong after 30 days. Running time forward showed me problems that no single day would.",
      "Sebuah aturan bisa terlihat masuk akal di atas kertas, tapi keliru setelah 30 hari. Memajukan waktu memperlihatkan masalah yang tidak akan muncul dalam satu hari.",
    ),
    figures: [],
  },
  {
    slug: "cats-learning-to-walk",
    title: bi("Cats Learning to Walk", "Kucing Belajar Jalan"),
    kind: "personal",
    category: bi("Neuroevolution", "Neuroevolusi"),
    model: "cat",
    sign: bi("Cats", "Kucing"),
    modelAlt: bi("3D model of an orange cat walking", "Model 3D kucing oranye yang sedang berjalan"),
    highlight: {
      value: bi("31%", "31%"),
      label: bi("farther on uneven ground after varied training", "lebih jauh di medan tidak rata setelah latihan yang beragam"),
    },
    topic: bi("Small neural networks that evolve in the browser", "Jaringan saraf kecil yang berevolusi di browser"),
    summary: bi(
      "Does a cat that has only ever walked on flat ground cope with hills and stairs? I bred small brains in a physics simulation to find out. You can train your own and race them.",
      "Apakah kucing yang hanya pernah berjalan di tanah datar sanggup melewati bukit dan tangga? Saya membiakkan otak kecil di simulasi fisika untuk mencari tahu. Kamu bisa melatih kucingmu sendiri dan mengadunya.",
    ),
    dataset: bi(
      "There is no dataset. The cats learn from their own attempts in a 2D physics world, drawn in 3D. A cat senses 22 numbers: its joint angles and speeds, body motion, which paws touch the ground, the height of the ground ahead, and its walking rhythm.",
      "Tidak ada dataset. Kucingnya belajar dari percobaan mereka sendiri di dunia fisika 2D yang digambar dalam 3D. Seekor kucing merasakan 22 angka: sudut dan kecepatan sendinya, gerak badannya, telapak mana yang menapak, tinggi tanah di depannya, dan irama langkahnya.",
    ),
    method: bi(
      "Every cat is born with the same four-beat walk, which I drew by watching real cats. Its brain, a network with 12 hidden neurons, adjusts the eight leg joints on top of that. In each generation, 40 cats walk, and those that go far with a steady gait pass on their weights with small random changes. I trained three groups on flat ground only and three on flat ground, hills, stairs, and rocks, each for the same eight minutes.",
      "Semua kucing lahir dengan gerak jalan empat ketukan yang sama, yang saya buat dari mengamati kucing sungguhan. Otaknya, jaringan dengan 12 neuron tersembunyi, menyesuaikan delapan sendi kaki di atas gerak itu. Di tiap generasi, 40 kucing berjalan, lalu yang jauh dan rapi langkahnya mewariskan bobot otaknya dengan sedikit perubahan acak. Saya melatih tiga kelompok di tanah datar saja dan tiga kelompok di tanah datar, bukit, tangga, dan batu, masing-masing selama delapan menit.",
    ),
    steps: [
      bi("Build the body and the world", "Bangun badan dan dunianya"),
      bi("Give every cat a basic walk", "Beri gerak jalan bawaan"),
      bi("Evolve the brains", "Evolusikan otaknya"),
      bi("Test on new terrain", "Uji di medan baru"),
    ],
    notes: [
      bi(
        "The first cats cheated. When I rewarded distance alone, they hopped or threw themselves forward and fell. Now each meter counts for less when the cat tilts, bounces, or leaves the ground, and that is what made them walk.",
        "Kucing-kucing pertama curang. Saat yang saya hargai hanya jarak, mereka melompat-lompat atau melempar badan ke depan lalu jatuh. Sekarang tiap meter bernilai lebih kecil kalau badannya miring, memantul, atau melayang, dan itulah yang membuat mereka berjalan.",
      ),
      bi(
        "The final test uses 40 new runs per cat and terrain, with random pushes that never appeared in training. I also ran the inborn walk without a brain, to see what the training really adds.",
        "Ujian akhirnya memakai 40 lari baru per kucing dan medan, dengan gangguan acak yang tidak pernah muncul saat latihan. Saya juga menjalankan gerak bawaan tanpa otak, untuk melihat apa yang benar-benar ditambahkan oleh latihan.",
      ),
    ],
    publicScore: null,
    results: bi(
      "Cats trained on flat ground were fastest there, dry or slippery, but lost on uneven terrain. On hills, stairs, and rocks, cats trained on varied ground went 31% farther and fell in 18% of runs instead of 28%. The inborn walk fell least of all, 13%, but also covered the least uneven ground. With only three cats per group the evidence is modest: the best flat-trained cat beat the weakest all-terrain one. The physics is two-dimensional, so no cat can fall sideways.",
      "Kucing yang dilatih di tanah datar paling cepat di sana, kering maupun licin, tapi kalah di medan tidak rata. Di bukit, tangga, dan batu, kucing yang dilatih di medan beragam berjalan 31% lebih jauh dan jatuh pada 18% lari, bukan 28%. Gerak bawaan justru paling jarang jatuh, 13%, tapi jarak tempuhnya di medan tidak rata juga paling pendek. Dengan hanya tiga kucing per kelompok, buktinya masih terbatas: kucing datar terbaik mengalahkan kucing segala medan terlemah. Fisikanya dua dimensi, jadi kucingnya tidak bisa jatuh ke samping.",
    ),
    lesson: bi(
      "The cats optimize exactly what I score, not what I mean. Most of the work was turning “walk like a cat” into a number.",
      "Kucing mengejar persis apa yang saya nilai, bukan apa yang saya maksud. Sebagian besar pekerjaannya adalah mengubah “berjalan seperti kucing” menjadi angka.",
    ),
    figures: [],
    repo: "https://github.com/rahif123/kucing-belajar-jalan",
  },
  {
    slug: "chili-leaf-check",
    title: bi("Checking chili leaves for disease", "Mengecek penyakit daun cabai"),
    kind: "personal",
    category: bi("Computer vision", "Visi komputer"),
    model: "sick",
    sign: bi("Leaf check", "Cek daun"),
    modelAlt: bi("3D model of a chili leaf with brown spots", "Model 3D daun cabai dengan bercak cokelat"),
    highlight: {
      value: bi("85%", "85%"),
      label: bi("correct when it answers, on unfamiliar photo sources", "benar saat menjawab, pada sumber foto yang asing"),
    },
    topic: bi("Four symptoms from one photo, right in the browser", "Empat gejala dari satu foto, langsung di browser"),
    summary: bi(
      "My first model scored 99.9%, partly by looking at the background. I rebuilt the data and the test, and the new model says when it isn’t sure. Try it with your own photo.",
      "Model pertama saya mencapai 99,9%, sebagian karena menebak dari latar foto. Saya menyusun ulang data dan cara mengujinya, dan model barunya mengaku saat tidak yakin. Coba dengan fotomu sendiri.",
    ),
    dataset: bi(
      "I collected 22,961 photos from 12 public datasets, from Kupang and Ponorogo to India. Many were copies of each other, sometimes across datasets. DINOv2 proposed pairs that looked alike, and SIFT matching with RANSAC checked whether they really were the same photo. I kept 10,685.",
      "Saya mengumpulkan 22.961 foto dari 12 dataset publik, dari Kupang dan Ponorogo sampai India. Banyak yang ternyata salinan satu sama lain, bahkan antardataset. DINOv2 mengusulkan pasangan yang mirip, lalu pencocokan SIFT dengan RANSAC memeriksa apakah fotonya memang sama. Tersisa 10.685 foto.",
    ),
    method: bi(
      "The model is a small DINOv2 with four separate outputs: spots, curling, yellowing, and a white coating. One leaf can show several symptoms, and a leaf with none counts as clear. To test it, I left out one photo source at a time, trained on the others, and measured the model on the source it had never seen.",
      "Modelnya DINOv2 kecil dengan empat keluaran terpisah: bercak, keriting, menguning, dan lapisan putih. Satu daun bisa punya beberapa gejala, dan daun tanpa gejala dianggap bersih. Untuk mengujinya, saya menyisihkan satu sumber foto secara bergantian, melatih model dengan sumber lainnya, lalu mengukurnya pada sumber yang belum pernah dilihat.",
    ),
    steps: [
      bi("Look for shortcuts in the data", "Cari jalan pintas di data"),
      bi("Remove repeated photos", "Buang foto kembar"),
      bi("Test on unseen sources", "Uji pada sumber asing"),
      bi("Shrink the model for the browser", "Kecilkan model untuk browser"),
    ],
    notes: [
      bi(
        "The 99.9% came from one dataset split at random. When I erased the leaves and left only the background, a model still got 92.6% right, because each class had been photographed in its own setting. On garden photos from another source, accuracy fell to between 45% and 56%.",
        "Angka 99,9% itu berasal dari satu dataset yang dibagi acak. Saat daunnya saya hapus dan hanya latarnya yang tersisa, model masih benar 92,6%, karena tiap kelas difoto di tempat yang berbeda. Pada foto kebun dari sumber lain, akurasinya jatuh ke 45% sampai 56%.",
      ),
      bi(
        "Scoring each symptom on its own helped more than adding a second model. Averaged over six unseen sources, sick leaves mistaken for healthy fell from 24% to 7% compared with my earlier model. Combining two models was no more accurate, so I kept one.",
        "Menilai tiap gejala secara terpisah lebih membantu daripada menambah model kedua. Rata-rata pada enam sumber asing, daun sakit yang dikira sehat turun dari 24% ke 7% dibandingkan model saya sebelumnya. Gabungan dua model tidak lebih akurat, jadi saya memakai satu saja.",
      ),
    ],
    publicScore: null,
    results: bi(
      "The model answers only when it is at least 85% confident, which covers about 75% of the photos. On average, 85% of those answers are right. It has clear weak spots: in the Kupang photos, 45% of healthy leaves were flagged as sick, whole plants confuse it, and it can be confidently wrong about pests or diseases outside the four symptoms. Anthracnose counts as spots because I had too few photos to separate it. A later check used 60 openly licensed iNaturalist photos, labeled by eye with help from an AI assistant before the model ran, not by a plant expert. None of the 30 healthy plants was flagged, but only 18 of the 30 sick ones were caught (60%). Many of the misses were photos of plants from a distance, so the demo now lets you zoom in on one leaf.",
      "Model hanya menjawab saat keyakinannya minimal 85%, yaitu pada sekitar 75% foto. Rata-rata 85% jawabannya benar. Kelemahannya jelas: di foto Kupang, 45% daun sehat dikira bergejala, foto tanaman utuh membingungkannya, dan hama atau penyakit di luar empat gejala ini bisa ditebak keliru dengan yakin. Antraknosa masuk kelompok bercak karena fotonya belum cukup untuk dibedakan. Setelah itu model diuji lagi dengan 60 foto berlisensi terbuka dari iNaturalist, yang dilabeli dengan melihat fotonya, dibantu asisten AI, sebelum model dijalankan, bukan oleh ahli tanaman. Dari 30 tanaman sehat, tidak ada yang dituduh sakit, tetapi dari 30 yang sakit hanya 18 yang terdeteksi (60%). Banyak yang lolos adalah foto tanaman dari jauh, jadi di demo ini fotonya sekarang bisa diperbesar ke satu daun.",
    ),
    lesson: bi(
      "A score is only as good as its test. Asking where the photos came from taught me more than trying another architecture.",
      "Skor hanya sebaik cara mengujinya. Bertanya dari mana foto berasal mengajari saya lebih banyak daripada mencoba arsitektur lain.",
    ),
    repo: "https://github.com/rahif123/chili-leaf-check",
    figures: [],
  },
  {
    slug: "chili-price-forecast",
    title: bi("Forecasting chili prices in Riau", "Memprediksi harga cabai di Riau"),
    kind: "personal",
    category: bi("Time series forecasting", "Prediksi deret waktu"),
    model: "chili",
    sign: bi("Chili prices", "Harga cabai"),
    modelAlt: bi("3D model of a red bird’s-eye chili", "Model 3D cabai rawit merah"),
    highlight: {
      value: bi("11.4%", "11,4%"),
      label: bi("lower error, 20 market days ahead", "kesalahan lebih rendah, 20 hari pasar ke depan"),
    },
    topic: bi(
      "Up to four weeks ahead, using prices from neighboring provinces",
      "Sampai empat minggu ke depan, dengan bantuan harga provinsi tetangga",
    ),
    summary: bi(
      "Chili prices often sit still, then jump. A small model that also watches three neighboring provinces beats the guess that prices will stay the same, from 3 to 20 market days ahead.",
      "Harga cabai sering diam, lalu tiba-tiba melompat. Model kecil yang ikut memantau tiga provinsi tetangga mengalahkan tebakan bahwa harga akan tetap, untuk 3 sampai 20 hari pasar ke depan.",
    ),
    dataset: bi(
      "I used 2,383 days of red bird’s-eye chili prices from traditional markets in Riau, June 2017 to December 2026, plus the same series for North Sumatra, Jambi, and South Sumatra. The figures originate from Bank Indonesia’s PIHPS price database and were pulled with SQL from a third-party warehouse. On 35% of days the price did not change at all, which makes “same as today” a tough baseline.",
      "Saya memakai 2.383 hari harga cabai rawit merah di pasar tradisional Riau, Juni 2017 sampai Desember 2026, ditambah data yang sama untuk Sumatera Utara, Jambi, dan Sumatera Selatan. Datanya bersumber dari PIHPS Bank Indonesia dan diambil dengan SQL dari warehouse pihak ketiga. Pada 35% hari, harga tidak berubah sama sekali, sehingga tebakan “sama seperti hari ini” sulit dikalahkan.",
    ),
    method: bi(
      "The final model is a median regression with nine features: how far the price sits from its usual level, how it compares with neighboring provinces, and its latest moves. The forecast is then pulled halfway back toward the current price. I chose the model on 2019–2022 and measured it on 2023–2026, retraining every 20 market days on past data only.",
      "Model akhirnya adalah regresi median dengan sembilan fitur: jarak harga dari level biasanya, posisinya terhadap provinsi tetangga, dan pergerakan terakhirnya. Prediksinya lalu ditarik separuh jalan ke harga saat ini. Saya memilih model pada data 2019–2022 dan mengukurnya pada 2023–2026, dengan pelatihan ulang tiap 20 hari pasar yang hanya memakai data masa lalu.",
    ),
    steps: [
      bi("Set a fair baseline", "Tetapkan pembanding yang adil"),
      bi("Look for patterns before 2023", "Cari pola sebelum 2023"),
      bi("Lock one model", "Kunci satu model"),
      bi("Test on 2023–2026", "Uji pada 2023–2026"),
    ],
    notes: [
      bi(
        "My earlier attempt, XGBoost with 29 features, had a higher average error than the simple guess at 1, 3, and 7 days ahead. Two patterns turned out to matter more than model size: prices drift back toward their usual level, and Riau tends to follow its neighbors.",
        "Percobaan awal saya, XGBoost dengan 29 fitur, punya rata-rata kesalahan lebih besar daripada tebakan sederhana untuk 1, 3, dan 7 hari ke depan. Dua pola ternyata lebih penting daripada ukuran model: harga cenderung kembali ke level biasanya, dan Riau cenderung mengikuti tetangganya.",
      ),
      bi(
        "To check that the neighbors deserved the credit, I ran the same recipe without them. Adding their prices cut the error by a further 2.9% to 3.8% at 3, 7, and 14 days. At 20 days the gain was smaller and not statistically significant.",
        "Untuk memastikan data tetangga memang berperan, saya menjalankan resep yang sama tanpa data itu. Menambahkan harga tetangga memangkas kesalahan 2,9% sampai 3,8% lagi pada 3, 7, dan 14 hari. Pada 20 hari tambahannya lebih kecil dan tidak signifikan secara statistik.",
      ),
    ],
    publicScore: null,
    results: bi(
      "The improvement from 3 to 20 days is statistically significant and appears in every test year. Sudden spikes, like the one in late 2025, still catch the model off guard, and for the next day the simple guess remains unbeaten. Earlier versions were also evaluated on 2023–2026, so the forecast below is the real independent test.",
      "Perbaikan pada 3 sampai 20 hari signifikan secara statistik dan muncul di setiap tahun uji. Lonjakan mendadak, seperti akhir 2025, masih luput dari model, dan untuk satu hari ke depan tebakan sederhana belum terkalahkan. Versi sebelumnya juga pernah dievaluasi pada 2023–2026, jadi prediksi di bawah inilah ujian independen yang sebenarnya.",
    ),
    lesson: bi(
      "New information helped more than a bigger model. A strong, simple baseline also kept me honest: without it, my first model would have looked fine.",
      "Informasi baru lebih membantu daripada model yang lebih besar. Pembanding sederhana yang kuat juga membuat saya jujur: tanpanya, model pertama saya akan terlihat baik-baik saja.",
    ),
    figures: [],
  },
  {
    slug: "gelar-rasa-2026",
    title: bi("Gelar Rasa 2026", "Gelar Rasa 2026"),
    kind: "competition",
    category: bi("Computer vision", "Visi komputer"),
    model: "bottle",
    sign: bi("Gelar Rasa", "Gelar Rasa"),
    modelAlt: bi("3D model of a plastic bottle", "Model 3D botol plastik"),
    highlight: {
      value: bi("0.9236", "0,9236"),
      label: bi("public leaderboard score", "skor papan peringkat publik"),
    },
    topic: bi("Waste image classification", "Klasifikasi citra sampah"),
    summary: bi(
      "Sorting waste into eight categories, from noisy training labels to a pair of specialists for plastic and glass.",
      "Memilah sampah ke delapan kategori, mulai dari pemeriksaan label hingga model spesialis untuk plastik dan kaca.",
    ),
    dataset: bi(
      "The competition supplied 1,920 training images and 480 test images across eight waste categories. Images of similar objects made both label quality and the choice of validation split important.",
      "Kompetisi menyediakan 1.920 gambar latih dan 480 gambar uji untuk delapan kategori sampah. Kemiripan antarobjek membuat kualitas label dan pembagian data validasi penting.",
    ),
    method: bi(
      "I explored visual features from DINOv2, hierarchical clustering, and candidate pseudo-labels to audit noisy groups. The final Hierarchical Cluster Refinement manifest contained 1,691 labeled training images. Each original K48 cluster stayed together in one of four validation folds.",
      "Saya mengeksplorasi fitur visual DINOv2, pengelompokan hierarkis, dan kandidat pseudo-label untuk memeriksa kelompok dengan label meragukan. Manifest akhir Hierarchical Cluster Refinement memuat 1.691 gambar latih berlabel. Setiap kelompok K48 tetap utuh dalam satu dari empat fold.",
    ),
    steps: [
      bi("Audit clusters", "Audit klaster"),
      bi("Group folds", "Bagi per klaster"),
      bi("Align OOF predictions", "Selaraskan prediksi OOF"),
      bi("Blend specialists", "Gabungkan spesialis"),
    ],
    notes: [
      bi(
        "I compared ConvNeXt, fine-tuned DINOv2, and logistic regression on frozen DINOv2 features using 1,655 images with aligned out-of-fold predictions.",
        "Saya membandingkan ConvNeXt, DINOv2 hasil fine-tuning, dan regresi logistik pada fitur DINOv2 beku menggunakan 1.655 gambar dengan prediksi out-of-fold yang selaras.",
      ),
      bi(
        "A single global blend traded plastic errors for glass errors. The final rule mixed 10% DINOv2 into the plastic component and 15% EfficientNetV2-S with logistic regression into glass, then renormalized all eight probabilities.",
        "Satu campuran global memperbaiki kesalahan pada kaca tetapi menambah kesalahan pada plastik. Aturan akhir mencampurkan 10% DINOv2 pada komponen plastik dan 15% EfficientNetV2-S dengan regresi logistik pada kaca, lalu menormalisasi ulang kedelapan probabilitas.",
      ),
    ],
    publicScore: "0.9236",
    scoreLabel: bi("Public leaderboard score", "Skor papan peringkat publik"),
    results: bi(
      "The two specialists changed four of the 480 test predictions. Common-set out-of-fold macro F1 rose from 0.87198 to 0.87689. The paired cluster-bootstrap interval for that difference crossed zero.",
      "Dua spesialis mengubah empat dari 480 prediksi uji. Macro F1 out-of-fold pada sampel yang sama naik dari 0,87198 ke 0,87689. Interval bootstrap berpasangan per klaster untuk selisih tersebut mencakup nol.",
    ),
    lesson: bi(
      "Looking at which classes exchanged errors helped me make a smaller and more interpretable change to the ensemble. Reusing the same folds also put a limit on how confidently I could interpret the gain.",
      "Melihat kelas mana yang saling tertukar membantu saya membuat perubahan kecil yang mudah dijelaskan. Penggunaan fold yang sama berulang kali membatasi keyakinan saya terhadap kenaikan skor.",
    ),
    figures: [],
  },
  {
    slug: "dateraquest-2",
    title: bi("DateraQuest 2.0", "DateraQuest 2.0"),
    kind: "competition",
    category: bi("Machine learning", "Pembelajaran mesin"),
    model: "leaf",
    sign: bi("DateraQuest", "DateraQuest"),
    modelAlt: bi("3D model of a leaf", "Model 3D daun"),
    highlight: {
      value: bi("0.7644", "0,7644"),
      label: bi("public leaderboard Macro F1", "Macro F1 papan peringkat publik"),
    },
    topic: bi(
      "Plant recognition under distribution shift",
      "Pengenalan tanaman pada pergeseran distribusi",
    ),
    summary: bi(
      "Recognizing 30 plant classes at Kebun Raya ITERA when blur, color shifts, and occlusion change the picture.",
      "Mengenali 30 kelas tanaman Kebun Raya ITERA saat warna berubah, gambar kabur, atau objek tertutup.",
    ),
    dataset: bi(
      "The organizers supplied 3,014 training images and 2,010 test images across 30 plant classes. Clean validation images made the task look easier than the public leaderboard suggested.",
      "Panitia menyediakan 3.014 gambar latih dan 2.010 gambar uji untuk 30 kelas tanaman. Validasi pada gambar bersih memberi kesan tugas lebih mudah daripada yang terlihat di papan peringkat publik.",
    ),
    method: bi(
      "I grouped near-duplicates before four-fold validation and trained ResNet50-D from random weights. A labeled holdout with color shifts, blur, compression, and occlusion served as a proxy for the test distribution. Selection and reporting used different corruption seeds.",
      "Saya mengelompokkan gambar yang hampir identik sebelum validasi empat fold dan melatih ResNet50-D dari bobot acak. Data holdout berlabel diberi perubahan warna, blur, kompresi, dan oklusi untuk mendekati distribusi uji. Seed untuk pemilihan dan pelaporan dibedakan.",
    ),
    steps: [
      bi("Group similar images", "Kelompokkan citra"),
      bi("Corrupt holdout", "Simulasikan gangguan"),
      bi("Evaluate candidates", "Evaluasi kandidat"),
      bi("Blend predictions", "Gabungkan prediksi"),
    ],
    notes: [
      bi(
        "The later documented submission combined ResNet50-D model variants and student models trained with pseudo-labels. RootSIFT matching with RANSAC could correct near-duplicates only when confidence and geometric checks passed calibrated thresholds.",
        "Submisi lanjutan menggabungkan varian ResNet50-D dan model student yang dilatih dengan pseudo-label. Pencocokan RootSIFT dengan RANSAC mengoreksi gambar yang hampir identik ketika keyakinan dan kecocokan geometris melewati ambang yang telah dikalibrasi.",
      ),
      bi(
        "I also tested retrieval, test-to-test k-nearest-neighbor smoothing, and repeated self-training. Smoothing and extra self-training rounds failed the holdout criteria and were excluded from the selected pipeline.",
        "Saya juga menguji pencarian citra serupa, penghalusan k-nearest-neighbor antargambar uji, dan self-training berulang. Penghalusan dan putaran tambahan gagal memenuhi kriteria holdout sehingga tidak masuk alur yang dipilih.",
      ),
    ],
    publicScore: "0.7644",
    scoreLabel: bi("Public leaderboard Macro F1", "Macro F1 papan peringkat publik"),
    earlier: ["0.64568", "0.65151", "0.65360", "0.66444"],
    results: bi(
      "My selected submission was a four-student blend. A two-student blend reached 0.7650 on the public board. Only 30% of test images contributed to that metric, so the small difference offered little evidence for choosing between the two.",
      "Submisi yang saya pilih adalah campuran empat student. Campuran dua student mencapai 0,7650 di papan publik. Metrik itu dihitung dari 30% gambar uji sehingga selisih kecil tersebut kurang meyakinkan sebagai dasar pemilihan.",
    ),
    lesson: bi(
      "A realistic validation set changed which experiments looked promising. I learned to set thresholds before checking the public score and to inspect examples where confidence stayed high despite corruption.",
      "Data validasi yang lebih realistis mengubah pilihan eksperimen saya. Saya belajar menetapkan ambang sebelum melihat skor publik dan memeriksa contoh ketika model tetap yakin pada citra yang rusak.",
    ),
    figures: [
      {
        src: "/experiments/datera-public-scores.webp",
        width: 1300,
        height: 546,
        caption: bi(
          "Recorded public Macro F1 over the later experiment series.",
          "Macro F1 publik sepanjang rangkaian eksperimen lanjutan.",
        ),
      },
    ],
  },
  {
    slug: "infest-xii-2026",
    title: bi("INFEST XII 2026", "INFEST XII 2026"),
    kind: "competition",
    category: bi("Deep learning", "Pembelajaran mendalam"),
    model: "script",
    sign: bi("INFEST", "INFEST"),
    modelAlt: bi("The letter nya in Javanese, Balinese, Lontara, and Sundanese script, in 3D", "Huruf nya dalam aksara Jawa, Bali, Lontara, dan Sunda dalam bentuk 3D"),
    topic: bi("Nusantara Script Recognition", "Pengenalan Aksara Nusantara"),
    summary: bi(
      "Studying seven traditional scripts and the image details that help distinguish visually similar writing.",
      "Mempelajari tujuh aksara tradisional dan detail citra yang membedakan tulisan yang tampak serupa.",
    ),
    dataset: bi(
      "The task is to recognize one of seven scripts from an image: Bali, Jawa, Jawi, Lampung, Lontara, Pegon, or Sunda. The images vary in sharpness, foreground coverage, and the amount of writing visible.",
      "Tugasnya adalah mengenali salah satu dari tujuh aksara pada gambar: Bali, Jawa, Jawi, Lampung, Lontara, Pegon, atau Sunda. Ketajaman, luas area tulisan, dan banyaknya teks yang tampak berbeda-beda.",
    ),
    method: bi(
      "The implementation uses Swin-Tiny, EfficientNet-B2, and ConvNeXt-Tiny with 384 × 384 inputs and mixed precision. Stratified five-fold splits preserve class proportions. The evaluation code collects out-of-fold probabilities, computes macro F1, and searches for ensemble weights.",
      "Implementasinya menggunakan Swin-Tiny, EfficientNet-B2, dan ConvNeXt-Tiny dengan masukan 384 × 384 serta mixed precision. Pembagian lima fold terstratifikasi menjaga proporsi kelas. Kode evaluasi mengumpulkan probabilitas out-of-fold, menghitung macro F1, dan mencari bobot ansambel.",
    ),
    steps: [
      bi("Inspect script images", "Periksa citra aksara"),
      bi("Stratify five folds", "Bagi lima fold"),
      bi("Compare encoders", "Bandingkan encoder"),
      bi("Audit errors", "Periksa kesalahan"),
    ],
    notes: [
      bi(
        "I used visual augmentation checks, foreground coverage, and sharpness measurements to inspect what a resize preserves. A crop can make a stroke visible while losing the surrounding word.",
        "Saya memeriksa hasil augmentasi, luas tulisan, dan ketajaman untuk melihat detail yang bertahan setelah resize. Sebuah crop dapat memperjelas goresan sekaligus menghilangkan kata di sekitarnya.",
      ),
      bi(
        "The error-analysis code isolates Pegon and Jawi confusions and compares mistakes shared by the three models. The proposed weighted ensemble uses held-out predictions to test whether the models make complementary errors.",
        "Kode analisis menelusuri kekeliruan antara Pegon dan Jawi serta membandingkan kesalahan yang sama pada ketiga model. Pencarian bobot ansambel memakai prediksi holdout untuk menguji apakah kesalahan antarmodel saling melengkapi.",
      ),
    ],
    publicScore: null,
    results: bi(
      "The saved visual inspections document how scale changes the input. The available training record does not establish a completed five-fold ensemble or a final competition score.",
      "Pemeriksaan visual yang tersimpan menunjukkan bagaimana skala mengubah masukan. Catatan pelatihan yang tersedia belum memastikan penyelesaian ansambel lima fold atau skor akhir kompetisi.",
    ),
    lesson: bi(
      "Looking at the same script at several scales helped me understand why a sharper crop alone can still be ambiguous. I want to compare these visual observations with held-out errors at the class level.",
      "Melihat aksara yang sama pada beberapa skala membantu saya memahami mengapa potongan yang tajam pun bisa ambigu. Saya ingin membandingkan pengamatan visual ini dengan kesalahan holdout per kelas.",
    ),
    figures: [
      {
        src: "/experiments/infest-crop-inspection.webp",
        width: 1800,
        height: 519,
        caption: bi(
          "A Javanese script image and an enlarged detail, from the crop inspection.",
          "Citra aksara Jawa dan pembesaran detail dari pemeriksaan crop.",
        ),
      },
      {
        src: "/experiments/infest-tile-inspection.webp",
        width: 1491,
        height: 985,
        caption: bi(
          "Full image, resized input, and four tiles from the multi-scale inspection.",
          "Gambar utuh, masukan setelah resize, dan empat potongan dari pemeriksaan multiskala.",
        ),
      },
    ],
  },
];
export const skills = [
  {
    area: bi("Programming & tools", "Pemrograman & alat"),
    items: "Python, SQL, Jupyter Notebook, Kaggle",
    project: "chili-price-forecast",
  },
  {
    area: bi("Machine learning", "Pembelajaran mesin"),
    items: "PyTorch, scikit-learn, NumPy, Pandas",
    project: "dateraquest-2",
  },
  {
    area: bi("Forecasting & statistics", "Prediksi & statistika"),
    items: bi(
      "statsmodels, quantile regression, backtesting, significance testing",
      "statsmodels, regresi kuantil, backtesting, uji signifikansi",
    ),
    project: "chili-price-forecast",
  },
  {
    area: bi("Computer vision", "Visi komputer"),
    items: "OpenCV, Pillow, timm, Albumentations",
    project: "infest-xii-2026",
  },
  {
    area: bi("Validation & analysis", "Validasi & analisis"),
    items: bi(
      "Exploratory data analysis, cross-validation, feature extraction, error analysis",
      "Eksplorasi data, validasi silang, ekstraksi fitur, analisis kesalahan",
    ),
    project: "gelar-rasa-2026",
  },
];
export type ArchiveItem = {
  title: Copy;
  kind: Copy;
  detail: Copy;
  url?: string;
  published: boolean;
};
export const archive: ArchiveItem[] = [
  [
    "Digital Image Processing Desktop Application",
    "Aplikasi Desktop Pengolahan Citra",
    "Python, Tkinter, Pillow",
  ],
  [
    "Campus Digital Library System",
    "Sistem Perpustakaan Digital Kampus",
    "Java, Swing",
  ],
  [
    "Kos D’Twins Database System",
    "Sistem Basis Data Kos D’Twins",
    "Oracle SQL",
  ],
  ["MuridGame", "MuridGame", "WordPress, SEO"],
  ["Network Socket Programming", "Pemrograman Socket Jaringan", "Java, TCP/IP"],
  ["Manual Perceptron", "Perceptron Manual", "Microsoft Excel"],
].map(([en, id, tools]) => ({
  title: bi(en, id),
  kind: bi("Unclassified", "Belum diklasifikasikan"),
  detail: bi(tools, tools),
  published: false,
}));
const slash = bi("Slash", "Tebas");
const same = (name: string) => bi(name, name);
/** The browser game: files in public/game, key timings in game-cues.json. */
export const game = {
  title: "Seribu Tebasan",
  url: "/game/index.html?darah=0",
  topic: bi("A 3D action game in the browser", "Game aksi 3D di browser"),
  summary: bi(
    "One warrior against an army, inspired by Sengoku Basara. Take six areas from the beach to the castle tower with four characters, seven elements, and 36 skills.",
    "Satu pendekar melawan satu pasukan, terinspirasi Sengoku Basara. Rebut enam daerah dari pantai sampai menara benteng dengan empat karakter, tujuh elemen, dan 36 jurus.",
  ),
  made: bi(
    "Built with Three.js, custom shaders, and 18 models generated by Python scripts in Blender. I set the concept, directed the design, and tested the play.",
    "Dibuat dengan Three.js, shader sendiri, dan 18 model yang dihasilkan skrip Python di Blender. Saya menentukan konsep, mengarahkan desain, dan menguji permainannya.",
  ),
  play: bi("Play the game", "Mainkan"),
  note: bi(
    "Keyboard, mouse, or touch. The game’s text is in Indonesian.",
    "Bisa dengan keyboard, mouse, atau layar sentuh.",
  ),
  choose: bi("Choose a clip", "Pilih cuplikan"),
  pause: bi("Pause the clip", "Jeda cuplikan"),
  resume: bi("Play the clip", "Putar cuplikan"),
  space: bi("Space", "Spasi"),
  letter: {
    title: bi("One envelope, two calls for help", "Satu amplop, dua panggilan"),
    body: bi("One was written on a battlefield, the other in a chili garden. Will you take it?", "Satu ditulis di medan perang, satu lagi di kebun cabai. Mau kamu terima?"),
    open: bi("Take the letter", "Terima suratnya"),
    later: bi("Keep it for later", "Simpan dulu"),
    next: bi("Next letter", "Surat berikutnya"),
    previous: bi("Previous letter", "Surat sebelumnya"),
    inside: bi("An army is at the gate, and one warrior is not enough without you.", "Satu pasukan sudah di depan gerbang, dan satu pendekar butuh bantuanmu."),
    clip: bi("Trailer with fights, ultimate skills, and the dragon boss.", "Cuplikan pertarungan, jurus pamungkas, dan bos naga."),
    go: bi("See the game", "Lihat gamenya"),
    leaf: bi("Chili leaf check", "Cek daun cabai"),
    leafInside: bi("Leaves are falling in the garden, some healthy and some sick. Can you tell which is which?", "Daun-daun di kebun berguguran, ada yang sehat dan ada yang sakit. Bisa membedakannya?"),
    leafGo: bi("Check a leaf", "Cek daunnya"),
    close: bi("Close", "Tutup"),
  },
  clips: [
    {
      id: "ren",
      sprite: "ren",
      name: same("Ren"),
      alt: bi("Ren fights a crowd with a burning sword.", "Ren melawan kerumunan dengan pedang api."),
      keys: [["J", slash], ["Q", same("Iai Penembus")], ["E", same("Sabit Elemen")], ["R", same("Seribu Tebasan")]],
    },
    {
      id: "sayu",
      sprite: "sayu",
      name: same("Sayu"),
      alt: bi("Sayu strikes a crowd with two lightning blades.", "Sayu menyerang kerumunan dengan dua pedang petir."),
      keys: [["J", slash], ["Q", same("Tarian Bilah")], ["E", same("Bilah Mengorbit")], ["R", same("Benang Maut")]],
    },
    {
      id: "gao",
      sprite: "gao",
      name: same("Gao"),
      alt: bi("Gao calls a water dragon with his spear.", "Gao memanggil naga air dengan tombaknya."),
      keys: [["J", slash], ["Q", same("Tusukan Naga")], ["E", same("Tombak Tertancap")], ["R", same("Naga Langit")]],
    },
    {
      id: "goro",
      sprite: "goro",
      name: same("Goro"),
      alt: bi("Goro breaks the ground with a giant hammer.", "Goro memecah tanah dengan palu raksasa."),
      keys: [["J", bi("Smash", "Hantam")], ["Q", same("Retakan Bumi")], ["E", same("Putaran Raksasa")], ["R", same("Palu Penghakiman")]],
    },
    {
      id: "benteng",
      sprite: "kroco",
      name: bi("Village raid", "Rebut desa"),
      alt: bi("Ren clears soldiers from a burning village.", "Ren mengusir prajurit dari desa yang terbakar."),
      keys: [["J", slash], ["K", bi("Heavy slash", "Tebasan berat")], ["Q", same("Iai Penembus")], ["E", same("Sabit Elemen")]],
    },
    {
      id: "naga",
      sprite: "naga",
      name: bi("Dragon boss", "Bos naga"),
      alt: bi("Ren duels the Black Dragon King.", "Ren berduel dengan Raja Naga Hitam."),
      keys: [["J", slash], ["Space", bi("Dodge", "Mengelak")], ["Q", same("Iai Penembus")], ["E", same("Sabit Elemen")]],
    },
  ] as { id: string; sprite: string; name: Copy; alt: Copy; keys: [string, Copy][] }[],
};
export const achievementTypes = {
  competition: bi("Competitions", "Kompetisi"),
  certificate: bi("Certifications", "Sertifikasi"),
  course: bi("Courses", "Kursus"),
  academic: bi("Academic", "Akademik"),
};
export type Achievement = {
  date: string;
  title: Copy;
  issuer: string;
  type: keyof typeof achievementTypes;
  url?: string;
};
export const achievements: Achievement[] = [];
