// State aplikasi
let state = {
  soalIndex: 0,
  skor: 0,
  jumlahBenar: 0,
  jedaId: null,
  maxSkor: 0,
  timerId: null,
  waktuTersisa: 30,
  soalAktif: null,
  sedangPeriksa: false,
};

// Referensi elemen layar
const screens = {
  menu: document.getElementById("screen-menu"),
  materi: document.getElementById("screen-materi"),
  cara: document.getElementById("screen-cara"),
  game: document.getElementById("screen-game"),
  hasil: document.getElementById("screen-hasil"),
};

// Referensi elemen UI
const el = {
  soalNum: document.getElementById("soal-num"),
  soalTotal: document.getElementById("soal-total"),
  timer: document.getElementById("timer"),
  skor: document.getElementById("skor"),
  progressFill: document.getElementById("progress-fill"),
  bankKata: document.getElementById("bank-kata"),
  areaJawaban: document.getElementById("area-jawaban"),
  feedback: document.getElementById("feedback"),
  hasilSkor: document.getElementById("hasil-skor"),
  hasilMax: document.getElementById("hasil-max"),
  bintang: document.getElementById("bintang"),
  hasilPesan: document.getElementById("hasil-pesan"),
  hasilBenar: document.getElementById("hasil-benar"),
  hasilTotal: document.getElementById("hasil-total"),
  highscoreValue: document.getElementById("highscore-value"),
};

// ==========================================
// SISTEM AUDIO GAME (WEB AUDIO API)
// ==========================================
let audioCtx;

function initAudio() {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  }
}

// 1. Suara jika kata belum lengkap (Peringatan)
function playSoundIncomplete() {
  initAudio();
  if (audioCtx.state === 'suspended') audioCtx.resume();
  
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.connect(gain);
  gain.connect(audioCtx.destination);
  
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(400, audioCtx.currentTime);
  gain.gain.setValueAtTime(0.1, audioCtx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.15);
  
  osc.start();
  osc.stop(audioCtx.currentTime + 0.15);

  setTimeout(() => {
    const osc2 = audioCtx.createOscillator();
    const gain2 = audioCtx.createGain();
    osc2.connect(gain2);
    gain2.connect(audioCtx.destination);
    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(400, audioCtx.currentTime);
    gain2.gain.setValueAtTime(0.1, audioCtx.currentTime);
    gain2.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.15);
    osc2.start();
    osc2.stop(audioCtx.currentTime + 0.15);
  }, 200);
}

// 2. Suara jika jawaban salah
function playSoundWrong() {
  initAudio();
  if (audioCtx.state === 'suspended') audioCtx.resume();
  
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.connect(gain);
  gain.connect(audioCtx.destination);
  
  osc.type = 'sawtooth';
  osc.frequency.setValueAtTime(300, audioCtx.currentTime);
  osc.frequency.exponentialRampToValueAtTime(100, audioCtx.currentTime + 0.4);
  
  gain.gain.setValueAtTime(0.15, audioCtx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.4);
  
  osc.start();
  osc.stop(audioCtx.currentTime + 0.4);
}

// 3. Suara jika jawaban benar
function playSoundCorrect() {
  initAudio();
  if (audioCtx.state === 'suspended') audioCtx.resume();
  
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.connect(gain);
  gain.connect(audioCtx.destination);
  
  osc.type = 'sine';
  osc.frequency.setValueAtTime(600, audioCtx.currentTime);
  osc.frequency.setValueAtTime(800, audioCtx.currentTime + 0.1);
  
  gain.gain.setValueAtTime(0.15, audioCtx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.3);
  
  osc.start();
  osc.stop(audioCtx.currentTime + 0.3);
}

