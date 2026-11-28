// Teman Belajar: 8 karakter buah ORISINAL ULFALINE (SVG buatan sendiri) dengan 10 ekspresi.
// Semua buah memakai kerangka yang sama (kaki, lengan, badan, wajah), jadi ukuran dan
// posisinya konsisten: mengganti teman tidak merusak tata letak.
//
// Animasi (CSS di app.css): berkedip & bernapas pelan; reaksi (lompat, angguk, goyang)
// hanya dipicu oleh tindakan siswa. Semua dimatikan oleh "Kurangi gerakan".

import { h, s } from '../ui.js';
import { suaraBenar, suaraSalah } from '../petualangan/suara.js';

export const EKSPRESI = {
  senang: 'Senang',
  sedih: 'Sedih',
  bingung: 'Bingung',
  terkejut: 'Terkejut',
  semangat: 'Semangat',
  mengantuk: 'Mengantuk',
  berpikir: 'Berpikir',
  menang: 'Menang',
  menyemangati: 'Menyemangati',
  belajar: 'Belajar',
  gembira: 'Gembira',   // umpan balik jawaban benar: tersenyum + memegang bintang
  menangis: 'Menangis', // umpan balik jawaban salah: sedih dengan air mata
};

// Pusat badan dipakai bersama: wajah di (wx, wy), jarak mata d, bahu di (bx ± bl, by).
export const BUAH = [
  { id: 'jeruk', nama: 'Jeru', jenis: 'Jeruk', sifat: 'Ceria dan suka menghitung cepat.', warna: '#ffa531', tua: '#e5821a', wx: 60, wy: 64, d: 12, bl: 38, by: 70 },
  { id: 'stroberi', nama: 'Bery', jenis: 'Stroberi', sifat: 'Teliti, selalu cek ulang jawaban.', warna: '#ff5c7c', tua: '#e23d61', wx: 60, wy: 64, d: 12, bl: 36, by: 68 },
  { id: 'apel', nama: 'Pelpel', jenis: 'Apel', sifat: 'Sabar dan suka menjelaskan.', warna: '#ff6b57', tua: '#dc4a37', wx: 60, wy: 66, d: 12, bl: 38, by: 72 },
  { id: 'pisang', nama: 'Sangsang', jenis: 'Pisang', sifat: 'Lucu, suka bercanda saat belajar.', warna: '#ffd83d', tua: '#e6b51c', wx: 60, wy: 60, d: 9, bl: 24, by: 72 },
  { id: 'alpukat', nama: 'Alpi', jenis: 'Alpukat', sifat: 'Tenang dan pandai berpikir.', warna: '#4f9e3d', tua: '#3a7d2c', wx: 60, wy: 58, d: 10, bl: 30, by: 74 },
  { id: 'anggur', nama: 'Gugu', jenis: 'Anggur', sifat: 'Kreatif, banyak ide.', warna: '#b48cf0', tua: '#8f66d6', wx: 60, wy: 66, d: 12, bl: 40, by: 70 },
  { id: 'nanas', nama: 'Nana', jenis: 'Nanas', sifat: 'Berani mencoba soal tantangan.', warna: '#ffc23d', tua: '#e09e1c', wx: 60, wy: 70, d: 12, bl: 36, by: 76 },
  { id: 'semangka', nama: 'Kaka', jenis: 'Semangka', sifat: 'Penyemangat paling setia.', warna: '#ff6170', tua: '#3fa64e', wx: 60, wy: 70, d: 13, bl: 40, by: 80 },
];

export const cariBuah = (id) => BUAH.find((b) => b.id === id) || BUAH[0];

const MATA = '#33241c';
const MULUT = '#8a2c3a';
const LIDAH = '#ff8fa3';
const PIPI = '#ff8fa3';
const DAUN = '#4cbf5f';
const DAUN_TUA = '#2f9a45';
const BATANG = '#8a5a34';

/** Lapisan dalam: path yang sama, diperkecil di sekitar titik pusat. */
const kecilkan = (k, cx, cy) => `translate(${cx} ${cy}) scale(${k}) translate(${-cx} ${-cy})`;

