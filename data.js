// Daftar soal
const daftarSoal = [
  { id: 1, kalimatBenar: "aku membaca buku di perpustakaan kampus" },
  { id: 2, kalimatBenar: "temanku mengikuti rapat organisasi setiap hari senin" },
  { id: 3, kalimatBenar: "kucing itu memakan ikan di kantin" },
  { id: 4, kalimatBenar: "kami mengerjakan tugas komputer di laboratorium" },
  { id: 5, kalimatBenar: "aku membeli makanan ringan di toko dekat kampus" },
  { id: 6, kalimatBenar: "mahasiswa membersihkan sampah di taman kampus" },
  { id: 7, kalimatBenar: "petugas menyiram tanaman di halaman fakultas" },
  { id: 8, kalimatBenar: "dosen mengajar mahasiswa di ruang kelas" },
];

// Naskah narasi audio untuk Materi Pembelajaran.
// kartu: id elemen kartu yang disorot saat dibacakan (null = tanpa sorotan).
// Tulis dengan kalimat pendek dan akhiri dengan tanda titik agar suara terdengar alami.
const narasiMateri = [
  {
    id: "intro",
    kartu: null,
    judul: "Pengantar",
    teks: "Halo! Selamat datang di materi pembelajaran Susun Kata. Di sini kamu akan belajar menyusun kata menjadi kalimat yang benar. Dengarkan penjelasannya, lalu praktikkan di permainan.",
  },
  {
    id: "kalimat",
    kartu: "card-kalimat",
    judul: "Apa Itu Kalimat?",
    teks: "Pertama, apa itu kalimat? Kalimat adalah rangkaian kata yang disusun teratur untuk menyampaikan pikiran atau perasaan secara lengkap. Kalau urutan katanya tepat, pembaca langsung paham maksudnya. Kalau urutannya acak, maknanya bisa membingungkan. Coba bandingkan. Susunan yang salah: buku di membaca aku perpustakaan. Susunan yang benar: aku membaca buku di perpustakaan. Perlu diingat, di dalam permainan semua kalimat ditulis tanpa huruf kapital dan tanpa tanda baca, supaya kamu fokus pada urutan katanya.",
  },
  {
    id: "spok",
    kartu: "card-spok",
    judul: "Unsur Kalimat: SPOK",
    teks: "Kedua, unsur kalimat. Agar urutan kata tepat, kenali dulu empat unsur utama yang disingkat es, pe, o, ka. Subjek adalah pelaku atau hal yang dibicarakan. Ia menjawab pertanyaan, siapa atau apa. Predikat adalah tindakan atau keadaan subjek. Ia menjawab pertanyaan, melakukan apa. Objek adalah sasaran dari tindakan. Ia menjawab pertanyaan, apa yang dikenai tindakan. Keterangan adalah informasi tambahan seperti tempat, waktu, atau cara. Ia menjawab pertanyaan, di mana, kapan, atau bagaimana.",
  },
  {
    id: "urutan",
    kartu: "card-urutan",
    judul: "Aturan Urutan",
    teks: "Ketiga, aturan urutan. Dalam bahasa Indonesia, urutan yang paling umum adalah subjek, lalu predikat, lalu objek, lalu keterangan. Yang wajib ada hanyalah subjek dan predikat. Objek dan keterangan boleh tidak ada, tergantung isi kalimatnya. Contohnya, kalimat: adik tidur. Kalimat itu sudah lengkap hanya dengan subjek dan predikat.",
  },
  {
    id: "contoh-lengkap",
    kartu: "card-contoh-lengkap",
    judul: "Contoh Kalimat Lengkap",
    teks: "Sekarang kita lihat contoh kalimat lengkap. Ayah membaca koran di teras. Siapa yang membaca? Ayah. Itu subjek. Melakukan apa? Membaca. Itu predikat. Apa yang dibaca? Koran. Itu objek. Di mana? Di teras. Itu keterangan.",
  },
  {
    id: "tips",
    kartu: "card-tips",
    judul: "Tips Menyusun Kalimat",
    teks: "Keempat, tips menyusun kalimat. Satu, cari dulu subjeknya. Siapa pelakunya? Letakkan di awal. Dua, cari predikat, yaitu kata kerja yang menunjukkan kegiatan. Letakkan setelah subjek. Tiga, cari objek jika ada, yaitu benda yang dikenai kegiatan. Letakkan setelah predikat. Empat, tambahkan keterangan di bagian akhir. Biasanya diawali kata seperti di, ke, pada, atau setiap. Lima, baca ulang kalimatnya. Kalau terdengar janggal, periksa lagi urutannya.",
  },
  {
    id: "latihan",
    kartu: "card-latihan",
    judul: "Contoh Latihan",
    teks: "Terakhir, contoh latihan. Kata acaknya adalah: ke, ibu, pergi, pasar. Jawabannya: ibu pergi ke pasar. Ibu adalah subjek. Pergi adalah predikat. Ke pasar adalah keterangan. Kalimat ini tidak punya objek, tetapi tetap benar karena subjek dan predikatnya sudah ada.",
  },
  {
    id: "penutup",
    kartu: null,
    judul: "Penutup",
    teks: "Sudah paham? Sekarang saatnya berlatih. Tekan tombol Mulai Latihan Soal. Selamat bermain!",
  },
];