// 4. Suara saat selesai bermain (Fanfare)
function playSoundFinish() {
  initAudio();
  if (audioCtx.state === 'suspended') audioCtx.resume();
  
  const notes = [523.25, 659.25, 783.99, 1046.50]; // Nada C5, E5, G5, C6
  notes.forEach((freq, index) => {
    setTimeout(() => {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      
      osc.type = 'square';
      osc.frequency.value = freq;
      
      gain.gain.setValueAtTime(0.1, audioCtx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.3);
      
      osc.start();
      osc.stop(audioCtx.currentTime + 0.3);
    }, index * 150);
  });
}
// ==========================================


// Tampilkan layar
function showScreen(name) {
  // Hentikan narasi audio saat keluar dari layar materi
  if (name !== "materi" && typeof hentikanNarasi === "function") {
    hentikanNarasi();
  }

  // FITUR BARU: Hentikan paksa video YouTube dengan mereset URL iframe-nya
  if (name !== "materi") {
    const videoIframe = document.getElementById("youtube-video");
    if (videoIframe) {
      // Trik reset: Mengubah src ke dirinya sendiri akan mematikan video secara instan
      videoIframe.src = videoIframe.src; 
    }
  }

  Object.values(screens).forEach((s) => s.classList.remove("active"));
  screens[name].classList.add("active");
}

// Acak array
function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// Muat skor tertinggi
function loadHighscore() {
  const hs = localStorage.getItem("susunkata_highscore") || 0;
  el.highscoreValue.textContent = hs;
}

// Tampilkan feedback
function feedback(msg, tipe) {
  el.feedback.textContent = msg;
  el.feedback.className = `feedback ${tipe || ""}`;
}

// Bersihkan feedback
function clearFeedback() {
  el.feedback.textContent = "";
  el.feedback.className = "feedback";
}

// Mulai permainan
function mulaiPermainan() {
  initAudio(); // Aktifkan audio context pada interaksi pertama user
  state.soalIndex = 0;
  clearTimeout(state.jedaId);
  state.skor = 0;
  state.jumlahBenar = 0;
  state.maxSkor = daftarSoal.length * 130; // 100 poin + bonus waktu maksimal 30
  state.sedangPeriksa = false;

  el.soalTotal.textContent = daftarSoal.length;
  el.skor.textContent = "0";
  clearFeedback();

  showScreen("game");
  muatSoal();
}

// Muat soal
function muatSoal() {
  clearInterval(state.timerId);
  state.waktuTersisa = 30;
  state.sedangPeriksa = false;
  tampilkanWaktu();
  clearFeedback();

  const soal = daftarSoal[state.soalIndex];
  state.soalAktif = soal;

  el.soalNum.textContent = state.soalIndex + 1;
  el.progressFill.style.width = `${(state.soalIndex / daftarSoal.length) * 100}%`;

  el.bankKata.querySelectorAll(".kata").forEach((k) => k.remove());
  el.areaJawaban.querySelectorAll(".kata").forEach((k) => k.remove());

  const kataArray = shuffle(soal.kalimatBenar.split(" "));
  kataArray.forEach((kata) => {
    const chip = buatChipKata(kata);
    el.bankKata.appendChild(chip);
  });

  startTimer();
}

// Buat chip kata
function buatChipKata(kata) {
  const chip = document.createElement("div");
  chip.className = "kata";
  chip.dataset.kata = kata;
  chip.textContent = kata;
  chip.addEventListener("click", () => pindahKata(chip));
  return chip;
}

// Pindah kata saat diklik
function pindahKata(chip) {
  if (state.sedangPeriksa) return;

  // Hapus class sementara jika user berinteraksi
  chip.classList.remove("benar", "salah");

  const parent = chip.parentElement;

  if (parent === el.bankKata) {
    el.areaJawaban.appendChild(chip);
    clearFeedback();
  } else if (parent === el.areaJawaban) {
    el.bankKata.appendChild(chip);
    clearFeedback();
  }
}

// Tampilkan waktu, merah jika sisa 10 detik atau kurang
function tampilkanWaktu() {
  el.timer.textContent = state.waktuTersisa;
  el.timer.parentElement.classList.toggle("hampir-habis", state.waktuTersisa <= 10);
}