// ------------------------------------------------------------------ badan per buah
const BADAN = {
  jeruk: (b) => [
    s('circle', { cx: 60, cy: 68, r: 40, fill: b.warna }),
    ...[[34, 50], [86, 52], [30, 84], [90, 86], [48, 100], [74, 102], [60, 36]].map(([x, y]) => s('circle', { cx: x, cy: y, r: 1.8, fill: b.tua, opacity: 0.55 })),
    s('path', { d: 'M60 30 Q61 22 64 18', stroke: BATANG, 'stroke-width': 4, fill: 'none', 'stroke-linecap': 'round' }),
    s('path', { d: 'M63 24 C70 12 86 14 88 20 C80 28 70 28 63 24 Z', fill: DAUN }),
  ],
  stroberi: (b) => [
    s('path', { d: 'M60 32 C84 30 100 44 98 64 C96 88 76 108 60 112 C44 108 24 88 22 64 C20 44 36 30 60 32 Z', fill: b.warna }),
    ...[[34, 52], [86, 52], [30, 76], [90, 76], [42, 94], [78, 94], [60, 104]].map(([x, y]) => s('ellipse', { cx: x, cy: y, rx: 1.8, ry: 2.6, fill: '#ffe27a' })),
    s('ellipse', { cx: 46, cy: 32, rx: 13, ry: 6, fill: DAUN, transform: 'rotate(-18 46 32)' }),
    s('ellipse', { cx: 74, cy: 32, rx: 13, ry: 6, fill: DAUN, transform: 'rotate(18 74 32)' }),
    s('ellipse', { cx: 60, cy: 30, rx: 7, ry: 10, fill: DAUN_TUA }),
    s('rect', { x: 58, y: 14, width: 4, height: 12, rx: 2, fill: DAUN_TUA }),
  ],
  apel: (b) => [
    s('path', { d: 'M60 38 C70 28 98 28 101 58 C104 86 84 112 68 110 C64 109 62 107 60 107 C58 107 56 109 52 110 C36 112 16 86 19 58 C22 28 50 28 60 38 Z', fill: b.warna }),
    s('path', { d: 'M60 38 Q60 26 66 18', stroke: BATANG, 'stroke-width': 4, fill: 'none', 'stroke-linecap': 'round' }),
    s('path', { d: 'M64 26 C70 14 86 14 88 18 C82 28 72 30 64 26 Z', fill: DAUN }),
  ],
  pisang: (b) => [
    s('path', { d: 'M54 22 C64 20 70 28 72 40 C80 60 84 86 74 104 C68 114 50 114 44 104 C36 88 38 60 46 40 C48 30 48 24 54 22 Z', fill: b.warna }),
    s('path', { d: 'M66 30 C74 52 78 80 70 104', stroke: b.tua, 'stroke-width': 2.5, fill: 'none', opacity: 0.6, 'stroke-linecap': 'round' }),
    s('path', { d: 'M51 14 L58 14 L58 24 Q54 26 51 24 Z', fill: BATANG }),
  ],
  alpukat: (b) => {
    const kulit = 'M60 22 C76 22 84 40 88 56 C96 84 84 112 60 112 C36 112 24 84 32 56 C36 40 44 22 60 22 Z';
    return [
      s('path', { d: kulit, fill: b.warna }),
      s('path', { d: kulit, fill: '#d9f08f', transform: kecilkan(0.84, 60, 70) }),
      s('circle', { cx: 60, cy: 92, r: 12, fill: '#a0622d' }),
      s('circle', { cx: 56, cy: 88, r: 3.5, fill: '#c4864d' }),
    ];
  },
  anggur: (b) => {
    const butir = [[34, 46], [60, 34], [86, 46], [96, 70], [86, 94], [60, 104], [34, 94], [24, 70]];
    return [
      s('path', { d: 'M60 30 Q58 20 54 14', stroke: BATANG, 'stroke-width': 4, fill: 'none', 'stroke-linecap': 'round' }),
      s('path', { d: 'M58 22 C64 8 82 10 84 16 C76 26 66 26 58 22 Z', fill: DAUN }),
      ...butir.map(([x, y]) => s('circle', { cx: x, cy: y, r: 13, fill: b.warna })),
      s('circle', { cx: 60, cy: 68, r: 34, fill: b.warna }),
      ...butir.map(([x, y]) => s('circle', { cx: x - 4, cy: y - 4, r: 3, fill: '#fff', opacity: 0.45 })),
    ];
  },
  nanas: (b) => [
    s('path', { d: 'M60 40 L48 8 L60 30 L66 4 L68 32 L82 12 L70 40 Z', fill: DAUN }),
    s('path', { d: 'M56 40 L30 20 L58 34 Z M64 40 L92 22 L62 34 Z', fill: DAUN_TUA }),
    s('ellipse', { cx: 60, cy: 74, rx: 37, ry: 40, fill: b.warna }),
    ...[[36, 50], [84, 50], [28, 74], [92, 74], [36, 98], [84, 98], [60, 108], [60, 40]].map(([x, y]) =>
      s('path', { d: `M${x - 5} ${y} L${x} ${y - 5} L${x + 5} ${y} L${x} ${y + 5} Z`, fill: 'none', stroke: b.tua, 'stroke-width': 2, opacity: 0.7 })),
  ],
  semangka: (b) => {
    const kubah = 'M16 100 C16 54 36 28 60 28 C84 28 104 54 104 100 Q60 110 16 100 Z';
    return [
      s('path', { d: kubah, fill: b.tua }),
      s('path', { d: kubah, fill: '#f4ffe6', transform: kecilkan(0.9, 60, 98) }),
      s('path', { d: kubah, fill: b.warna, transform: kecilkan(0.82, 60, 98) }),
      ...[[34, 70], [86, 70], [42, 92], [78, 92], [60, 46]].map(([x, y]) => s('ellipse', { cx: x, cy: y, rx: 2, ry: 3.2, fill: '#3a2620' })),
    ];
  },
};

