// Penyimpanan progres di perangkat (localStorage). Data hanya ada di HP/laptop siswa.
// Semua akses dibungkus try/catch: aplikasi tetap jalan walau penyimpanan diblokir.

const KUNCI = 'ulfaline:v1';
const LEVEL = ['dasar', 'menengah', 'tantangan'];
export const AMBANG_KUASAI = 80;
/** Poin untuk setiap kegiatan belajar (dipakai untuk level). */
export const POIN = { materi: 30, pemanasan: 20, soalBenar: 10, sesi: 10, kuasai: 50, pos: 25 };

function awal() {
  return {
    versi: 1,
    profil: null,
    pengaturan: { teks: 'normal', gerak: 'normal', tema: 'otomatis', suara: 'nyala', musik: 'nyala' },
    prasyarat: null,
    petualangan: { pembuka: false, pos: {}, titik: 0 },
    teman: 'jeruk',
    gantiTeman: false,
    xp: 0,
    harian: [],
    lencana: [],
    topik: {},
    latihan: {},
    literasi: {},
    sesi: [],
  };
}

// `data` dimuat di akhir berkas, setelah semua konstanta (POIN, LENCANA, GELAR) siap.
function muat() {
  try {
    const mentah = localStorage.getItem(KUNCI);
    if (!mentah) return awal();
    const d = JSON.parse(mentah);
    const a = awal();
    const hasil = { ...a, ...d, pengaturan: { ...a.pengaturan, ...d.pengaturan }, petualangan: { ...a.petualangan, ...d.petualangan } };
    // Pengguna lama (sebelum ada poin): beri poin awal dari progres yang sudah ada.
    if (d.xp === undefined) hasil.xp = xpDariProgres(hasil);
    if (d.lencana === undefined) hasil.lencana = lencanaDidapat(hasil);
    return hasil;
  } catch {
    return awal();
  }
}

function tulis() {
  try { localStorage.setItem(KUNCI, JSON.stringify(data)); } catch { /* penyimpanan penuh/diblokir */ }
}

export const ambil = () => data;

export function setProfil(profil) { data.profil = profil; tulis(); }

export function setPengaturan(ubah) {
  data.pengaturan = { ...data.pengaturan, ...ubah };
  tulis();
  terapkanPengaturan();
}

export function terapkanPengaturan() {
  const r = document.documentElement;
  const p = data.pengaturan;
  r.dataset.teks = p.teks;
  r.dataset.gerak = p.gerak;
  if (p.tema === 'otomatis') delete r.dataset.tema; else r.dataset.tema = p.tema;
}

export const gerakDikurangi = () =>
  data.pengaturan.gerak === 'kurang' || window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export function catatKartu(idTopik, indeks, total) {
  const t = data.topik[idTopik] || { kartu: 0, dipelajari: false };
  const baruSelesai = indeks >= total - 1 && !t.dipelajari;
  t.kartu = indeks;
  if (indeks >= total - 1) t.dipelajari = true;
  data.topik[idTopik] = t;
  if (baruSelesai) beriPoin(POIN.materi, 'Materi selesai');
  else tulis();
}

export function catatPrasyarat(hasil) {
  const pertama = !data.prasyarat;
  data.prasyarat = hasil;
  beriPoin(pertama ? POIN.pemanasan + Math.round(hasil.skor / 10) : Math.round(hasil.skor / 20), 'Pemanasan selesai');
}

function catatSesi(sesi) {
  data.sesi.unshift({ waktu: Date.now(), ...sesi });
  data.sesi = data.sesi.slice(0, 100);
}

export function catatLatihan(topik, level, ringkasan) {
  const kunci = `${topik}-${level}`;
  const l = data.latihan[kunci] || { terbaik: 0, dikuasai: false, kali: 0 };
  l.terbaik = Math.max(l.terbaik, ringkasan.skor);
  l.kali += 1;
  const baruDikuasai = ringkasan.skor >= AMBANG_KUASAI && !l.dikuasai;
  if (ringkasan.skor >= AMBANG_KUASAI) l.dikuasai = true;
  data.latihan[kunci] = l;
  catatSesi({ jenis: 'latihan', topik, level, ...ringkasan });
  beriPoin(ringkasan.benar * POIN.soalBenar + POIN.sesi + (baruDikuasai ? POIN.kuasai : 0), baruDikuasai ? 'Level dikuasai' : 'Latihan selesai');
  return l;
}

export function catatLiterasi(id, ringkasan) {
  const l = data.literasi[id] || { terbaik: 0, kali: 0 };
  l.terbaik = Math.max(l.terbaik, ringkasan.skor);
  l.kali += 1;
  data.literasi[id] = l;
  catatSesi({ jenis: 'literasi', topik: id, ...ringkasan });
  beriPoin(POIN.sesi + Math.round(ringkasan.skor / 5), 'Misi literasi selesai');
}

