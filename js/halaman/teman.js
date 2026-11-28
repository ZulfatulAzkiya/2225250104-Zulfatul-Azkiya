// Pilih Teman Belajar: pratinjau karakter buah + ekspresinya, lalu jadikan teman utama.
// Dipakai juga sebagai langkah kedua pendaftaran (#/mulai) lewat pemilihTeman().

import { h, kosongkan, umumkan } from '../ui.js';
import * as simpan from '../simpan.js';
import { BUAH, EKSPRESI, buah, cariBuah } from '../komponen/buah.js';

const EKSPRESI_PRATINJAU = ['senang', 'gembira', 'semangat', 'berpikir', 'bingung', 'terkejut', 'sedih', 'menangis', 'mengantuk', 'belajar', 'menyemangati', 'menang'];

/**
 * Panggung pratinjau + kisi pilihan buah.
 * @param {{labelTombol?: (b) => string, selaluLabel?: boolean, onPilih?: (id) => void, tampilEkspresi?: boolean}} o
 */
export function pemilihTeman({ labelTombol = (b) => `Pilih ${b.nama} ✓`, selaluLabel = false, onPilih = () => {}, tampilEkspresi = true } = {}) {
  let lihat = simpan.ambil().teman;
  let ekspresi = 'senang';

  const panggung = h('div', { class: 'panggung-teman' });
  const namaEl = h('h2', { class: 'nama-teman' });
  const sifatEl = h('p', { class: 'redup', style: 'margin:0' });
  const tombolPilih = h('button', { class: 'tombol penuh', type: 'button' });
  const deretEkspresi = h('div', { class: 'deret-ekspresi', role: 'group', 'aria-label': 'Coba ekspresi' });
  const kisi = h('div', { class: 'kisi-teman', role: 'radiogroup', 'aria-label': 'Daftar teman buah' });

  function gambarPanggung(lompat = true) {
    kosongkan(panggung, buah(lihat, ekspresi, 150, { lompat }));
  }

  function render() {
    const b = cariBuah(lihat);
    const aktif = simpan.ambil().teman;
    gambarPanggung();
    namaEl.textContent = `${b.nama} si ${b.jenis}`;
    sifatEl.textContent = b.sifat;
    tombolPilih.textContent = b.id === aktif && !selaluLabel ? `✓ ${b.nama} temanmu sekarang` : labelTombol(b);
    kosongkan(deretEkspresi, EKSPRESI_PRATINJAU.map((e) => h('button', {
      type: 'button', class: 'chip-ekspresi', 'aria-pressed': String(e === ekspresi),
      onclick: () => { ekspresi = e; render(); },
    }, buah(lihat, e, 34, { lompat: false }), h('span', {}, EKSPRESI[e]))));
    kosongkan(kisi, BUAH.map((x) => h('button', {
      type: 'button', role: 'radio', class: 'kartu-pilih-teman', 'aria-checked': String(x.id === lihat),
      style: `--warna-buah:${x.warna}`,
      onclick: () => { lihat = x.id; ekspresi = 'senang'; render(); },
    },
    x.id === aktif ? h('span', { class: 'centang', 'aria-label': 'teman aktif' }, '✓') : null,
    buah(x.id, 'senang', 58, { lompat: false }),
    h('strong', {}, x.nama), h('span', { class: 'kecil redup' }, x.jenis))));
  }

  tombolPilih.addEventListener('click', () => {
    simpan.setTeman(lihat);
    ekspresi = 'menang';
    render();
    umumkan(`${cariBuah(lihat).nama} sekarang teman belajarmu.`);
    onPilih(lihat);
  });

  render();
  return h('div', { class: 'pemilih-teman' },
    h('section', { class: 'kartu kartu-panggung' }, panggung, namaEl, sifatEl,
      tampilEkspresi ? deretEkspresi : null),
    kisi,
    h('div', { class: 'navlangkah' }, tombolPilih));
}

export function halamanTeman() {
  return [
    h('p', { style: 'margin:0' }, h('a', { href: '#/' }, '← Beranda')),
    h('h1', {}, '🍓 Pilih Teman Belajar'),
    pemilihTeman(),
  ];
}
