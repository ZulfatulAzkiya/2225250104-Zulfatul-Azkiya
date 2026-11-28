// Hadiah visual: "+poin" melayang, kartu naik level / lencana baru, konfeti, dan indikator offline.
// Semuanya muncul HANYA sebagai akibat tindakan siswa (menyelesaikan materi/soal), tidak otomatis.

import { h, umumkan } from '../ui.js';
import * as simpan from '../simpan.js';
import { buah } from './buah.js';

let wadahToast = null;
function toastWadah() {
  if (!wadahToast || !wadahToast.isConnected) {
    wadahToast = h('div', { class: 'toast-wadah', 'aria-live': 'polite' });
    document.body.append(wadahToast);
  }
  return wadahToast;
}

/** Notifikasi kecil yang hilang sendiri; bisa juga ditutup dengan mengetuknya. */
export function toast(isi, { jenis = 'poin', lama = 2600 } = {}) {
  const el = h('button', { type: 'button', class: `toast ${jenis}`, onclick: () => el.remove() }, isi);
  toastWadah().append(el);
  setTimeout(() => el.classList.add('pergi'), lama);
  setTimeout(() => el.remove(), lama + 400);
  return el;
}

/** Hujan konfeti CSS sekali (dimatikan oleh "Kurangi gerakan"). */
export function konfeti(target = document.body) {
  if (simpan.gerakDikurangi()) return;
  const warna = ['#ffc928', '#ff6f9c', '#4cc3ff', '#7bd34f', '#ff9a1f', '#b48cf0'];
  const lapis = h('div', { class: 'konfeti-lapis', 'aria-hidden': 'true' },
    Array.from({ length: 28 }, (_, i) => h('i', {
      style: `left:${(i * 37) % 100}%;background:${warna[i % warna.length]};animation-delay:${(i % 7) * 0.06}s;--putar:${(i % 2 ? 1 : -1) * (180 + i * 20)}deg`,
    })));
  target.append(lapis);
  setTimeout(() => lapis.remove(), 2200);
}

function kartuHadiah(judul, isi) {
  const tutup = h('button', { class: 'tombol penuh', type: 'button', onclick: () => d.close() }, 'Asyik! Lanjut');
  const d = h('dialog', { class: 'dialog-hadiah', 'aria-label': judul },
    h('div', { class: 'sinar', 'aria-hidden': 'true' }), isi, tutup);
  d.addEventListener('close', () => d.remove());
  document.body.append(d);
  d.showModal();
  konfeti(d);
}

/** Dipasang sekali oleh main.js: mendengarkan event poin dari simpan.js. */
export function pasangPendengarHadiah() {
  window.addEventListener('ulfaline:poin', (e) => {
    const { jumlah, naikLevel, lencanaBaru } = e.detail;
    if (jumlah > 0) {
      toast([h('span', { class: 'koin', 'aria-hidden': 'true' }, '🪙'), `+${jumlah} poin`]);
      umumkan(`Kamu mendapat ${jumlah} poin.`);
    }
    if (naikLevel) {
      const info = simpan.infoLevel();
      kartuHadiah('Naik level!', h('div', { class: 'isi-hadiah' },
        buah(simpan.ambil().teman, 'menang', 120),
        h('p', { class: 'label-hadiah' }, 'NAIK LEVEL!'),
        h('h2', {}, `Level ${info.level} · ${info.gelar}`),
        h('p', { class: 'redup' }, 'Terus belajar untuk menumbuhkan kebun aljabarmu.')));
    } else if (lencanaBaru?.length) {
      const l = lencanaBaru[0];
      kartuHadiah('Lencana baru', h('div', { class: 'isi-hadiah' },
        h('div', { class: 'lencana-besar', 'aria-hidden': 'true' }, l.ikon),
        h('p', { class: 'label-hadiah' }, 'LENCANA BARU!'),
        h('h2', {}, l.nama),
        h('p', { class: 'redup' }, l.syarat)));
    }
  });
}

/** Penanda offline di header + pemberitahuan saat koneksi kembali. */
export function pasangIndikatorOffline(el) {
  const perbarui = (umum) => {
    const off = navigator.onLine === false;
    el.hidden = !off;
    document.documentElement.classList.toggle('sedang-offline', off);
    if (umum) toast(off ? '📴 Kamu sedang offline. Materi & latihan tetap bisa dipakai.' : '✅ Online lagi!', { jenis: off ? 'info' : 'ok', lama: 3200 });
  };
  window.addEventListener('online', () => perbarui(true));
  window.addEventListener('offline', () => perbarui(true));
  perbarui(false);
}