// ------------------------------------------------------------ petualangan
export const petualangan = () => data.petualangan;

export function setPembukaDilihat() { data.petualangan.pembuka = true; tulis(); }

/** Simpan hasil sebuah pos; skor per indikator diambil yang terbaik. */
export function catatPos(id, hasil) {
  const lama = data.petualangan.pos[id];
  const skor = { ...hasil.skor };
  if (lama) for (const [k, v] of Object.entries(lama.skor || {})) skor[k] = Math.max(v, skor[k] || 0);
  data.petualangan.pos[id] = { selesai: true, skor, bintang: Math.max(hasil.bintang, lama?.bintang || 0), kali: (lama?.kali || 0) + 1 };
  beriPoin((lama ? 0 : POIN.pos) + hasil.bintang * 5, 'Pos petualangan');
}

/** Posisi Ulfa di jalan (indeks titik). */
export function setTitikPetualangan(titik) { data.petualangan.titik = titik; tulis(); }

export function ulangPetualangan() { data.petualangan = { pembuka: true, pos: {}, titik: 0 }; tulis(); }

export const infoLatihan = (topik, level) => data.latihan[`${topik}-${level}`] || null;

/** Level terbuka jika level sebelumnya sudah dikuasai (GL04). */
export function levelTerbuka(topik, level) {
  const i = LEVEL.indexOf(level);
  return i <= 0 || Boolean(infoLatihan(topik, LEVEL[i - 1])?.dikuasai);
}

export function levelBerikut(level) {
  const i = LEVEL.indexOf(level);
  return i >= 0 && i < LEVEL.length - 1 ? LEVEL[i + 1] : null;
}

/** Jumlah tiap jenis kesalahan dari semua sesi. */
export function rekapKesalahan() {
  const total = {};
  for (const s of data.sesi) {
    for (const [kode, n] of Object.entries(s.kesalahan || {})) total[kode] = (total[kode] || 0) + n;
  }
  return Object.entries(total).sort((a, b) => b[1] - a[1]);
}

export function hapusSemua() {
  data = awal();
  try { localStorage.removeItem(KUNCI); } catch { /* abaikan */ }
  terapkanPengaturan();
}

// ------------------------------------------------------------ teman belajar (karakter buah)
export function setTeman(id) {
  if (id !== data.teman) data.gantiTeman = true;
  data.teman = id;
  umumkanHadiah({ jumlah: 0, alasan: 'Teman baru', naikLevel: null });
  window.dispatchEvent(new CustomEvent('ulfaline:teman', { detail: { id } }));
}

// ------------------------------------------------------------ poin, level, streak, lencana
export const POIN_PER_LEVEL = 100;
const GELAR = ['Biji', 'Kecambah', 'Tunas', 'Daun Muda', 'Ranting', 'Pohon Kecil', 'Pohon Rindang', 'Pohon Berbuah', 'Kebun Aljabar'];

/** Perkiraan poin dari progres lama (dipakai sekali saat data lama pertama kali dimuat). */
function xpDariProgres(d) {
  let xp = Object.values(d.topik || {}).filter((t) => t.dipelajari).length * POIN.materi;
  for (const l of Object.values(d.latihan || {})) xp += (l.kali || 0) * POIN.sesi + Math.round((l.terbaik || 0) / 2) + (l.dikuasai ? POIN.kuasai : 0);
  for (const p of Object.values(d.petualangan?.pos || {})) xp += POIN.pos + (p.bintang || 0) * 5;
  xp += Object.keys(d.literasi || {}).length * 25;
  if (d.prasyarat) xp += POIN.pemanasan;
  return xp;
}

export function infoLevel(xp = data.xp) {
  const level = Math.floor(xp / POIN_PER_LEVEL) + 1;
  return { level, gelar: GELAR[Math.min(level - 1, GELAR.length - 1)], dalam: xp % POIN_PER_LEVEL, perLevel: POIN_PER_LEVEL, xp };
}

const tanggal = (t = new Date()) => `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, '0')}-${String(t.getDate()).padStart(2, '0')}`;

function tandaiHariIni() {
  const hari = tanggal();
  if (!data.harian.includes(hari)) data.harian = [...data.harian, hari].slice(-120);
}

/** Hari belajar beruntun sampai hari ini (atau kemarin, jika hari ini belum belajar). */
export function streak() {
  const ada = new Set(data.harian);
  const t = new Date();
  if (!ada.has(tanggal(t))) t.setDate(t.getDate() - 1);
  let n = 0;
  while (ada.has(tanggal(t))) { n += 1; t.setDate(t.getDate() - 1); }
  return n;
}

function streakTerbaik(d = data) {
  const hari = [...new Set(d.harian || [])].sort();
  let terbaik = 0;
  let kini = 0;
  let sebelum = null;
  for (const hr of hari) {
    const t = new Date(`${hr}T12:00:00`);
    kini = sebelum && (t - sebelum) / 86400000 < 1.5 ? kini + 1 : 1;
    terbaik = Math.max(terbaik, kini);
    sebelum = t;
  }
  return terbaik;
}

