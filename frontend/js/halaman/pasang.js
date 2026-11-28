// Halaman "Pasang di HP": unduh APK Android, pasang dari Chrome, atau tambahkan ke Layar Utama di iPhone/iPad.
// APK (unduh/ulfaline.apk) dibuat dari situs ini (Trusted Web Activity), jadi isinya selalu versi terbaru.

import { h, kosongkan } from '../ui.js';
import * as simpan from '../simpan.js';
import { blokPasang, sudahTerpasang, iOS } from '../pasang.js';
import { buah } from '../komponen/buah.js';
import { toast } from '../komponen/hadiah.js';

const APK = 'unduh/ulfaline.apk';
const UKURAN_APK = '1 MB';

const LANGKAH = {
  apk: [
    ['⬇️', 'Ketuk tombol "Unduh APK".'],
    ['📂', 'Buka file ulfaline.apk dari notifikasi atau folder Unduhan.'],
    ['🔓', 'Jika diminta, izinkan "Instal aplikasi tidak dikenal" untuk browser ini.'],
    ['✅', 'Ketuk "Instal", lalu buka ULFALINE dari layar HP.'],
  ],
  chrome: [
    ['🌐', 'Buka ULFALINE di Google Chrome.'],
    ['⋮', 'Ketuk menu titik tiga di kanan atas.'],
    ['📲', 'Pilih "Instal aplikasi" atau "Tambahkan ke layar utama".'],
  ],
  iphone: [
    ['🧭', 'Buka ULFALINE di Safari (bukan Chrome).'],
    ['⬆️', 'Ketuk tombol Bagikan (kotak dengan panah ke atas).'],
    ['➕', 'Gulir, lalu pilih "Tambahkan ke Layar Utama".'],
    ['✅', 'Ketuk "Tambah". Ikon ULFALINE muncul di layar.'],
  ],
};

const daftarLangkah = (kunci) => h('ol', { class: 'langkah-pasang' },
  LANGKAH[kunci].map(([ikon, teks]) => h('li', {}, h('span', { class: 'ikon-langkah', 'aria-hidden': 'true' }, ikon), h('span', {}, teks))));

/** Alamat aplikasi ini (dipakai untuk dibagikan ke teman). */
const alamatAplikasi = () => location.origin + location.pathname;

async function bagikan() {
  const url = alamatAplikasi();
  if (navigator.share) {
    try {
      await navigator.share({ title: 'ULFALINE', text: 'Belajar persamaan & pertidaksamaan linear yuk!', url });
      return;
    } catch (e) {
      if (e?.name === 'AbortError') return; // siswa membatalkan
    }
  }
  try {
    await navigator.clipboard.writeText(url);
    toast('🔗 Link disalin! Tempel di WhatsApp atau pesan.', { jenis: 'ok' });
  } catch {
    toast(`Salin link ini: ${url}`, { jenis: 'info', lama: 6000 });
  }
}

function panelAndroid() {
  return [
    h('section', { class: 'kartu kartu-unduh' },
      h('h2', {}, '⬇️ Unduh aplikasi Android'),
      h('a', { class: 'tombol penuh', href: APK, download: 'ulfaline.apk', type: 'application/vnd.android.package-archive' },
        `⬇️ Unduh APK (${UKURAN_APK})`),
      daftarLangkah('apk')),
    h('details', { class: 'kartu-lipat' },
      h('summary', {}, 'Tidak bisa memasang APK? Pasang dari Chrome'),
      blokPasang({ ringkas: true }),
      daftarLangkah('chrome')),
  ];
}

function panelIphone() {
  return [h('section', { class: 'kartu' },
    h('h2', {}, '➕ Tambahkan ke Layar Utama'),
    h('p', { class: 'redup kecil' }, 'Gratis, tanpa App Store.'),
    daftarLangkah('iphone'))];
}

export function halamanPasang() {
  const teman = simpan.ambil().teman;
  if (sudahTerpasang()) {
    return [
      h('h1', {}, '📲 Pasang di HP'),
      h('section', { class: 'kartu', style: 'text-align:center' },
        h('div', { class: 'pahlawan' }, buah(teman, 'menang', 110)),
        h('h2', {}, 'ULFALINE sudah terpasang!'),
        h('p', {}, 'Ajak temanmu belajar juga.'),
        h('button', { class: 'tombol kedua penuh', type: 'button', onclick: bagikan }, '🔗 Bagikan ke teman')),
    ];
  }

  let pilihan = iOS() ? 'iphone' : 'android';
  const panel = h('div', {});
  const tombol = [['android', '🤖 Android'], ['iphone', '🍎 iPhone / iPad']].map(([k, label]) => h('button', {
    type: 'button', 'aria-pressed': String(k === pilihan),
    onclick: () => { pilihan = k; render(); },
  }, label));
  function render() {
    tombol.forEach((b, i) => b.setAttribute('aria-pressed', String(['android', 'iphone'][i] === pilihan)));
    kosongkan(panel, pilihan === 'iphone' ? panelIphone() : panelAndroid());
  }
  render();

  return [
    h('h1', {}, '📲 Pasang di HP'),
    h('div', { class: 'pendamping' },
      h('span', { class: 'pendamping-karakter' }, buah(teman, 'semangat', 64)),
      h('p', { class: 'pendamping-gelembung' }, 'Pasang aku di HP-mu, lalu belajar kapan saja, bahkan tanpa internet!')),
    h('div', { class: 'segmen segmen-penuh', role: 'group', 'aria-label': 'Jenis HP' }, tombol),
    panel,
    h('section', { class: 'kartu' },
      h('h2', {}, '📴 Bisa dipakai offline'),
      h('p', { style: 'margin:0' }, 'Setelah dibuka sekali saat online, materi, latihan, dan petualangan tetap jalan tanpa internet. Tanya Ulfa butuh internet.')),
    h('button', { class: 'tombol netral penuh', type: 'button', onclick: bagikan }, '🔗 Bagikan link ke teman'),
  ];
}
