// Komponen obrolan "Tanya Ulfa": siswa bertanya, Ulfa (AI) membimbing dengan petunjuk singkat.

import { h, kosongkan } from '../ui.js';
import { tokoh } from './tokoh.js';
import { statusAI, tanyaUlfa } from '../asisten.js';

const SARAN = ['Kenapa tanda dibalik?', 'Beri aku petunjuk', 'Apa arti ≤ dan ≥?', 'Bagaimana cara cek jawabanku?'];

/**
 * @param {object} o
 * @param {string|null} [o.konteks]  soal/langkah yang sedang dikerjakan (dikirim ke AI sebagai konteks)
 * @param {string} [o.sapaan]
 * @param {() => void} [o.onKirim]   dipanggil saat siswa mengirim pertanyaan pertama
 */
export function buatObrolan({ konteks = null, sapaan = 'Hai! Aku Ulfa. Ada yang membingungkan soal persamaan atau pertidaksamaan? Tanya saja, aku bantu pelan-pelan.', onKirim } = {}) {
  const riwayat = [];
  let sudahKirim = false;
  let sibuk = false;

  const daftar = h('div', { class: 'obrolan-daftar', 'aria-live': 'polite' });
  const masukan = h('textarea', {
    class: 'teks obrolan-masukan', rows: 2, maxlength: 500, 'aria-label': 'Tulis pertanyaanmu untuk Ulfa',
    placeholder: 'Tulis pertanyaanmu…',
  });
  const kirim = h('button', { class: 'tombol', type: 'submit', 'aria-label': 'Kirim pertanyaan' }, 'Kirim ➤');
  const chip = h('div', { class: 'obrolan-saran' }, SARAN.map((t) =>
    h('button', { type: 'button', class: 'chip-saran', onclick: () => { masukan.value = t; kirimPesan(); } }, t)));
  const status = h('div', {});

  function gelembung(peran, teks, kelas = '') {
    const isi = h('p', {}, teks,
      kelas === 'pikir' ? h('span', { class: 'memuat-titik obrolan-titik', 'aria-hidden': 'true' }, h('i'), h('i'), h('i')) : null);
    const el = h('div', { class: `obrolan-pesan ${peran} ${kelas}` },
      peran === 'ulfa' ? tokoh('ulfa', kelas === 'pikir' ? 'tanya' : 'senyum', 40, { lompat: false }) : null, isi);
    daftar.append(el);
    daftar.scrollTop = daftar.scrollHeight;
    return el;
  }

  async function kirimPesan() {
    const pesan = masukan.value.trim().slice(0, 500);
    if (!pesan || sibuk) return;
    sibuk = true;
    kirim.disabled = true;
    masukan.value = '';
    if (!sudahKirim) { sudahKirim = true; onKirim?.(); }
    gelembung('siswa', pesan);
    const pikir = gelembung('ulfa', 'Ulfa sedang berpikir…', 'pikir');
    try {
      const balasan = await tanyaUlfa(pesan, riwayat, konteks);
      pikir.remove();
      gelembung('ulfa', balasan);
      riwayat.push({ peran: 'siswa', teks: pesan }, { peran: 'ulfa', teks: balasan });
    } catch (e) {
      pikir.remove();
      gelembung('ulfa', e.message, 'galat');
    } finally {
      sibuk = false;
      kirim.disabled = false;
      masukan.focus();
    }
  }

  masukan.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); kirimPesan(); }
  });

  gelembung('ulfa', sapaan);
  const form = h('form', { class: 'obrolan-form', onsubmit: (e) => { e.preventDefault(); kirimPesan(); } }, masukan, kirim);

  // Cek apakah server AI tersedia (mis. tidak tersedia di hosting statis tanpa server Python).
  function cekStatus() {
    masukan.disabled = true;
    kirim.disabled = true;
    chip.hidden = true;
    kosongkan(status, h('p', { class: 'umpan info', role: 'status' }, 'Menghubungkan ke Ulfa',
      h('span', { class: 'memuat-titik obrolan-titik', 'aria-hidden': 'true' }, h('i'), h('i'), h('i'))));
    statusAI().then((ok) => {
      masukan.disabled = !ok;
      kirim.disabled = !ok || sibuk;
      chip.hidden = !ok;
      if (ok) { kosongkan(status); return; }
      kosongkan(status, h('div', { class: 'umpan info', role: 'status' },
        h('p', { style: 'margin:0 0 8px' }, navigator.onLine === false
          ? 'Kamu sedang offline. Tanya Ulfa butuh internet; fitur lain tetap bisa dipakai.'
          : 'Ulfa belum bisa dihubungi. Server Tanya Ulfa mungkin sedang mati atau baru bangun.'),
        h('button', { class: 'tombol kedua', type: 'button', onclick: cekStatus }, '🔄 Coba hubungkan lagi')));
    });
  }
  cekStatus();
  // Saat internet kembali, aktifkan lagi tanpa perlu memuat ulang halaman.
  const saatOnline = () => { if (daftar.isConnected) cekStatus(); else window.removeEventListener('online', saatOnline); };
  window.addEventListener('online', saatOnline);

  return h('div', { class: 'obrolan' },
    daftar, status, chip, form,
    h('p', { class: 'redup kecil', style: 'margin:8px 0 0' },
      '🔒 Pertanyaanmu dikirim ke layanan AI Google untuk dijawab dan tidak disimpan. Jangan tulis nama lengkap, alamat, atau nomor HP. Ulfa (AI) bisa keliru, jadi cek lagi jawabannya.'));
}