// Pindah ke soal berikutnya setelah jeda
function lanjutSetelah(ms) {
  clearTimeout(state.jedaId);
  state.jedaId = setTimeout(nextSoal, ms);
}

// Mulai timer
function startTimer() {
  state.timerId = setInterval(() => {
    state.waktuTersisa--;
    tampilkanWaktu();
    if (state.waktuTersisa <= 0) {
      clearInterval(state.timerId);
      state.sedangPeriksa = true;
      feedback("Waktu habis! Lanjut soal berikutnya.", "salah");
      playSoundWrong(); // Bunyi waktu habis
      lanjutSetelah(1500);
    }
  }, 1000);
}

// Periksa jawaban
function periksaJawaban() {
  if (state.sedangPeriksa) return;
  state.sedangPeriksa = true;
  clearInterval(state.timerId);

  const kataDiJawaban = [...el.areaJawaban.querySelectorAll(".kata")];
  const kataDiBank = [...el.bankKata.querySelectorAll(".kata")];
  const kataBenarArray = state.soalAktif.kalimatBenar.split(" ");

  // Validasi: masih ada kata di bank?
  if (kataDiBank.length > 0) {
    feedback(`Masih ada ${kataDiBank.length} kata di Bank Kata. Pindahkan semua dulu!`, "info");
    playSoundIncomplete(); // AUDIO: Belum diisi lengkap
    state.sedangPeriksa = false;
    startTimer();
    return;
  }

  // Validasi: area jawaban kosong?
  if (kataDiJawaban.length === 0) {
    feedback("Kamu belum menyusun kata apa pun!", "info");
    playSoundIncomplete(); // AUDIO: Belum diisi lengkap
    state.sedangPeriksa = false;
    startTimer();
    return;
  }

  // Validasi: jumlah kata di jawaban harus sesuai
  if (kataDiJawaban.length !== kataBenarArray.length) {
    feedback(`Jumlah kata belum sesuai. Target ${kataBenarArray.length} kata, saat ini ${kataDiJawaban.length}.`, "info");
    playSoundIncomplete(); // AUDIO: Belum diisi lengkap
    state.sedangPeriksa = false;
    startTimer();
    return;
  }

  // Cek apakah semua kata sudah di posisi benar
  let jumlahBenar = 0;
  kataDiJawaban.forEach((k, i) => {
    k.classList.remove("benar", "salah");
    if (k.dataset.kata === kataBenarArray[i]) {
      k.classList.add("benar");
      jumlahBenar++;
    } else {
      k.classList.add("salah");
    }
  });

  // Jika semua benar
  if (jumlahBenar === kataBenarArray.length) {
    const bonusWaktu = state.waktuTersisa;
    const skorDidapat = 100 + bonusWaktu;
    state.skor += skorDidapat;
    state.jumlahBenar++;
    el.skor.textContent = state.skor;

    feedback(`Benar! +${skorDidapat} poin (bonus waktu +${bonusWaktu})`, "benar");
    playSoundCorrect(); // AUDIO: Jawaban Benar

    lanjutSetelah(1800);
    return;
  }

  // JIKA SALAH: tampilkan warna, lalu lanjut ke soal berikutnya
  feedback(`Salah! ${jumlahBenar} dari ${kataBenarArray.length} kata di posisi benar.`, "salah");
  playSoundWrong(); // AUDIO: Jawaban Salah
  lanjutSetelah(2000);
}

// Ulangi soal (reset total)
function ulangiSoal() {
  if (state.sedangPeriksa) return;

  clearInterval(state.timerId);
  state.sedangPeriksa = false;
  state.waktuTersisa = 30;
  tampilkanWaktu();
  clearFeedback();

  // Kembalikan semua kata ke bank kata, hapus tanda benar/salah
  el.areaJawaban.querySelectorAll(".kata").forEach((k) => {
    k.classList.remove("benar", "salah");
    el.bankKata.appendChild(k);
  });

  el.bankKata.querySelectorAll(".kata").forEach((k) => {
    k.classList.remove("benar", "salah");
  });

  // Acak ulang
  const chips = [...el.bankKata.querySelectorAll(".kata")];
  shuffle(chips).forEach((chip) => el.bankKata.appendChild(chip));

  feedback("Soal diulang dari awal.", "info");
  setTimeout(clearFeedback, 1200);
  startTimer();
}