// ------------------------------------------------------------------ wajah
function mataBiasa(x, y, { rx = 3.8, ry = 4.8, dx = 0, dy = 0, kilau2 = false } = {}) {
  return s('g', { class: 'mata' },
    s('ellipse', { cx: x, cy: y, rx, ry, fill: MATA }),
    s('circle', { cx: x + 1.2 + dx, cy: y - 1.6 + dy, r: 1.5, fill: '#fff' }),
    kilau2 ? s('circle', { cx: x - 1.2, cy: y + 1.8, r: 0.8, fill: '#fff' }) : null);
}
const garis = (d, lebar = 2.6, warna = MATA) => s('path', { d, stroke: warna, 'stroke-width': lebar, fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' });
const teks = (x, y, isi, warna, ukuran = 18) => s('text', { x, y, 'font-size': ukuran, 'font-weight': 700, fill: warna, 'font-family': 'Fredoka, sans-serif' }, isi);

function wajah(ekspresi, b) {
  const { wx: cx, wy: cy, d } = b;
  const ki = cx - d;
  const ka = cx + d;
  const my = cy + 11;
  const pipi = (op = 0.55) => [
    s('ellipse', { cx: ki - 7, cy: cy + 7, rx: 5, ry: 3.2, fill: PIPI, opacity: op }),
    s('ellipse', { cx: ka + 7, cy: cy + 7, rx: 5, ry: 3.2, fill: PIPI, opacity: op }),
  ];
  const senyumBuka = (lebar = 7, dalam = 9) => s('g', {},
    s('path', { d: `M${cx - lebar} ${my - 1} Q${cx} ${my + dalam} ${cx + lebar} ${my - 1} Z`, fill: MULUT }),
    s('path', { d: `M${cx - lebar * 0.5} ${my + dalam * 0.45} Q${cx} ${my + dalam * 0.15} ${cx + lebar * 0.5} ${my + dalam * 0.45} Q${cx} ${my + dalam * 0.75} ${cx - lebar * 0.5} ${my + dalam * 0.45} Z`, fill: LIDAH }));

  switch (ekspresi) {
    case 'sedih': return [
      mataBiasa(ki, cy + 1, { ry: 4.2 }), mataBiasa(ka, cy + 1, { ry: 4.2 }),
      garis(`M${ki - 5} ${cy - 6} L${ki + 3} ${cy - 9}`, 2.2), garis(`M${ka + 5} ${cy - 6} L${ka - 3} ${cy - 9}`, 2.2),
      garis(`M${cx - 6} ${my + 4} Q${cx} ${my - 2} ${cx + 6} ${my + 4}`),
      s('path', { d: `M${ka + 2} ${cy + 6} q-3 5 0 7 q3 -2 0 -7 z`, fill: '#6cc3ff' }),
      ...pipi(0.3)];
    case 'bingung': return [
      mataBiasa(ki, cy), mataBiasa(ka, cy, { rx: 3, ry: 3.6 }),
      garis(`M${ki - 5} ${cy - 8} Q${ki} ${cy - 12} ${ki + 4} ${cy - 9}`, 2.2), garis(`M${ka - 4} ${cy - 7} L${ka + 4} ${cy - 7}`, 2.2),
      garis(`M${cx - 7} ${my + 1} Q${cx - 3.5} ${my - 3} ${cx} ${my + 1} Q${cx + 3.5} ${my + 5} ${cx + 7} ${my + 1}`),
      teks(96, 30, '?', '#7c4ddb', 24), ...pipi()];
    case 'terkejut': return [
      s('g', { class: 'mata' }, s('circle', { cx: ki, cy, r: 6, fill: '#fff' }), s('circle', { cx: ki, cy, r: 3.4, fill: MATA })),
      s('g', { class: 'mata' }, s('circle', { cx: ka, cy, r: 6, fill: '#fff' }), s('circle', { cx: ka, cy, r: 3.4, fill: MATA })),
      garis(`M${ki - 5} ${cy - 10} Q${ki} ${cy - 13} ${ki + 5} ${cy - 10}`, 2.2), garis(`M${ka - 5} ${cy - 10} Q${ka} ${cy - 13} ${ka + 5} ${cy - 10}`, 2.2),
      s('ellipse', { cx, cy: my + 3, rx: 4, ry: 5, fill: MULUT }),
      teks(98, 32, '!', '#ff7a1a', 24), ...pipi()];
    case 'semangat': return [
      mataBiasa(ki, cy, { kilau2: true }), mataBiasa(ka, cy, { kilau2: true }),
      garis(`M${ki - 5} ${cy - 10} L${ki + 4} ${cy - 7}`, 2.4), garis(`M${ka + 5} ${cy - 10} L${ka - 4} ${cy - 7}`, 2.4),
      senyumBuka(8, 11),
      s('path', { d: 'M100 22 l2.5 6 6 2.5 -6 2.5 -2.5 6 -2.5 -6 -6 -2.5 6 -2.5 z', fill: '#ffc928' }), ...pipi()];
    case 'mengantuk': return [
      s('g', { class: 'mata' }, garis(`M${ki - 4} ${cy} Q${ki} ${cy + 3} ${ki + 4} ${cy}`)),
      s('g', { class: 'mata' }, garis(`M${ka - 4} ${cy} Q${ka} ${cy + 3} ${ka + 4} ${cy}`)),
      s('ellipse', { cx, cy: my + 2, rx: 2.6, ry: 3.2, fill: MULUT }),
      teks(92, 34, 'z', '#5aa2e0', 14), teks(100, 22, 'Z', '#5aa2e0', 18), ...pipi(0.4)];
    case 'berpikir': return [
      mataBiasa(ki, cy, { dx: 0.8, dy: -1.2 }), mataBiasa(ka, cy, { dx: 0.8, dy: -1.2 }),
      garis(`M${ki - 4} ${cy - 9} L${ki + 4} ${cy - 10}`, 2.2), garis(`M${ka - 4} ${cy - 11} Q${ka} ${cy - 13} ${ka + 4} ${cy - 10}`, 2.2),
      garis(`M${cx - 4} ${my + 2} L${cx + 5} ${my}`),
      s('circle', { cx: 94, cy: 36, r: 2.5, fill: '#9aa8b8' }), s('circle', { cx: 100, cy: 28, r: 3.5, fill: '#9aa8b8' }), s('circle', { cx: 108, cy: 18, r: 5, fill: '#9aa8b8' }),
      ...pipi()];
    case 'menang': return [
      s('g', { class: 'mata' }, garis(`M${ki - 4.5} ${cy + 1.5} Q${ki} ${cy - 5} ${ki + 4.5} ${cy + 1.5}`, 3)),
      s('g', { class: 'mata' }, garis(`M${ka - 4.5} ${cy + 1.5} Q${ka} ${cy - 5} ${ka + 4.5} ${cy + 1.5}`, 3)),
      senyumBuka(9, 12),
      ...[[14, 26, '#ffc928', 20], [104, 20, '#4cc3ff', -15], [10, 60, '#ff6f9c', 35], [110, 54, '#7bd34f', -30]].map(([x, y, w, r]) =>
        s('rect', { class: 'konfeti', x, y, width: 6, height: 9, rx: 1.5, fill: w, transform: `rotate(${r} ${x + 3} ${y + 4})` })),
      ...pipi(0.7)];
    case 'menyemangati': return [
      mataBiasa(ki, cy),
      s('g', { class: 'mata' }, garis(`M${ka - 4} ${cy + 1} Q${ka} ${cy - 4} ${ka + 4} ${cy + 1}`)),
      senyumBuka(7, 9),
      s('path', { d: 'M102 30 c-4 -6 -12 -2 -8 4 l8 7 8 -7 c4 -6 -4 -10 -8 -4 z', fill: '#ff5c7c' }), ...pipi()];
    case 'gembira': return [
      s('g', { class: 'mata' }, garis(`M${ki - 4.5} ${cy + 1.5} Q${ki} ${cy - 5} ${ki + 4.5} ${cy + 1.5}`, 3)),
      s('g', { class: 'mata' }, garis(`M${ka - 4.5} ${cy + 1.5} Q${ka} ${cy - 5} ${ka + 4.5} ${cy + 1.5}`, 3)),
      senyumBuka(9, 12), ...pipi(0.75)];
    case 'menangis': return [
      s('g', { class: 'mata' }, garis(`M${ki - 4.5} ${cy - 1} Q${ki} ${cy + 3} ${ki + 4.5} ${cy - 1}`, 2.8)),
      s('g', { class: 'mata' }, garis(`M${ka - 4.5} ${cy - 1} Q${ka} ${cy + 3} ${ka + 4.5} ${cy - 1}`, 2.8)),
      garis(`M${ki - 5} ${cy - 6} L${ki + 4} ${cy - 10}`, 2.2), garis(`M${ka + 5} ${cy - 6} L${ka - 4} ${cy - 10}`, 2.2),
      s('path', { class: 'mulut-getar', d: `M${cx - 7} ${my + 6} Q${cx} ${my - 4} ${cx + 7} ${my + 6} Q${cx} ${my + 2} ${cx - 7} ${my + 6} Z`, fill: MULUT }),
      // jejak air mata di pipi + tetesan yang jatuh pelan
      s('path', { d: `M${ki - 1} ${cy + 3} Q${ki - 3} ${cy + 10} ${ki - 1} ${cy + 16}`, stroke: '#8fd3ff', 'stroke-width': 3, fill: 'none', 'stroke-linecap': 'round', opacity: 0.8 }),
      s('path', { d: `M${ka + 1} ${cy + 3} Q${ka + 3} ${cy + 10} ${ka + 1} ${cy + 16}`, stroke: '#8fd3ff', 'stroke-width': 3, fill: 'none', 'stroke-linecap': 'round', opacity: 0.8 }),
      s('path', { class: 'tetes', d: `M${ki - 1} ${cy + 15} q-3.5 6 0 8.5 q3.5 -2.5 0 -8.5 z`, fill: '#5cb8ff' }),
      s('path', { class: 'tetes kedua', d: `M${ka + 1} ${cy + 15} q-3.5 6 0 8.5 q3.5 -2.5 0 -8.5 z`, fill: '#5cb8ff' }),
      ...pipi(0.35)];
    case 'belajar': return [
      mataBiasa(ki, cy + 1, { ry: 3.8, dy: 1.4 }), mataBiasa(ka, cy + 1, { ry: 3.8, dy: 1.4 }),
      s('circle', { cx: ki, cy: cy + 1, r: 7, fill: 'none', stroke: '#4a3a5c', 'stroke-width': 2 }),
      s('circle', { cx: ka, cy: cy + 1, r: 7, fill: 'none', stroke: '#4a3a5c', 'stroke-width': 2 }),
      garis(`M${ki + 7} ${cy + 1} L${ka - 7} ${cy + 1}`, 2, '#4a3a5c'),
      garis(`M${cx - 5} ${my + 1} Q${cx} ${my + 5} ${cx + 5} ${my + 1}`), ...pipi(0.45)];
    default: return [ // senang
      mataBiasa(ki, cy), mataBiasa(ka, cy),
      senyumBuka(7, 9), ...pipi()];
  }
}

// ------------------------------------------------------------------ lengan, kaki, benda
function lengan(x, y, sudut, warna) {
  return s('g', { transform: `translate(${x} ${y}) rotate(${sudut})` },
    s('rect', { x: -5.5, y: -3, width: 11, height: 24, rx: 5.5, fill: warna }));
}

const POSE = {
  // [sudut lengan kiri, sudut lengan kanan]; sudut 0 = tergantung ke bawah.
  senang: [30, -30], sedih: [8, -8], bingung: [30, -150], terkejut: [70, -70], semangat: [30, -165],
  mengantuk: [12, -12], berpikir: [30, -30], menang: [150, -150], menyemangati: [30, -140], belajar: [40, -40],
  gembira: [150, -160], menangis: [14, -14],
};

/** Bintang lima sudut berpusat di (cx, cy). */
function bintang(cx, cy, r, warna = '#ffc928') {
  const titik = Array.from({ length: 10 }, (_, i) => {
    const sudut = -Math.PI / 2 + (i * Math.PI) / 5;
    const rr = i % 2 ? r * 0.45 : r;
    return `${(cx + rr * Math.cos(sudut)).toFixed(1)},${(cy + rr * Math.sin(sudut)).toFixed(1)}`;
  }).join(' ');
  return s('polygon', { points: titik, fill: warna, stroke: '#e0a90f', 'stroke-width': 2, 'stroke-linejoin': 'round' });
}

function benda(ekspresi, b) {
  const tangan = (x, y) => s('circle', { cx: x, cy: y, r: 6, fill: b.tua });
  if (ekspresi === 'belajar') {
    return [
      s('path', { d: 'M38 92 L60 96 L82 92 L82 112 L60 116 L38 112 Z', fill: '#4cc3ff' }),
      s('path', { d: 'M41 94 L58 97.5 L58 113 L41 110 Z M62 97.5 L79 94 L79 110 L62 113 Z', fill: '#fff' }),
      garis('M45 100 L54 101.5 M45 104 L54 105.5 M66 101.5 L75 100 M66 105.5 L75 104', 1.4, '#9ab'),
      tangan(38, 102), tangan(82, 102)];
  }
  if (ekspresi === 'berpikir') return [tangan(b.wx + b.d + 6, b.wy + 20)];
  if (ekspresi === 'gembira') {
    // ujung lengan kanan (sudut -160°, panjang ±21) memegang bintang yang berkilau
    const x = 60 + b.bl + 7;
    const y = b.by - 20;
    return [
      s('g', { class: 'bintang-pegang' }, bintang(x, y - 6, 12), s('circle', { cx: x - 3, cy: y - 9, r: 2, fill: '#fff', opacity: 0.8 })),
      tangan(x, y + 2),
      s('path', { class: 'kilau', d: `M${x - 18} ${y - 18} l1.5 4 4 1.5 -4 1.5 -1.5 4 -1.5 -4 -4 -1.5 4 -1.5 z`, fill: '#ffc928' }),
      s('path', { class: 'kilau kedua', d: `M${x + 2} ${y - 30} l1.2 3 3 1.2 -3 1.2 -1.2 3 -1.2 -3 -3 -1.2 3 -1.2 z`, fill: '#4cc3ff' }),
    ];
  }
  return [];
}

/**
 * Elemen SVG teman buah.
 * @param {string} id     id buah (lihat BUAH)
 * @param {string} ekspresi kunci EKSPRESI
 * @param {number} ukuran lebar dalam px
 * @param {{lompat?: boolean, diam?: boolean}} opsi lompat = animasi muncul sekali
 */
export function buah(id, ekspresi = 'senang', ukuran = 80, { lompat = true } = {}) {
  const b = cariBuah(id);
  const e = EKSPRESI[ekspresi] ? ekspresi : 'senang';
  const [sKi, sKa] = POSE[e];
  const tutupLengan = e === 'berpikir';
  return s('svg', {
    viewBox: '0 0 120 128', width: ukuran, height: Math.round(ukuran * (128 / 120)),
    class: `buah buah-${b.id} ekspresi-${e}${lompat ? ' lompat' : ''}`, role: 'img',
    'aria-label': `${b.nama} si ${b.jenis} ${EKSPRESI[e].toLowerCase()}`,
  },
  s('ellipse', { cx: 60, cy: 122, rx: 30, ry: 4.5, fill: '#000', opacity: 0.1, class: 'bayang-buah' }),
  s('g', { class: 'raga' },
    s('ellipse', { cx: 48, cy: 116, rx: 9, ry: 6, fill: b.tua }),
    s('ellipse', { cx: 72, cy: 116, rx: 9, ry: 6, fill: b.tua }),
    s('g', { class: 'lengan-kiri' }, lengan(60 - b.bl, b.by, sKi, b.tua)),
    tutupLengan ? null : s('g', { class: 'lengan-kanan' }, lengan(60 + b.bl, b.by, sKa, b.tua)),
    s('g', { class: 'badan-buah' }, BADAN[b.id](b)),
    s('ellipse', { cx: 44, cy: 48, rx: 7, ry: 4, fill: '#fff', opacity: 0.35, transform: 'rotate(-30 44 48)' }),
    s('g', { class: 'wajah' }, wajah(e, b)),
    benda(e, b)));
}

// ------------------------------------------------------------------ teman pilihan siswa
const KATA = {
  benar: ['Yeay! Jawaban kamu benar! ⭐', 'Hebat! Jawaban kamu benar! ⭐', 'Mantap! Kamu berhasil!', 'Yeay! Keren banget!'],
  salah: ['Yah, belum tepat. Coba lagi! 💪', 'Belum tepat, coba lagi!', 'Tidak apa-apa, ayo coba sekali lagi!', 'Hampir benar! Semangat!'],
  awas: ['Hati-hati dengan tanda, ya!', 'Ingat: negatif membalik tanda!'],
  selesai: ['Hore, soal selesai!', 'Satu soal beres!', 'Luar biasa!'],
};
export const kata = (jenis) => { const d = KATA[jenis] || KATA.benar; return d[Math.floor(Math.random() * d.length)]; };

const EKSPRESI_REAKSI = { benar: 'gembira', salah: 'menangis', awas: 'terkejut', selesai: 'menang', pikir: 'berpikir', belajar: 'belajar', diam: 'senang' };
const ANIMASI_REAKSI = { benar: 'pop', salah: 'sedih', awas: 'kaget', selesai: 'hore' };
// Bunyi hanya untuk hasil jawaban (bukan untuk peringatan atau sapaan).
const SUARA_REAKSI = { benar: suaraBenar, selesai: suaraBenar, salah: suaraSalah };

/**
 * Teman pendamping (karakter + gelembung bicara) yang bisa bereaksi.
 * idTeman diambil dari pemanggil (biasanya simpan.ambil().teman).
 */
export function pendamping(idTeman, { ekspresi = 'senang', teks = '', ukuran = 64, kelas = '' } = {}) {
  const wadahKarakter = h('span', { class: 'pendamping-karakter' }, buah(idTeman, ekspresi, ukuran));
  const gelembung = h('p', { class: 'pendamping-gelembung', hidden: !teks }, teks);
  const el = h('div', { class: `pendamping ${kelas}`.trim(), 'aria-live': 'polite' }, wadahKarakter, gelembung);
  /**
   * Alur umpan balik: karakter berganti ekspresi → animasi singkat → suara → teks.
   * Jawaban benar: gembira + bintang + percikan; salah: menangis lembut (soal tetap bisa dicoba lagi).
   */
  el.reaksi = (jenis, kataKhusus) => {
    const svg = buah(idTeman, EKSPRESI_REAKSI[jenis] || 'senang', ukuran, { lompat: false });
    const anim = ANIMASI_REAKSI[jenis];
    if (anim) svg.classList.add(`reaksi-${anim}`);
    wadahKarakter.replaceChildren(svg);
    if (jenis === 'benar' || jenis === 'selesai') {
      wadahKarakter.append(h('span', { class: 'percik', 'aria-hidden': 'true' }, h('i', {}, '✦'), h('i', {}, '★'), h('i', {}, '✦')));
    }
    SUARA_REAKSI[jenis]?.();
    const t = kataKhusus ?? (KATA[jenis] ? kata(jenis) : '');
    gelembung.textContent = t;
    gelembung.hidden = !t;
    gelembung.dataset.jenis = jenis;
  };
  /** Setara showCorrectFeedback(). */
  el.umpanBenar = (kataKhusus) => el.reaksi('benar', kataKhusus);
  /** Setara showWrongFeedback(). */
  el.umpanSalah = (kataKhusus) => el.reaksi('salah', kataKhusus);
  return el;
}

/** Animasi memuat: teman buah melompat-lompat kecil. */
export function memuat(idTeman, pesan = 'Menyiapkan…') {
  return h('div', { class: 'memuat', role: 'status' },
    h('span', { class: 'memuat-buah' }, buah(idTeman, 'berpikir', 64, { lompat: false })),
    h('span', { class: 'memuat-titik', 'aria-hidden': 'true' }, h('i'), h('i'), h('i')),
    h('span', {}, pesan));
}