/** Tujuh hari minggu ini (Senin–Minggu), ditandai jika ada kegiatan belajar. */
export function mingguIni() {
  const ada = new Set(data.harian);
  const t = new Date();
  const senin = new Date(t);
  senin.setDate(t.getDate() - ((t.getDay() + 6) % 7));
  return ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'].map((nama, i) => {
    const hari = new Date(senin);
    hari.setDate(senin.getDate() + i);
    const k = tanggal(hari);
    return { nama, aktif: ada.has(k), hariIni: k === tanggal(t) };
  });
}

/** Bintang koleksi (maks 20): pemanasan pos, pos selesai, level dikuasai, peti harta. */
export function hitungBintang() {
  const pos = Object.values(data.petualangan?.pos || {});
  const bintangPemanasan = pos.reduce((a, p) => a + (p.bintang || 0), 0);
  const posSelesai = pos.filter((p) => p.selesai).length;
  const levelKuasai = Object.values(data.latihan || {}).filter((l) => l.dikuasai).length;
  const harta = posSelesai >= 7 ? 1 : 0;
  return { dapat: Math.min(20, bintangPemanasan + posSelesai + levelKuasai + harta), maks: 20 };
}

export const LENCANA = [
  { id: 'mulai', ikon: '🌱', nama: 'Langkah Pertama', syarat: 'Selesaikan 1 materi', cek: (d) => Object.values(d.topik).some((t) => t.dipelajari) },
  { id: 'pemanasan', ikon: '🔁', nama: 'Siap Tempur', syarat: 'Ikuti kuis pemanasan', cek: (d) => Boolean(d.prasyarat) },
  { id: 'sempurna', ikon: '🎯', nama: 'Tepat Sasaran', syarat: 'Nilai 100 di latihan', cek: (d) => Object.values(d.latihan).some((l) => l.terbaik >= 100) },
  { id: 'plsv', ikon: '⚖️', nama: 'Jagoan Persamaan', syarat: 'Kuasai PLSV Tantangan', cek: (d) => Boolean(d.latihan['plsv-tantangan']?.dikuasai) },
  { id: 'ptlsv', ikon: '🔀', nama: 'Jagoan Pertidaksamaan', syarat: 'Kuasai PtLSV Tantangan', cek: (d) => Boolean(d.latihan['ptlsv-tantangan']?.dikuasai) },
  { id: 'penjelajah', ikon: '🗺️', nama: 'Penjelajah Pulau', syarat: 'Lewati 7 pos petualangan', cek: (d) => Object.values(d.petualangan.pos).filter((p) => p.selesai).length >= 7 },
  { id: 'literasi', ikon: '📰', nama: 'Pembaca Cermat', syarat: 'Selesaikan 3 misi literasi', cek: (d) => Object.keys(d.literasi).length >= 3 },
  { id: 'rajin', ikon: '🔥', nama: 'Rajin 3 Hari', syarat: 'Belajar 3 hari berturut-turut', cek: (d) => streakTerbaik(d) >= 3 },
  { id: 'level5', ikon: '🌳', nama: 'Ranting Kuat', syarat: 'Capai level 5', cek: (d) => infoLevel(d.xp).level >= 5 },
  { id: 'sahabat', ikon: '🍓', nama: 'Sahabat Buah', syarat: 'Pilih teman belajar sendiri', cek: (d) => Boolean(d.gantiTeman) },
];

export const lencanaDidapat = (d = data) => LENCANA.filter((l) => l.cek(d)).map((l) => l.id);

/**
 * Tambah poin + tandai hari belajar, lalu umumkan lewat event 'ulfaline:poin'
 * (main.js menampilkan animasi hadiah: +poin, naik level, lencana baru).
 */
function beriPoin(jumlah, alasan) {
  const levelLama = infoLevel().level;
  data.xp = (data.xp || 0) + Math.max(0, jumlah);
  tandaiHariIni();
  const levelBaru = infoLevel().level;
  umumkanHadiah({ jumlah, alasan, naikLevel: levelBaru > levelLama ? levelBaru : null });
}

/** Lencana yang baru didapat dibandingkan daftar yang sudah pernah diberikan (data.lencana). */
function umumkanHadiah(detail) {
  const sudah = new Set(data.lencana);
  const lencanaBaru = LENCANA.filter((l) => !sudah.has(l.id) && l.cek(data));
  data.lencana = [...sudah, ...lencanaBaru.map((l) => l.id)];
  tulis();
  if (!detail.jumlah && !detail.naikLevel && !lencanaBaru.length) return;
  window.dispatchEvent(new CustomEvent('ulfaline:poin', { detail: { ...detail, lencanaBaru } }));
}

// Dimuat paling akhir agar muat() bisa memakai semua konstanta di atas.
let data = muat();