// Lanjut ke soal berikutnya
function nextSoal() {
  state.soalIndex++;
  if (state.soalIndex >= daftarSoal.length) {
    selesaiPermainan();
  } else {
    muatSoal();
  }
}

// Selesai permainan
function selesaiPermainan() {
  clearInterval(state.timerId);
  el.progressFill.style.width = "100%";

  el.hasilSkor.textContent = state.skor;
  el.hasilMax.textContent = state.maxSkor;

  el.hasilBenar.textContent = state.jumlahBenar;
  el.hasilTotal.textContent = daftarSoal.length;

  // Bintang dihitung dari jumlah soal yang benar
  const persen = state.jumlahBenar / daftarSoal.length;
  let bintang = "★";
  let pesan = "Terus berlatih ya!";
  if (persen >= 0.4) {
    bintang = "★★";
    pesan = "Bagus, terus tingkatkan!";
  }
  if (persen >= 0.7) {
    bintang = "★★★";
    pesan = "Hebat! Kamu sudah paham.";
  }
  if (persen >= 0.9) {
    bintang = "★★★★";
    pesan = "Luar biasa! Hampir sempurna!";
  }

  el.bintang.textContent = bintang;
  el.hasilPesan.textContent = pesan;

  const hs = parseInt(localStorage.getItem("susunkata_highscore") || 0);
  if (state.skor > hs) {
    localStorage.setItem("susunkata_highscore", state.skor);
  }
  loadHighscore();

  showScreen("hasil");
  playSoundFinish();
}

// Keluar ke menu
function keluarKeMenu() {
  const konfirmasi = confirm("Yakin mau keluar ke Menu Utama?\nProgres permainan akan hilang.");
  if (!konfirmasi) return;

  clearInterval(state.timerId);
  clearTimeout(state.jedaId);
  state.sedangPeriksa = false;
  loadHighscore();
  showScreen("menu");
}

// ==========================================
// NARASI AUDIO MATERI (WEB SPEECH API)
// ==========================================
const dukungSuara = "speechSynthesis" in window && "SpeechSynthesisUtterance" in window;

const narasi = {
  status: "idle", // idle | playing | paused
  antrean: [],
  idxItem: 0,
  idxKalimat: 0,
  token: 0,
  rate: 0.95,
  suara: null,
  utterance: null, // disimpan agar tidak dibersihkan browser sebelum selesai
  modeSatu: false,
};

const teksStatusAwal = "Tekan Putar Narasi untuk mendengarkan penjelasan materi.";

// Pilih suara Bahasa Indonesia bila tersedia di perangkat
function pilihSuara() {
  if (!dukungSuara) return;
  const daftar = speechSynthesis.getVoices();
  const norm = (v) => v.lang.toLowerCase().replace("_", "-");
  narasi.suara =
    daftar.find((v) => norm(v) === "id-id") ||
    daftar.find((v) => norm(v).startsWith("id")) ||
    null;
}

// Pecah teks menjadi kalimat pendek (lebih stabil di Chrome/Android)
function pecahKalimat(teks) {
  return teks.match(/[^.?!]+[.?!]?/g).map((k) => k.trim()).filter(Boolean);
}

function susunAntrean(idList) {
  const sumber = idList
    ? narasiMateri.filter((n) => idList.includes(n.id))
    : narasiMateri;
  return sumber.map((n) => ({
    kartu: n.kartu,
    judul: n.judul,
    kalimat: pecahKalimat(n.teks),
  }));
}

function setStatusNarasi(teks) {
  document.getElementById("narasi-status").textContent = teks;
}

function sorotKartu(kartuId) {
  document.querySelectorAll(".materi-card.sedang-dibaca").forEach((k) => k.classList.remove("sedang-dibaca"));
  if (!kartuId) return;
  const kartu = document.getElementById(kartuId);
  if (!kartu) return;
  kartu.classList.add("sedang-dibaca");

  const wadah = document.querySelector(".materi-container");
  const geser = kartu.getBoundingClientRect().top - wadah.getBoundingClientRect().top - 8;
  wadah.scrollTo({ top: wadah.scrollTop + geser, behavior: "smooth" });
}

function perbaruiTombolNarasi() {
  const putar = document.getElementById("btn-narasi-putar");
  const stop = document.getElementById("btn-narasi-stop");
  putar.textContent =
    narasi.status === "playing" ? "\u275A\u275A Jeda" :
    narasi.status === "paused" ? "\u25B6 Lanjutkan" :
    "\u25B6 Putar Narasi";
  stop.disabled = narasi.status === "idle";

  const kartuAktif = narasi.modeSatu && narasi.status !== "idle" && narasi.antrean[0]
    ? narasi.antrean[0].kartu
    : null;
  document.querySelectorAll(".btn-dengar").forEach((b) => {
    const aktif = b.dataset.kartu === kartuAktif;
    b.classList.toggle("aktif", aktif);
    b.innerHTML = aktif ? "&#9632; Stop" : "&#9654; Dengar";
  });
}

// Kirim perintah jeda ke video YouTube agar tidak bertabrakan dengan narasi
function jedaVideoYoutube() {
  const iframe = document.getElementById("youtube-video");
  if (!iframe || !iframe.contentWindow) return;
  try {
    iframe.contentWindow.postMessage(
      JSON.stringify({ event: "command", func: "pauseVideo", args: [] }),
      "*"
    );
  } catch (e) {
    /* abaikan */
  }
}

function bacaSekarang() {
  const item = narasi.antrean[narasi.idxItem];
  if (!item) {
    selesaiNarasi();
    return;
  }

  const token = ++narasi.token;
  if (narasi.idxKalimat === 0) {
    sorotKartu(item.kartu);
    setStatusNarasi(`Sedang membaca: ${item.judul}`);
  }

  const u = new SpeechSynthesisUtterance(item.kalimat[narasi.idxKalimat]);
  u.lang = "id-ID";
  if (narasi.suara) u.voice = narasi.suara;
  u.rate = narasi.rate;
  u.pitch = 1;

  u.onend = () => {
    if (token !== narasi.token || narasi.status !== "playing") return;
    narasi.idxKalimat++;
    if (narasi.idxKalimat >= item.kalimat.length) {
      narasi.idxItem++;
      narasi.idxKalimat = 0;
    }
    bacaSekarang();
  };

  u.onerror = (e) => {
    if (token !== narasi.token) return;
    if (e.error === "canceled" || e.error === "interrupted") return;
    hentikanNarasi();
    setStatusNarasi("Narasi audio tidak bisa diputar di perangkat ini. Silakan baca materinya langsung.");
  };

  narasi.utterance = u;
  speechSynthesis.speak(u);
}

function mulaiNarasi(idList) {
  if (!dukungSuara) return;
  speechSynthesis.cancel();
  jedaVideoYoutube();

  narasi.antrean = susunAntrean(idList);
  narasi.modeSatu = Array.isArray(idList) && idList.length === 1;
  narasi.idxItem = 0;
  narasi.idxKalimat = 0;
  narasi.status = "playing";
  perbaruiTombolNarasi();

  // Jeda singkat setelah cancel() agar tidak ada suara yang terlewat
  setTimeout(bacaSekarang, 80);
}

function jedaNarasi() {
  if (narasi.status !== "playing") return;
  narasi.status = "paused";
  narasi.token++;
  speechSynthesis.cancel();
  setStatusNarasi("Narasi dijeda. Tekan Lanjutkan untuk meneruskan.");
  perbaruiTombolNarasi();
}

function lanjutNarasi() {
  if (narasi.status !== "paused") return;
  narasi.status = "playing";
  perbaruiTombolNarasi();
  setTimeout(bacaSekarang, 80);
}

function selesaiNarasi() {
  const adaMateri = !narasi.modeSatu;
  hentikanNarasi();
  setStatusNarasi(adaMateri
    ? "Narasi selesai. Siap berlatih? Tekan Mulai Latihan Soal."
    : "Selesai. Tekan Dengar lagi untuk mengulang bagian ini.");
}

function hentikanNarasi() {
  if (!dukungSuara) return;
  narasi.token++;
  speechSynthesis.cancel();
  narasi.status = "idle";
  narasi.antrean = [];
  narasi.idxItem = 0;
  narasi.idxKalimat = 0;
  narasi.modeSatu = false;
  sorotKartu(null);
  setStatusNarasi(teksStatusAwal);
  perbaruiTombolNarasi();
}

function bindNarasi() {
  const putar = document.getElementById("btn-narasi-putar");
  const stop = document.getElementById("btn-narasi-stop");
  const kecepatan = document.getElementById("narasi-kecepatan");

  if (!dukungSuara) {
    putar.disabled = true;
    stop.disabled = true;
    document.querySelectorAll(".btn-dengar").forEach((b) => (b.style.display = "none"));
    setStatusNarasi("Browser ini belum mendukung narasi audio. Coba buka lewat Chrome, Edge, atau Safari terbaru.");
    return;
  }

  pilihSuara();
  speechSynthesis.addEventListener("voiceschanged", pilihSuara);
  window.addEventListener("pagehide", () => speechSynthesis.cancel());

  putar.addEventListener("click", () => {
    if (narasi.status === "idle") mulaiNarasi(null);
    else if (narasi.status === "playing") jedaNarasi();
    else lanjutNarasi();
  });

  stop.addEventListener("click", hentikanNarasi);

  kecepatan.addEventListener("change", () => {
    narasi.rate = parseFloat(kecepatan.value);
  });

  document.querySelectorAll(".btn-dengar").forEach((b) => {
    b.addEventListener("click", () => {
      const kartuId = b.dataset.kartu;
      const item = narasiMateri.find((n) => n.kartu === kartuId);
      if (!item) return;
      const sedangDibaca = narasi.modeSatu && narasi.status !== "idle" && narasi.antrean[0] && narasi.antrean[0].kartu === kartuId;
      if (sedangDibaca) hentikanNarasi();
      else mulaiNarasi([item.id]);
    });
  });

  perbaruiTombolNarasi();
}

// Event listener
function bindEvents() {
  document.getElementById("btn-materi").addEventListener("click", () => showScreen("materi"));
  document.getElementById("btn-mulai").addEventListener("click", mulaiPermainan);
  document.getElementById("btn-cara").addEventListener("click", () => showScreen("cara"));
  document.getElementById("btn-kembali-cara").addEventListener("click", () => showScreen("menu"));
  document.getElementById("btn-kembali-materi").addEventListener("click", () => showScreen("menu"));
  document.getElementById("btn-mulai-dari-materi").addEventListener("click", mulaiPermainan);
  document.getElementById("btn-periksa").addEventListener("click", periksaJawaban);
  document.getElementById("btn-ulangi").addEventListener("click", ulangiSoal);
  document.getElementById("btn-lewati").addEventListener("click", () => {
    if (state.sedangPeriksa) return;
    state.sedangPeriksa = true;
    clearInterval(state.timerId);
    feedback("Soal dilewati.", "info");
    lanjutSetelah(800);
  });
  document.getElementById("btn-menu-game").addEventListener("click", keluarKeMenu);
  document.getElementById("btn-main-lagi").addEventListener("click", mulaiPermainan);
  document.getElementById("btn-menu-utama").addEventListener("click", () => {
    loadHighscore();
    showScreen("menu");
  });
}

// Inisialisasi
document.addEventListener("DOMContentLoaded", () => {
  bindEvents();
  bindNarasi();
  loadHighscore();
  showScreen("menu");
});
